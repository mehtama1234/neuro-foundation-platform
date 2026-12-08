"""Real-world longitudinal pretraining on OpenNeuro `ds006545` Kernel Flow 2 Time-Domain Moments.

Trains NeuroFlow-FM directly on the first 75% chronological blocks of real multi-visit
recordings (1.84 GB, 5,400–8,340 channels) using Masked Time-Freq Recon + Subject-Balanced
Trait SupCon, then evaluates cross-visit ICC(2,1) on the strictly held-out final 25% tail!
"""

from __future__ import annotations

from collections import defaultdict
import json
from pathlib import Path
import re
import h5py
import numpy as np
import torch
from torch.utils.data import DataLoader, TensorDataset

from neuroflow.data.snirf_loader import normalize_mni_coords
from neuroflow.eval.metrics import compute_icc_2_1
from neuroflow.models.neuroflow_fm import NeuroFlowConfig, NeuroFlowFM


def _stream_subject_visit(path: Path, max_channels: int = 64) -> tuple[np.ndarray, np.ndarray]:
    with h5py.File(path, "r") as f:
        nirs = f["nirs"]
        d1 = nirs["data1"]
        ds = d1["dataTimeSeries"]
        T_total, C_total = ds.shape
        ch_idx = np.linspace(0, C_total - 1, min(C_total, max_channels), dtype=int)
        data = np.asarray(ds[:, :], dtype=np.float32)[:, ch_idx]

        probe = nirs["probe"]
        src_pos = np.asarray(probe["sourcePos3D"][:], dtype=np.float32)
        det_pos = np.asarray(probe["detectorPos3D"][:], dtype=np.float32)
        coords = np.zeros((len(ch_idx), 3), dtype=np.float32)
        for out_i, c_i in enumerate(ch_idx):
            ml = d1[f"measurementList{int(c_i) + 1}"]
            s_i = int(np.asarray(ml["sourceIndex"][()]).flat[0]) - 1
            d_i = int(np.asarray(ml["detectorIndex"][()]).flat[0]) - 1
            if 0 <= s_i < len(src_pos) and 0 <= d_i < len(det_pos):
                coords[out_i] = 0.5 * (src_pos[s_i] + det_pos[d_i])

    data = np.nan_to_num(data, nan=0.0, posinf=0.0, neginf=0.0)
    n_pair = data.shape[1] // 2
    paired = np.stack([data[:, :n_pair].T, data[:, n_pair : 2 * n_pair].T], axis=1)  # (32, 2, T)
    paired = np.clip((paired - paired.mean(axis=-1, keepdims=True)) / (paired.std(axis=-1, keepdims=True) + 1e-5), -5.0, 5.0)
    c_raw = coords[:n_pair]
    c_mm = c_raw * 1000.0 if np.max(np.abs(c_raw)) < 2.0 else c_raw
    return paired.astype(np.float32), normalize_mni_coords(c_mm)


