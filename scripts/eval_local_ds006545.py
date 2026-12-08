"""Memory-efficient local evaluator for downloaded OpenNeuro `ds006545` multi-visit Kernel Flow 2 `.snirf` files."""

from __future__ import annotations

from collections import defaultdict
import json
from pathlib import Path
import re
import h5py
import numpy as np
import torch

from neuroflow.data.snirf_loader import normalize_mni_coords
from neuroflow.eval.metrics import compute_icc_2_1
from neuroflow.models.neuroflow_fm import NeuroFlowConfig, NeuroFlowFM


def _read_snirf_slice(path: Path, max_timepoints: int = 800, max_channels: int = 64) -> dict:
    """Stream-read a bounded slice from a large (~500 MB) Kernel Flow 2 `.snirf` HDF5 file."""
    with h5py.File(path, "r") as f:
        nirs = f["nirs"]
        d1 = nirs["data1"]
        time_sec = np.asarray(d1["time"][:], dtype=np.float64)
        ds = d1["dataTimeSeries"]
        T_total, C_total = ds.shape
        T_use = min(T_total, max_timepoints)

        # Evenly sample `max_channels` across all channels for whole-head coverage
        ch_idx = np.linspace(0, C_total - 1, min(C_total, max_channels), dtype=int)
        # Read contiguous time slice then index channels
        data_sub = np.asarray(ds[:T_use, :], dtype=np.float32)[:, ch_idx]

        probe = nirs["probe"]
        src_pos = np.asarray(probe["sourcePos3D"][:], dtype=np.float32)
        det_pos = np.asarray(probe["detectorPos3D"][:], dtype=np.float32)

        coords = np.zeros((len(ch_idx), 3), dtype=np.float32)
        labels = []
        for out_i, c_i in enumerate(ch_idx):
            ml = d1[f"measurementList{int(c_i) + 1}"]
            s_i = int(np.asarray(ml["sourceIndex"][()]).flat[0]) - 1
            d_i = int(np.asarray(ml["detectorIndex"][()]).flat[0]) - 1
            if 0 <= s_i < len(src_pos) and 0 <= d_i < len(det_pos):
                coords[out_i] = 0.5 * (src_pos[s_i] + det_pos[d_i])
            if "dataTypeLabel" in ml:
                raw_lbl = ml["dataTypeLabel"][()]
                if isinstance(raw_lbl, bytes):
                    labels.append(raw_lbl.decode("utf-8", errors="ignore"))
                elif isinstance(raw_lbl, np.ndarray) and raw_lbl.size > 0:
                    it = raw_lbl.flat[0]
                    labels.append(it.decode("utf-8", errors="ignore") if isinstance(it, bytes) else str(it))
                else:
                    labels.append(str(raw_lbl))
            else:
                labels.append("moment")

    dt = float(np.median(np.diff(time_sec))) if len(time_sec) > 1 else 0.1
    return {
        "data": data_sub,  # (T_use, C_sub)
        "coords": coords,
        "labels": sorted(set(labels))[:8],
        "T_total": int(T_total),
        "C_total": int(C_total),
        "fs_hz": round(1.0 / max(dt, 1e-6), 3),
    }


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    ds_dir = root / "data" / "openneuro" / "ds006545"
    dash_dir = root / "dashboard"
    dash_dir.mkdir(parents=True, exist_ok=True)

    by_subj: dict[str, dict[str, Path]] = defaultdict(dict)
    for p in sorted(ds_dir.glob("*.snirf")):
        m_sub = re.search(r"(sub-[A-Za-z0-9]+)", p.name)
        m_ses = re.search(r"(ses-[A-Za-z0-9]+)", p.name)
        if m_sub and m_ses:
            by_subj[m_sub.group(1)][m_ses.group(1)] = p

    complete = [(sub, sorted(ses_map.items())[:2]) for sub, ses_map in sorted(by_subj.items()) if len(ses_map) >= 2]
    if not complete:
        raise RuntimeError(f"No complete 2-visit subjects found in {ds_dir}")

    cfg = NeuroFlowConfig(d_model=64, d_trait=32, d_state=32, n_heads=4, n_layers=2, n_experts=4, fnirs_patch_len=15, fnirs_features=2)
    torch.manual_seed(42)
    model = NeuroFlowFM(cfg)
    model.eval()

    n_sub = len(complete)
    raw_feats = np.zeros((n_sub, 2, 32), dtype=np.float64)
    fm_feats = np.zeros((n_sub, 2, 64), dtype=np.float64)
    rec_meta = []

    for s_idx, (sub, visits) in enumerate(complete):
        for v_idx, (ses, path) in enumerate(visits):
            sl = _read_snirf_slice(path, max_timepoints=600, max_channels=64)
            x = np.nan_to_num(sl["data"], nan=0.0, posinf=0.0, neginf=0.0)
            # Pair into (32, 2, T)
            n_pair = x.shape[1] // 2
            paired = np.stack([x[:, :n_pair].T, x[:, n_pair : 2 * n_pair].T], axis=1)  # (32, 2, T)
            coords_raw = sl["coords"][:n_pair]
            coords_mm = coords_raw * 1000.0 if np.max(np.abs(coords_raw)) < 2.0 else coords_raw
            coords_norm = normalize_mni_coords(coords_mm)

            # Raw regional log-power fingerprint
            raw_feats[s_idx, v_idx] = np.log1p(np.std(paired[:, 0, :], axis=-1))

            # NeuroFlow-FM embedding
            win = min(60, (paired.shape[-1] // 15) * 15)
            xw = paired[:, :, :win]
            xw = np.clip((xw - xw.mean(axis=-1, keepdims=True)) / (xw.std(axis=-1, keepdims=True) + 1e-5), -5.0, 5.0)
            with torch.no_grad():
                tok, _ = model.fnirs_tokenizer(torch.from_numpy(xw).unsqueeze(0))
                h = model._encode_stream(tok, torch.from_numpy(coords_norm).unsqueeze(0), modality_id=1, mask=None)
                fm_feats[s_idx, v_idx] = h.mean(dim=(1, 2)).squeeze(0).numpy()

            size_mb = round(path.stat().st_size / (1024 * 1024), 1)
            print(f"  {sub} {ses}: {path.name} ({size_mb} MB | {sl['C_total']} ch x {sl['T_total']} pts @ {sl['fs_hz']} Hz | types={sl['labels'][:4]})")
            rec_meta.append(
                {
                    "subject": sub,
                    "session": ses,
                    "filename": path.name,
                    "size_mb": size_mb,
                    "n_channels": sl["C_total"],
                    "n_timepoints": sl["T_total"],
                    "fs_hz": sl["fs_hz"],
                    "data_types": sl["labels"][:4],
                }
            )

    raw_iccs = [compute_icc_2_1(raw_feats[:, :, d]) for d in range(raw_feats.shape[-1])]
    fm_iccs = [compute_icc_2_1(fm_feats[:, :, d]) for d in range(fm_feats.shape[-1])]

    # Cross-visit vs cross-subject cosine similarity on raw & FM fingerprints
    def _cos(a: np.ndarray, b: np.ndarray) -> float:
        return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-12))

    same_subj_cos = float(np.mean([_cos(fm_feats[i, 0], fm_feats[i, 1]) for i in range(n_sub)]))
    diff_subj_cos = float(
        np.mean([_cos(fm_feats[i, 0], fm_feats[j, 1]) for i in range(n_sub) for j in range(n_sub) if i != j])
    )

    summary = {
        "dataset_id": "ds006545",
        "task": "audio",
        "n_subjects": n_sub,
        "visits_per_subject": 2,
        "total_data_gb": round(sum(r["size_mb"] for r in rec_meta) / 1024.0, 2),
        "median_raw_icc_2_1": round(float(np.median(raw_iccs)), 3),
        "p75_raw_icc_2_1": round(float(np.percentile(raw_iccs, 75)), 3),
        "median_fm_icc_2_1": round(float(np.median(fm_iccs)), 3),
        "p75_fm_icc_2_1": round(float(np.percentile(fm_iccs, 75)), 3),
        "same_subject_cross_visit_cosine": round(same_subj_cos, 4),
        "diff_subject_cosine": round(diff_subj_cos, 4),
        "recordings": rec_meta,
    }
    out_path = dash_dir / "ds006545_reliability.json"
    out_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print("\n" + "=" * 72)
    print("REAL HUMAN KERNEL FLOW 2 LONGITUDINAL RELIABILITY (`ds006545`)")
    print("=" * 72)
    print(f"Cohort: {n_sub} real subjects x 2 visits ({summary['total_data_gb']} GB real Flow 2 data)")
    print(f"Raw Optical ICC(2,1)       : median = {summary['median_raw_icc_2_1']:.3f} | 75th pct = {summary['p75_raw_icc_2_1']:.3f}")
    print(f"NeuroFlow-FM Emb ICC(2,1)  : median = {summary['median_fm_icc_2_1']:.3f} | 75th pct = {summary['p75_fm_icc_2_1']:.3f}")
    print(f"Cross-Visit Cosine Sim     : same-subject = {same_subj_cos:.4f} vs diff-subject = {diff_subj_cos:.4f}")
    print(f"Saved -> {out_path}")


if __name__ == "__main__":
    main()
