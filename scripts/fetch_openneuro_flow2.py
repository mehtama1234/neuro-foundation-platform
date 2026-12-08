"""Fetch a real Kernel Flow 2 `.snirf` recording from OpenNeuro (ds005927 / ds006545) and run Physics QC."""

from __future__ import annotations

import json
from pathlib import Path
import numpy as np

from neuroflow.data.openneuro import download_openneuro_file, list_openneuro_snirf_keys
from neuroflow.data.snirf_loader import load_snirf, run_optical_qc


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    data_dir = root / "data" / "openneuro"
    dash_dir = root / "dashboard"
    dash_dir.mkdir(parents=True, exist_ok=True)

    chosen_dataset = None
    chosen_key = None
    for ds_id in ("ds005927", "ds006545"):
        try:
            keys = list_openneuro_snirf_keys(ds_id, max_keys=100)
            print(f"[{ds_id}] Found {len(keys)} .snirf files (sample: {keys[:3]})")
            if keys:
                chosen_dataset = ds_id
                chosen_key = keys[0]
                break
        except Exception as e:
            print(f"[{ds_id}] Listing failed: {e}")

    if not chosen_key:
        raise RuntimeError("Could not find any .snirf files in OpenNeuro ds005927 or ds006545.")

    print(f"Downloading real Kernel Flow 2 recording: {chosen_key} ...")
    local_path = download_openneuro_file(chosen_key, data_dir / chosen_dataset)
    size_mb = local_path.stat().st_size / (1024 * 1024)
    print(f"Saved {local_path} ({size_mb:.2f} MB)")

    rec = load_snirf(local_path)
    T, C = rec.data.shape
    duration_sec = float(rec.time_sec[-1] - rec.time_sec[0]) if T > 1 else 0.0

    # Run optical QC on up to first 120 channels (or all channels if smaller) for fast inspection
    n_eval = min(C, 256)
    qc = run_optical_qc(rec.data[:, :n_eval], fs_hz=rec.fs_hz)
    finite_snrs = qc.cardiac_snr_db[np.isfinite(qc.cardiac_snr_db) & (qc.cardiac_snr_db > -90)]

    summary = {
        "dataset_id": chosen_dataset,
        "s3_key": chosen_key,
        "filename": local_path.name,
        "file_size_mb": round(size_mb, 2),
        "n_timepoints": int(T),
        "n_channels_total": int(C),
        "n_channels_qc_evaluated": int(n_eval),
        "sampling_rate_hz": round(float(rec.fs_hz), 3),
        "duration_sec": round(duration_sec, 2),
        "unique_wavelengths_nm": sorted({round(float(w), 1) for w in rec.wavelengths_nm if w > 0}),
        "sample_data_types": sorted({str(x) for x in rec.data_types[:64]})[:10],
        "qc_pass_rate_pct": round(qc.pass_rate * 100.0, 2),
        "median_cardiac_snr_db": round(float(np.median(finite_snrs)), 2) if len(finite_snrs) else 0.0,
        "coords_sample_mni": rec.channel_coords_mni[:60].tolist(),
        "cardiac_snr_sample_db": qc.cardiac_snr_db[:60].tolist(),
    }

    out_json = dash_dir / "openneuro_real_summary.json"
    out_json.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps({k: v for k, v in summary.items() if not k.endswith("_sample_mni") and not k.endswith("_sample_db")}, indent=2))


if __name__ == "__main__":
    main()
