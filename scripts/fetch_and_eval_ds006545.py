"""Fetch multi-visit real Kernel Flow 2 recordings from OpenNeuro `ds006545` and compute real-human ICC(2,1)."""

from __future__ import annotations

from collections import defaultdict
import json
from pathlib import Path
import re
import numpy as np
import torch

from neuroflow.data.flow2_real_dataset import _pair_hbo_hbr_channels
from neuroflow.data.openneuro import download_openneuro_file, list_openneuro_snirf_keys
from neuroflow.data.snirf_loader import load_snirf, normalize_mni_coords
from neuroflow.eval.metrics import compute_icc_2_1
from neuroflow.models.neuroflow_fm import NeuroFlowConfig, NeuroFlowFM


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    dest = root / "data" / "openneuro" / "ds006545"
    dash_dir = root / "dashboard"
    dash_dir.mkdir(parents=True, exist_ok=True)

    keys = list_openneuro_snirf_keys("ds006545", max_keys=500)
    print(f"[ds006545] Found {len(keys)} .snirf keys (sample: {keys[:5]})")

    # Group by (subject, task) -> list of (session, key)
    by_subj_task: dict[tuple[str, str], dict[str, str]] = defaultdict(dict)
    for k in keys:
        m_sub = re.search(r"(sub-[A-Za-z0-9]+)", k)
        m_ses = re.search(r"(ses-[A-Za-z0-9]+)", k)
        m_task = re.search(r"task-([A-Za-z0-9]+)", k)
        if m_sub and m_ses:
            sub = m_sub.group(1)
            ses = m_ses.group(1)
            task = m_task.group(1) if m_task else "default"
            if ses not in by_subj_task[(sub, task)]:
                by_subj_task[(sub, task)][ses] = k

    # Find the task with the most multi-session subjects (>= 2 sessions)
    task_to_subjs: dict[str, list[tuple[str, list[str]]]] = defaultdict(list)
    for (sub, task), ses_map in by_subj_task.items():
        if len(ses_map) >= 2:
            ses_sorted = sorted(ses_map.keys())[:2]
            task_to_subjs[task].append((sub, [ses_map[s] for s in ses_sorted]))

    if not task_to_subjs:
        raise RuntimeError(f"No multi-session subjects found in ds006545 keys: {keys[:10]}")

    # Prefer resting-state if available, else task with most subjects
    chosen_task = "rest" if "rest" in task_to_subjs else max(task_to_subjs, key=lambda t: len(task_to_subjs[t]))
    cohort = sorted(task_to_subjs[chosen_task], key=lambda x: x[0])[:4]  # 4 real subjects x 2 visits = 8 recordings
    print(f"Selected task '{chosen_task}' with {len(cohort)} multi-visit subjects (2 visits each):")

    cfg = NeuroFlowConfig(d_model=64, d_trait=32, d_state=32, n_heads=4, n_layers=2, n_experts=4, fnirs_patch_len=15, fnirs_features=2)
    torch.manual_seed(42)
    model = NeuroFlowFM(cfg)
    model.eval()

    raw_feats = np.zeros((len(cohort), 2, 32), dtype=np.float64)
    fm_feats = np.zeros((len(cohort), 2, 64), dtype=np.float64)
    downloaded_meta = []

    for s_idx, (sub_id, pair_keys) in enumerate(cohort):
        for v_idx, key in enumerate(pair_keys):
            path = download_openneuro_file(key, dest)
            size_mb = path.stat().st_size / (1024 * 1024)
            rec = load_snirf(path)
            paired, coords_raw = _pair_hbo_hbr_channels(
                rec.data, rec.channel_coords_mni, rec.data_types, max_spatial_channels=32
            )
            coords_mm = coords_raw * 1000.0 if np.max(np.abs(coords_raw)) < 2.0 else coords_raw
            coords_norm = normalize_mni_coords(coords_mm)
            paired = np.nan_to_num(paired, nan=0.0, posinf=0.0, neginf=0.0)

            # Raw regional HbO power/std fingerprint across 32 cortical channels
            raw_feats[s_idx, v_idx] = np.log1p(np.std(paired[:, 0, :], axis=-1))

            # NeuroFlow-FM embedding across 60-step window
            T = paired.shape[-1]
            win_len = min(60, (T // 15) * 15)
            x = paired[:, :, :win_len]
            x = np.clip((x - x.mean(axis=-1, keepdims=True)) / (x.std(axis=-1, keepdims=True) + 1e-5), -5.0, 5.0)
            with torch.no_grad():
                tok, _ = model.fnirs_tokenizer(torch.from_numpy(x).unsqueeze(0))
                h = model._encode_stream(tok, torch.from_numpy(coords_norm).unsqueeze(0), modality_id=1, mask=None)
                fm_feats[s_idx, v_idx] = h.mean(dim=(1, 2)).squeeze(0).numpy()

            print(f"  {sub_id} visit {v_idx + 1}: {path.name} ({size_mb:.1f} MB, raw_ch={rec.data.shape[1]}, T={T})")
            downloaded_meta.append(
                {"subject": sub_id, "visit": v_idx + 1, "filename": path.name, "size_mb": round(size_mb, 2), "n_channels": int(rec.data.shape[1]), "n_timepoints": int(T)}
            )

    raw_iccs = [compute_icc_2_1(raw_feats[:, :, d]) for d in range(raw_feats.shape[-1])]
    fm_iccs = [compute_icc_2_1(fm_feats[:, :, d]) for d in range(fm_feats.shape[-1])]

    summary = {
        "dataset_id": "ds006545",
        "task": chosen_task,
        "n_subjects": len(cohort),
        "visits_per_subject": 2,
        "median_raw_hbo_icc_2_1": round(float(np.median(raw_iccs)), 3),
        "top_quartile_raw_hbo_icc_2_1": round(float(np.percentile(raw_iccs, 75)), 3),
        "median_neuroflow_fm_icc_2_1": round(float(np.median(fm_iccs)), 3),
        "top_quartile_neuroflow_fm_icc_2_1": round(float(np.percentile(fm_iccs, 75)), 3),
        "recordings": downloaded_meta,
    }
    out_path = dash_dir / "ds006545_reliability.json"
    out_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print("\n" + "=" * 72)
    print("REAL HUMAN KERNEL FLOW 2 LONGITUDINAL RELIABILITY (`ds006545`)")
    print("=" * 72)
    print(f"Cohort: {summary['n_subjects']} real subjects x 2 visits (task='{chosen_task}')")
    print(f"Raw Regional HbO ICC(2,1)   : median = {summary['median_raw_hbo_icc_2_1']:.3f} | 75th pct = {summary['top_quartile_raw_hbo_icc_2_1']:.3f}")
    print(f"NeuroFlow-FM Emb ICC(2,1)   : median = {summary['median_neuroflow_fm_icc_2_1']:.3f} | 75th pct = {summary['top_quartile_neuroflow_fm_icc_2_1']:.3f}")
    print(f"Saved -> {out_path}")


if __name__ == "__main__":
    main()
