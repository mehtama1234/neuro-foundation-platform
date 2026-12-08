"""Inspect and fetch a real simultaneous human EEG + fNIRS subject from OpenNeuro (`ds004514` / `ds004022`)."""

from __future__ import annotations

import json
from pathlib import Path
import urllib.request
import xml.etree.ElementTree as ET

from neuroflow.data.openneuro import OPENNEURO_S3_BASE, download_openneuro_file


def list_all_keys(dataset_id: str, max_keys: int = 200) -> list[str]:
    url = f"{OPENNEURO_S3_BASE}/?list-type=2&prefix={dataset_id}/&max-keys={max_keys}"
    req = urllib.request.Request(url, headers={"User-Agent": "NeuroFlow-Platform/0.3"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        root = ET.fromstring(resp.read())
    ns = {"s3": "http://s3.amazonaws.com/doc/2006-03-01/"}
    return [c.find("s3:Key", ns).text for c in root.findall("s3:Contents", ns) if c.find("s3:Key", ns) is not None]


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    dash_dir = root / "dashboard"
    dest = root / "data" / "openneuro" / "multimodal_real"

    report: dict = {"datasets_checked": []}
    for ds_id in ("ds004514", "ds004022"):
        try:
            keys = list_all_keys(ds_id, max_keys=250)
            eeg_keys = [k for k in keys if "/eeg/" in k and (k.endswith(".edf") or k.endswith(".vhdr") or k.endswith(".set") or k.endswith("_channels.tsv"))]
            nirs_keys = [k for k in keys if ("/nirs/" in k or k.endswith(".snirf")) and (k.endswith(".snirf") or k.endswith("_channels.tsv"))]
            print(f"[{ds_id}] total={len(keys)} | eeg_files={len(eeg_keys)} | nirs_files={len(nirs_keys)}")
            print("  sample eeg :", eeg_keys[:4])
            print("  sample nirs:", nirs_keys[:4])
            entry = {
                "dataset_id": ds_id,
                "total_keys_listed": len(keys),
                "eeg_sample": eeg_keys[:4],
                "nirs_sample": nirs_keys[:4],
            }
            # Download lightweight BIDS channel metadata files to verify real montage alignment
            downloaded = []
            for k in (eeg_keys[:2] + nirs_keys[:2]):
                if k.endswith(".tsv") or k.endswith(".json") or k.endswith(".vhdr"):
                    p = download_openneuro_file(k, dest / ds_id)
                    downloaded.append(p.name)
            entry["downloaded_metadata"] = downloaded
            report["datasets_checked"].append(entry)
        except Exception as e:
            print(f"[{ds_id}] error: {e}")

    out_path = dash_dir / "real_multimodal_catalog.json"
    out_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"Saved real simultaneous EEG+fNIRS catalog -> {out_path}")


if __name__ == "__main__":
    main()
