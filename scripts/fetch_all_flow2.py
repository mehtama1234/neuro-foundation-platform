"""Download all real Kernel Flow 2 `.snirf` task recordings from OpenNeuro `ds005927`."""

from __future__ import annotations

from pathlib import Path
from neuroflow.data.openneuro import download_openneuro_file, list_openneuro_snirf_keys


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    dest = root / "data" / "openneuro" / "ds005927"
    keys = list_openneuro_snirf_keys("ds005927", max_keys=100)
    print(f"Found {len(keys)} .snirf files in OpenNeuro ds005927:")
    for k in keys:
        p = download_openneuro_file(k, dest)
        print(f"  -> Ready: {p.name} ({p.stat().st_size / (1024 * 1024):.2f} MB)")


if __name__ == "__main__":
    main()
