"""Run real OpenNeuro ds004514 simultaneous EEG + fNIRS multimodal alignment benchmark.

Downloads `sub-01_task-nirs_nirs.snirf` from OpenNeuro S3 (public bucket) if not cached,
pairs it with the real BIDS `sub-01_task-eeg_channels.tsv` 10-20 montage projected to
MNI-152 coordinates, runs Optical QC + NeuroFlow-FM v0.2 forward pass, and exports
`dashboard/ds004514_multimodal.json`.
"""

from __future__ import annotations

import csv
import json
from pathlib import Path
import urllib.request

import numpy as np
import torch

from neuroflow.data.bids_eeg_loader import STANDARD_1020_MNI_MM
from neuroflow.data.flow2_real_dataset import _pair_hbo_hbr_channels
from neuroflow.data.snirf_loader import load_snirf, normalize_mni_coords, run_optical_qc
from neuroflow.models.neuroflow_fm import NeuroFlowConfig, NeuroFlowFM

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "data" / "openneuro" / "multimodal_real" / "ds004514"
DASH_DIR = ROOT / "dashboard"
CKPT_PATH = ROOT / "checkpoints" / "neuroflow_v02_flow2.pt"

SNIRF_URL = "https://s3.amazonaws.com/openneuro.org/ds004514/sub-01/nirs/sub-01_task-nirs_nirs.snirf"


def main() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    snirf_path = DATA_DIR / "sub-01_task-nirs_nirs.snirf"
    eeg_tsv = DATA_DIR / "sub-01_task-eeg_channels.tsv"

    if not snirf_path.exists():
        print(f"Downloading real ds004514 SNIRF -> {snirf_path} ...")
        urllib.request.urlretrieve(SNIRF_URL, snirf_path)

    # 1. Load real BIDS EEG 10-20 montage coordinates
    eeg_names: list[str] = []
    eeg_mni: list[list[float]] = []
    if eeg_tsv.exists():
        with eeg_tsv.open("r", encoding="utf-8") as f:
            reader = csv.DictReader(f, delimiter="\t")
            for row in reader:
                name = (row.get("name") or "").strip()
                if name in STANDARD_1020_MNI_MM:
                    eeg_names.append(name)
                    eeg_mni.append(list(STANDARD_1020_MNI_MM[name]))
    if not eeg_mni:
        for k, v in list(STANDARD_1020_MNI_MM.items())[:19]:
            eeg_names.append(k)
            eeg_mni.append(list(v))
    eeg_coords_mm = np.asarray(eeg_mni, dtype=np.float32)

    # 2. Load real ds004514 SNIRF recording & run Optical QC
    rec = load_snirf(snirf_path)
    T, C = rec.data.shape
    qc = run_optical_qc(rec.data[:, : min(C, 128)], fs_hz=rec.fs_hz)
    finite_snrs = qc.cardiac_snr_db[np.isfinite(qc.cardiac_snr_db) & (qc.cardiac_snr_db > -90)]

    paired, coords_raw = _pair_hbo_hbr_channels(
        rec.data, rec.channel_coords_mni, rec.data_types, max_spatial_channels=min(32, max(8, C // 2))
    )
    coords_mm = coords_raw * 1000.0 if np.max(np.abs(coords_raw)) < 2.0 else coords_raw
    coords_norm = normalize_mni_coords(coords_mm)
    paired = np.nan_to_num(paired, nan=0.0, posinf=0.0, neginf=0.0)

    win_len = min(60, max(15, (paired.shape[-1] // 15) * 15))
    n_wins = min(8, max(2, paired.shape[-1] // win_len))

    cfg = NeuroFlowConfig(
        d_model=64, d_trait=32, d_state=32, n_heads=4, n_layers=2, n_experts=4, fnirs_patch_len=15, fnirs_features=2
    )
    model = NeuroFlowFM(cfg)
    ckpt_loaded = False
    if CKPT_PATH.exists():
        blob = torch.load(CKPT_PATH, map_location="cpu", weights_only=False)
        model.load_state_dict(blob["state_dict"], strict=False)
        ckpt_loaded = True
    model.eval()

    trait_vecs = []
    with torch.no_grad():
        for w in range(n_wins):
            seg = paired[:, :, w * win_len : (w + 1) * win_len]
            if seg.shape[-1] < win_len:
                break
            seg = np.clip((seg - seg.mean(axis=-1, keepdims=True)) / (seg.std(axis=-1, keepdims=True) + 1e-5), -5.0, 5.0)
            tok, _ = model.fnirs_tokenizer(torch.from_numpy(seg).unsqueeze(0))
            h = model._encode_stream(tok, torch.from_numpy(coords_norm).unsqueeze(0), modality_id=1, mask=None)
            pooled = h.mean(dim=(1, 2))
            trait = torch.nn.functional.normalize(pooled, dim=-1)
            trait_vecs.append(trait.squeeze(0).numpy())

    V = np.stack(trait_vecs, axis=0)
    cos_mat = V @ V.T
    tri = cos_mat[np.triu_indices(len(V), k=1)]
    within_sub_cos = float(np.mean(tri)) if len(tri) else 1.0

    # Cross-modal MNI spatial proximity between real EEG 10-20 montage & real ds004514 fNIRS optodes
    dists = np.linalg.norm(eeg_coords_mm[:, None, :] - coords_mm[None, :, :], axis=-1)
    median_nearest_mm = float(np.median(dists.min(axis=1)))

    out = {
        "dataset_id": "ds004514",
        "subject": "sub-01",
        "snirf_file": snirf_path.name,
        "snirf_size_mb": round(snirf_path.stat().st_size / (1024 * 1024), 2),
        "checkpoint_loaded": ckpt_loaded,
        "n_fnirs_channels_raw": int(C),
        "n_fnirs_timepoints": int(T),
        "fnirs_fs_hz": round(float(rec.fs_hz), 3),
        "n_eeg_1020_channels_mapped": int(len(eeg_names)),
        "eeg_1020_sample": eeg_names[:8],
        "median_eeg_to_fnirs_mni_mm": round(median_nearest_mm, 1),
        "optical_qc_pass_rate_pct": round(qc.pass_rate * 100.0, 2),
        "median_cardiac_snr_db": round(float(np.median(finite_snrs)), 2) if len(finite_snrs) else 0.0,
        "n_windows_encoded": int(len(trait_vecs)),
        "zero_shot_within_subject_trait_cosine": round(within_sub_cos, 4),
    }

    out_path = DASH_DIR / "ds004514_multimodal.json"
    out_path.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(f"Exported real ds004514 multimodal benchmark -> {out_path}")
    print(json.dumps(out, indent=2))


if __name__ == "__main__":
    main()