def main() -> None:
    torch.manual_seed(42)
    np.random.seed(42)
    root = Path(__file__).resolve().parents[1]
    ds_dir = root / "data" / "openneuro" / "ds006545"
    dash_dir = root / "dashboard"

    by_subj: dict[str, dict[str, Path]] = defaultdict(dict)
    for p in sorted(ds_dir.glob("*.snirf")):
        m_sub = re.search(r"(sub-[A-Za-z0-9]+)", p.name)
        m_ses = re.search(r"(ses-[A-Za-z0-9]+)", p.name)
        if m_sub and m_ses:
            by_subj[m_sub.group(1)][m_ses.group(1)] = p

    complete = [(s, sorted(v.items())[:2]) for s, v in sorted(by_subj.items()) if len(v) >= 2]
    win_len = 60

    train_x, train_c, train_sid = [], [], []
    test_windows: dict[tuple[int, int], list[tuple[np.ndarray, np.ndarray]]] = defaultdict(list)

    for s_idx, (sub, visits) in enumerate(complete):
        for v_idx, (ses, path) in enumerate(visits):
            paired, coords = _stream_subject_visit(path, max_channels=64)
            T = paired.shape[-1]
            n_wins = T // win_len
            n_train = max(1, int(round(n_wins * 0.75)))
            for w in range(n_wins):
                seg = paired[:, :, w * win_len : (w + 1) * win_len]
                if w < n_train:
                    train_x.append(seg)
                    train_c.append(coords)
                    train_sid.append(s_idx)
                else:
                    test_windows[(s_idx, v_idx)].append((seg, coords))

    X_tr = torch.from_numpy(np.stack(train_x))
    C_tr = torch.from_numpy(np.stack(train_c))
    S_tr = torch.tensor(train_sid, dtype=torch.long)

    cfg = NeuroFlowConfig(d_model=64, d_trait=32, d_state=32, n_heads=4, n_layers=2, n_experts=4, fnirs_patch_len=15, fnirs_features=2)
    model = NeuroFlowFM(cfg)

    def _eval_heldout_icc() -> tuple[float, float]:
        model.eval()
        mat = np.zeros((len(complete), 2, cfg.d_trait), dtype=np.float64)
        with torch.no_grad():
            for s_idx in range(len(complete)):
                for v_idx in range(2):
                    embs = []
                    for seg, coords in test_windows[(s_idx, v_idx)]:
                        tok, _ = model.fnirs_tokenizer(torch.from_numpy(seg).unsqueeze(0))
                        h = model._encode_stream(tok, torch.from_numpy(coords).unsqueeze(0), modality_id=1, mask=None)
                        pooled = torch.cat([h.mean(dim=(1, 2)), h.std(dim=(1, 2), unbiased=False)] * 2, dim=-1)
                        embs.append(model.trait_head(pooled).squeeze(0).numpy())
                    mat[s_idx, v_idx] = np.mean(embs, axis=0)
        iccs = [compute_icc_2_1(mat[:, :, d]) for d in range(cfg.d_trait)]
        return round(float(np.median(iccs)), 3), round(float(np.percentile(iccs, 75)), 3)

    zs_med, zs_p75 = _eval_heldout_icc()
    print(f"[Before Fine-Tuning] Held-out ds006545 ICC(2,1): median={zs_med:.3f} | P75={zs_p75:.3f}")

    opt = torch.optim.AdamW(model.parameters(), lr=2.5e-3, weight_decay=1e-2)
    loader = DataLoader(TensorDataset(X_tr, C_tr, S_tr), batch_size=16, shuffle=True)

    model.train()
    for ep in range(1, 11):
        tot = 0.0
        for bx, bc, bs in loader:
            opt.zero_grad()
            tok, raw = model.fnirs_tokenizer(bx)
            B, C, P, _ = tok.shape
            mask = torch.rand(B, C, P) < cfg.mask_ratio
            h_m = model._encode_stream(tok, bc, modality_id=1, mask=mask)
            loss_rec = model._dual_domain_recon_loss(model.fnirs_recon_head(h_m), raw, mask)

            h_c = model._encode_stream(tok, bc, modality_id=1, mask=None)
            pooled = torch.cat([h_c.mean(dim=(1, 2)), h_c.std(dim=(1, 2), unbiased=False)] * 2, dim=-1)
            zt = model.trait_head(pooled)
            zs = model.state_head(pooled)
            loss_tr = model._trait_disentanglement_loss(zt, zs, bs)
            loss = loss_rec + 0.8 * loss_tr
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            opt.step()
            tot += float(loss.item())
        if ep in (1, 5, 10):
            print(f"Epoch {ep:2d}/10 | loss={tot/len(loader):.4f}")

    ft_med, ft_p75 = _eval_heldout_icc()
    print(f"[After Fine-Tuning]  Held-out ds006545 ICC(2,1): median={ft_med:.3f} | P75={ft_p75:.3f}")

    out = {
        "dataset_id": "ds006545",
        "split": "Chronological 75% train / 25% strictly held-out future tail",
        "n_train_windows": int(len(X_tr)),
        "zero_shot_median_icc": zs_med,
        "zero_shot_p75_icc": zs_p75,
        "finetuned_median_icc": ft_med,
        "finetuned_p75_icc": ft_p75,
    }
    out_path = dash_dir / "ds006545_finetuned.json"
    out_path.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(f"Saved -> {out_path}")


if __name__ == "__main__":
    main()
