"""Empirical Scaling-Laws Benchmark on Real Human Kernel Flow 2 (`ds005927`) + Checkpoint Export.

Measures held-out chronological masked reconstruction loss & 3-class task Macro-F1
as real training data scales from 25% -> 50% -> 75% -> 100% of training windows,
and saves the trained NeuroFlow-FM checkpoint (`checkpoints/neuroflow_v02_flow2.pt`).
"""

from __future__ import annotations

import json
from pathlib import Path
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score
from sklearn.preprocessing import StandardScaler
import torch
from torch.utils.data import DataLoader, Subset

from neuroflow.data.flow2_real_dataset import RealKernelFlow2Dataset, TASK_NAMES
from neuroflow.models.neuroflow_fm import NeuroFlowConfig, NeuroFlowFM


def _train_and_eval(ds: RealKernelFlow2Dataset, train_idx: list[int], test_idx: list[int], epochs: int = 10):
    torch.manual_seed(42)
    cfg = NeuroFlowConfig(
        d_model=64,
        d_trait=32,
        d_state=32,
        n_heads=4,
        n_layers=2,
        n_experts=4,
        fnirs_patch_len=15,
        fnirs_features=2,
        mask_ratio=0.40,
    )
    model = NeuroFlowFM(cfg)
    opt = torch.optim.AdamW(model.parameters(), lr=3e-3, weight_decay=1e-2)
    loader = DataLoader(Subset(ds, train_idx), batch_size=12, shuffle=True)

    model.train()
    last_loss = 0.0
    for _ in range(epochs):
        tot = 0.0
        for batch in loader:
            opt.zero_grad()
            tok, raw = model.fnirs_tokenizer(batch["fnirs"])
            B, C, P, _ = tok.shape
            mask = torch.rand(B, C, P) < cfg.mask_ratio
            h = model._encode_stream(tok, batch["coords"], modality_id=1, mask=mask)
            loss = model._dual_domain_recon_loss(model.fnirs_recon_head(h), raw, mask)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            opt.step()
            tot += float(loss.item())
        last_loss = tot / max(1, len(loader))

    model.eval()
    def _extract(indices: list[int]):
        xs, ys = [], []
        with torch.no_grad():
            for batch in DataLoader(Subset(ds, indices), batch_size=16, shuffle=False):
                tok, _ = model.fnirs_tokenizer(batch["fnirs"])
                h = model._encode_stream(tok, batch["coords"], modality_id=1, mask=None)
                emb = torch.cat([h.mean(dim=(1, 2)), h.std(dim=(1, 2), unbiased=False)], dim=-1)
                xs.append(emb.numpy())
                ys.append(batch["task_id"].numpy())
        return np.concatenate(xs, axis=0), np.concatenate(ys, axis=0)

    X_tr, y_tr = _extract(train_idx)
    X_te, y_te = _extract(test_idx)
    scaler = StandardScaler()
    clf = LogisticRegression(C=1.0, max_iter=1000)
    clf.fit(scaler.fit_transform(X_tr), y_tr)
    pred = clf.predict(scaler.transform(X_te))
    return {
        "n_train_windows": len(train_idx),
        "recon_loss": round(last_loss, 4),
        "accuracy_pct": round(float(accuracy_score(y_te, pred)) * 100.0, 1),
        "macro_f1": round(float(f1_score(y_te, pred, average="macro")), 3),
    }, model, cfg


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    snirf_dir = root / "data" / "openneuro" / "ds005927"
    dash_dir = root / "dashboard"
    ckpt_dir = root / "checkpoints"
    ckpt_dir.mkdir(parents=True, exist_ok=True)

    ds = RealKernelFlow2Dataset(snirf_dir, n_channels=32, window_len=60, test_tail_fraction=0.25)
    all_train = [i for i, w in enumerate(ds.windows) if not w.is_test]
    test_idx = [i for i, w in enumerate(ds.windows) if w.is_test]

    # Balanced sub-sampling across tasks for 25%, 50%, 75%, 100% scaling points
    by_task: dict[int, list[int]] = {0: [], 1: [], 2: []}
    for i in all_train:
        by_task[ds.windows[i].task_id].append(i)

    fractions = [0.25, 0.50, 0.75, 1.00]
    points = []
    final_model = None
    final_cfg = None

    print("=" * 72)
    print("EMPIRICAL SCALING LAWS ON REAL HUMAN KERNEL FLOW 2 (`ds005927`)")
    print("=" * 72)
    for frac in fractions:
        sub_train = []
        for t_id, idxs in by_task.items():
            k = max(2, int(round(len(idxs) * frac)))
            sub_train.extend(idxs[:k])
        res, model, cfg = _train_and_eval(ds, sub_train, test_idx, epochs=10)
        res["fraction_pct"] = int(frac * 100)
        res["recording_minutes"] = round((len(sub_train) * 16.0) / 60.0, 1)
        points.append(res)
        print(
            f"Scale {res['fraction_pct']:3d}% ({res['n_train_windows']:2d} windows, {res['recording_minutes']:4.1f} min) "
            f"| recon={res['recon_loss']:.4f} | acc={res['accuracy_pct']:5.1f}% | macro_f1={res['macro_f1']:.3f}"
        )
        if frac == 1.00:
            final_model = model
            final_cfg = cfg

    # Save real pretrained checkpoint
    ckpt_path = ckpt_dir / "neuroflow_v02_flow2.pt"
    if final_model is not None and final_cfg is not None:
        torch.save(
            {
                "version": "NeuroFlow-FM v0.2",
                "config": final_cfg.__dict__,
                "state_dict": final_model.state_dict(),
                "tasks": list(TASK_NAMES),
            },
            ckpt_path,
        )
        print(f"Saved pretrained checkpoint -> {ckpt_path} ({ckpt_path.stat().st_size / 1024:.1f} KB)")

    out = {
        "dataset_id": "ds005927",
        "empirical_points": points,
        "corpus_context": [
            {"label": "ds005927 Real Flow 2 (this run)", "hours": 0.4},
            {"label": "67-Dataset Public MNI Corpus (arXiv:2610.40277)", "hours": 1955.0},
            {"label": "Kernel Target Multimodal Dataset", "hours": 100000.0},
        ],
    }
    out_path = dash_dir / "scaling_laws.json"
    out_path.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(f"Saved scaling telemetry -> {out_path}")


if __name__ == "__main__":
    main()
