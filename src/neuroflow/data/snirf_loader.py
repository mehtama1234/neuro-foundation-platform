"""SNIRF (Shared Near Infrared Spectroscopy Format) loader, MNI canonicalizer & Physics QC Gate.

Compatible with Kernel Flow / Flow 2 OpenNeuro datasets (e.g., ds005927, ds006545)
stored in HDF5-backed `.snirf` files following the SNIRF v1.1 specification.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import h5py
import numpy as np
from scipy.signal import welch


@dataclass
class SNIRFRecording:
    """Standardized representation of a TD-fNIRS / CW-fNIRS SNIRF recording."""

    time_sec: np.ndarray            # (T,) timestamps in seconds
    data: np.ndarray                # (T, C) channel time series (moments or HbO/HbR)
    channel_coords_mni: np.ndarray  # (C, 3) midpoint (x, y, z) in MNI space [mm]
    wavelengths_nm: np.ndarray      # (C,) wavelength per channel (or 0 if chromophore)
    data_types: np.ndarray          # (C,) SNIRF dataTypeLabel (e.g., 'HbO', 'HbR', 'moment_0')
    fs_hz: float                    # Sampling frequency in Hz


@dataclass
class ChannelQCReport:
    """Physics-based signal quality report for optical channels."""

    valid_mask: np.ndarray          # (C,) bool mask of channels passing QC
    cardiac_snr_db: np.ndarray      # (C,) SNR in cardiac band (0.8–1.8 Hz) vs high-freq noise
    flatline_mask: np.ndarray       # (C,) True where channel has near-zero variance
    pass_rate: float                # Fraction of channels passing QC


def normalize_mni_coords(coords_mm: np.ndarray) -> np.ndarray:
    """Normalize 3D MNI head coordinates [mm] into approximately [-1, 1]^3.

    Standard MNI cortical bounding box spans roughly [-85, 85] mm (X),
    [-115, 85] mm (Y), and [-65, 95] mm (Z).
    """
    coords = np.asarray(coords_mm, dtype=np.float32)
    center = np.array([0.0, -15.0, 15.0], dtype=np.float32)
    scale = np.array([85.0, 100.0, 80.0], dtype=np.float32)
    return (coords - center) / scale


def run_optical_qc(
    data: np.ndarray,
    fs_hz: float,
    min_cardiac_snr_db: float = -3.0,
    min_std: float = 1e-8,
) -> ChannelQCReport:
    """Run automated physics QC on optical time series (T, C).

    Checks:
    1. Non-finite (NaN/Inf) rejection.
    2. Flatline / saturated detector rejection (std < min_std).
    3. Cardiac scalp-coupling pulse check: real optical coupling exhibits a clear
       cardiac pulsation peak between 0.8–1.8 Hz (48–108 bpm) relative to noise floor.
    """
    x = np.asarray(data, dtype=np.float64)
    if x.ndim != 2:
        raise ValueError(f"Expected 2D array (T, C), got shape {x.shape}")

    T, C = x.shape
    finite_ok = np.all(np.isfinite(x), axis=0)
    stds = np.where(finite_ok, np.std(np.nan_to_num(x), axis=0), 0.0)
    flatline_mask = stds < min_std

    cardiac_snr_db = np.full(C, -100.0, dtype=np.float64)
    nperseg = min(T, max(32, int(fs_hz * 10)))

    for c in range(C):
        if not finite_ok[c] or flatline_mask[c]:
            continue
        freqs, psd = welch(x[:, c] - np.mean(x[:, c]), fs=fs_hz, nperseg=nperseg)
        cardiac_band = (freqs >= 0.8) & (freqs <= 1.8)
        noise_band = freqs >= min(2.5, fs_hz * 0.35)
        if np.any(cardiac_band) and np.any(noise_band):
            p_sig = float(np.max(psd[cardiac_band]))
            p_noise = float(np.median(psd[noise_band])) + 1e-15
            cardiac_snr_db[c] = 10.0 * np.log10((p_sig + 1e-15) / p_noise)
        else:
            cardiac_snr_db[c] = 0.0

    valid_mask = finite_ok & (~flatline_mask) & (cardiac_snr_db >= min_cardiac_snr_db)
    return ChannelQCReport(
        valid_mask=valid_mask,
        cardiac_snr_db=cardiac_snr_db,
        flatline_mask=flatline_mask,
        pass_rate=float(np.mean(valid_mask)) if C > 0 else 0.0,
    )


def _decode_str(val) -> str:
    if isinstance(val, bytes):
        return val.decode("utf-8", errors="ignore")
    if isinstance(val, np.ndarray) and val.size > 0:
        item = val.flat[0]
        return item.decode("utf-8", errors="ignore") if isinstance(item, bytes) else str(item)
    return str(val)


def load_snirf(path: str | Path) -> SNIRFRecording:
    """Load an HDF5 `.snirf` file (including Kernel Flow / Flow 2 OpenNeuro exports)."""
    path = Path(path)
    if not path.exists():
        raise FileNotFoundError(f"SNIRF file not found: {path}")

    with h5py.File(path, "r") as f:
        nirs = f["nirs"]
        data_grp = nirs["data1"]
        time_sec = np.asarray(data_grp["time"][:], dtype=np.float64)
        data = np.asarray(data_grp["dataTimeSeries"][:], dtype=np.float32)

        probe = nirs["probe"]
        if "sourcePos3D" in probe and "detectorPos3D" in probe:
            src_pos = np.asarray(probe["sourcePos3D"][:], dtype=np.float32)
            det_pos = np.asarray(probe["detectorPos3D"][:], dtype=np.float32)
        else:
            src_2d = np.asarray(probe["sourcePos2D"][:], dtype=np.float32)
            det_2d = np.asarray(probe["detectorPos2D"][:], dtype=np.float32)
            src_pos = np.pad(src_2d, ((0, 0), (0, 1)))
            det_pos = np.pad(det_2d, ((0, 0), (0, 1)))

        wavelengths_table = (
            np.asarray(probe["wavelengths"][:], dtype=np.float32)
            if "wavelengths" in probe
            else np.array([], dtype=np.float32)
        )

        # Parse measurementList1..N
        ml_keys = sorted(
            [k for k in data_grp.keys() if k.startswith("measurementList")],
            key=lambda s: int(s.replace("measurementList", "")),
        )
        C = len(ml_keys)
        coords = np.zeros((C, 3), dtype=np.float32)
        wls = np.zeros(C, dtype=np.float32)
        labels = []

        for idx, k in enumerate(ml_keys):
            ml = data_grp[k]
            s_idx = int(np.asarray(ml["sourceIndex"][()]).flat[0]) - 1
            d_idx = int(np.asarray(ml["detectorIndex"][()]).flat[0]) - 1
            if 0 <= s_idx < len(src_pos) and 0 <= d_idx < len(det_pos):
                coords[idx] = 0.5 * (src_pos[s_idx] + det_pos[d_idx])

            if "wavelengthIndex" in ml and len(wavelengths_table) > 0:
                wl_idx = int(np.asarray(ml["wavelengthIndex"][()]).flat[0]) - 1
                if 0 <= wl_idx < len(wavelengths_table):
                    wls[idx] = wavelengths_table[wl_idx]

            label = _decode_str(ml["dataTypeLabel"][()]) if "dataTypeLabel" in ml else "raw"
            labels.append(label)

    dt = float(np.median(np.diff(time_sec))) if len(time_sec) > 1 else 0.1
    fs_hz = 1.0 / max(dt, 1e-6)
    return SNIRFRecording(
        time_sec=time_sec,
        data=data,
        channel_coords_mni=coords,
        wavelengths_nm=wls,
        data_types=np.array(labels),
        fs_hz=fs_hz,
    )
