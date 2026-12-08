"""BIDS-EEG 10–20 MNI-152 Coordinate Projection & Simultaneous EEG-fNIRS Time Alignment.

Maps standard International 10–20 / 10–10 EEG electrode names to canonical 3D MNI-152
cortical coordinates [mm] and resamples/aligns EEG streams onto a synchronized
TD-fNIRS hemodynamic patch grid.
"""

from __future__ import annotations

import numpy as np
from scipy.signal import resample_poly

from neuroflow.data.snirf_loader import normalize_mni_coords


# Canonical 10–20 EEG electrode positions in MNI-152 space [mm]
STANDARD_1020_MNI_MM: dict[str, tuple[float, float, float]] = {
    "Fp1": (-29.4, 83.9, -6.9),
    "Fp2": (29.8, 84.9, -7.1),
    "F7": (-70.3, 42.5, -11.4),
    "F3": (-50.2, 53.1, 42.2),
    "Fz": (0.3, 58.5, 66.5),
    "F4": (51.8, 54.3, 40.9),
    "F8": (73.0, 44.4, -10.6),
    "T7": (-84.2, -16.0, -9.3),
    "C3": (-65.4, -11.6, 64.4),
    "Cz": (0.4, -9.2, 100.2),
    "C4": (67.1, -10.9, 63.6),
    "T8": (85.1, -15.0, -9.5),
    "P7": (-72.4, -73.4, -2.5),
    "P3": (-53.0, -78.8, 55.9),
    "Pz": (0.3, -81.1, 82.4),
    "P4": (55.7, -78.6, 56.6),
    "P8": (73.1, -73.1, -2.5),
    "O1": (-29.4, -112.4, 8.8),
    "O2": (29.8, -112.2, 8.8),
}


def project_eeg_montage_to_mni(channel_names: list[str], normalize: bool = True) -> np.ndarray:
    """Project standard 10–20 EEG channel names into (C, 3) MNI-152 coordinates."""
    coords = np.zeros((len(channel_names), 3), dtype=np.float32)
    lookup = {k.lower(): v for k, v in STANDARD_1020_MNI_MM.items()}
    for i, name in enumerate(channel_names):
        key = name.strip().lower().replace("eeg ", "").replace("-ref", "")
        if key in lookup:
            coords[i] = lookup[key]
        else:
            # Fallback to Cz vertex if non-standard auxiliary label
            coords[i] = STANDARD_1020_MNI_MM["Cz"]
    return normalize_mni_coords(coords) if normalize else coords


def align_eeg_and_fnirs(
    eeg: np.ndarray,
    eeg_fs: float,
    fnirs: np.ndarray,
    fnirs_fs: float,
    target_eeg_fs: int = 100,
) -> tuple[np.ndarray, np.ndarray]:
    """Time-align simultaneous EEG (C_e, T_e) and fNIRS (C_f, F, T_f) to shared duration."""
    dur_eeg = eeg.shape[-1] / max(eeg_fs, 1e-6)
    dur_fnirs = fnirs.shape[-1] / max(fnirs_fs, 1e-6)
    shared_dur = min(dur_eeg, dur_fnirs)

    eeg_trim = eeg[:, : int(round(shared_dur * eeg_fs))]
    fnirs_trim = fnirs[:, :, : int(round(shared_dur * fnirs_fs))]

    if int(round(eeg_fs)) != target_eeg_fs:
        eeg_trim = resample_poly(eeg_trim, up=target_eeg_fs, down=int(round(eeg_fs)), axis=-1).astype(np.float32)

    return eeg_trim.astype(np.float32), fnirs_trim.astype(np.float32)
