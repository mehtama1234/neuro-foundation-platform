"""OpenNeuro public S3 fetcher for real Kernel Flow 2 TD-fNIRS `.snirf` datasets.

Supports public OpenNeuro datasets hosted on AWS S3 (`https://s3.amazonaws.com/openneuro.org/`):
- `ds005927` (Flow2-Chekin2025: finger tapping, breath-holding, auditory tasks)
- `ds006545` (Reliability-Dubois2024: longitudinal multi-visit Kernel Flow2 reliability)
"""

from __future__ import annotations

from pathlib import Path
import urllib.request
import xml.etree.ElementTree as ET


OPENNEURO_S3_BASE = "https://s3.amazonaws.com/openneuro.org"


def list_openneuro_snirf_keys(dataset_id: str, max_keys: int = 200) -> list[str]:
    """List `.snirf` object keys in a public OpenNeuro dataset via S3 ListObjectsV2 XML."""
    url = f"{OPENNEURO_S3_BASE}/?list-type=2&prefix={dataset_id}/&max-keys={max_keys}"
    req = urllib.request.Request(url, headers={"User-Agent": "NeuroFlow-Platform/0.2"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        xml_bytes = resp.read()

    root = ET.fromstring(xml_bytes)
    ns = {"s3": "http://s3.amazonaws.com/doc/2006-03-01/"}
    keys = []
    for contents in root.findall("s3:Contents", ns):
        key_el = contents.find("s3:Key", ns)
        if key_el is not None and key_el.text and key_el.text.endswith(".snirf"):
            keys.append(key_el.text)
    return keys


def download_openneuro_file(s3_key: str, dest_dir: str | Path) -> Path:
    """Download a single file from OpenNeuro's public S3 bucket into `dest_dir`."""
    dest_dir = Path(dest_dir)
    dest_dir.mkdir(parents=True, exist_ok=True)
    filename = Path(s3_key).name
    out_path = dest_dir / filename
    if out_path.exists() and out_path.stat().st_size > 0:
        return out_path

    url = f"{OPENNEURO_S3_BASE}/{s3_key}"
    req = urllib.request.Request(url, headers={"User-Agent": "NeuroFlow-Platform/0.2"})
    with urllib.request.urlopen(req, timeout=120) as resp, open(out_path, "wb") as f:
        while True:
            chunk = resp.read(1024 * 256)
            if not chunk:
                break
            f.write(chunk)
    return out_path
