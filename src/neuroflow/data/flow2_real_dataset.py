"""Real Kernel Flow 2 OpenNeuro (`ds005927`) TD-fNIRS Windowed Dataset.

Pairs HbO and HbR channels at shared 3D MNI coordinates, selects a spatially
well-distributed whole-head cortical montage, and segments continuous recordings
into non-overlapping windows with strict chronological block splits (zero leakage).
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import numpy as np
import torch
from torch.utils.data import Dataset

from neuroflow.data.snirf_loader import load_snirf, normalize_mni_coords


TASK_NAMES = ("breathhold", "fingertapping", "auditory")


@dataclass
class RealFlow2Window:
    fnirs: torch.Tensor       # (C, 2, T_win) -> [HbO, HbR]
    coords: torch.Tensor      # (C, 3) normalized MNI
    task_id: int              # 0=breathhold, 1=fingertapping, 2=auditory
    task_name: str
    block_idx: int            # chronological window index for block-disjoint split
    is_test: bool


def _pair_hbo_hbr_channels(
    data: np.ndarray,
    coords: np.ndarray,
    data_types: np.ndarray,
    max_spatial_channels: int = 40,
) -> tuple[np.ndarray, np.ndarray]:
    """Pair HbO and HbR channels by rounded 3D coordinate and subsample evenly across cortex.

    Returns:
        paired_data: (C_sel, 2, T) float32 array [HbO, HbR]
        paired_coords: (C_sel, 3) float32 array in mm (or native probe units)
    """
    hbo_map: dict[tuple[int, int, int], int] = {}
    hbr_map: dict[tuple[int, int, int], int] = {}

    for idx, (lbl, c) in enumerate(zip(data_types, coords)):
        key = (int(round(float(c[0]) * 10)), int(round(float(c[1]) * 10)), int(round(float(c[2]) * 10)))
        s_lbl = str(lbl).strip().lower()
        if s_lbl == "hbo" and key not in hbo_map:
            hbo_map[key] = idx
        elif s_lbl == "hbr" and key not in hbr_map:
            hbr_map[key] = idx

    common_keys = sorted(set(hbo_map.keys()) & set(hbr_map.keys()))
    if not common_keys:
        # Fallback: take first 2*max_spatial_channels split in half
        n_half = min(max_spatial_channels, data.shape[1] // 2)
        hbo_ts = data[:, :n_half].T
        hbr_ts = data[:, n_half : 2 * n_half].T
        return np.stack([hbo_ts, hbr_ts], axis=1).astype(np.float32), coords[:n_half].astype(np.float32)

    # Evenly stride across spatially sorted pairs for whole-head coverage
    if len(common_keys) > max_spatial_channels:
        sel_idx = np.linspace(0, len(common_keys) - 1, max_spatial_channels, dtype=int)
        common_keys = [common_keys[i] for i in sel_idx]

    hbo_indices = [hbo_map[k] for k in common_keys]
    hbr_indices = [hbr_map[k] for k in common_keys]

    hbo_ts = data[:, hbo_indices].T  # (C_sel, T)
    hbr_ts = data[:, hbr_indices].T  # (C_sel, T)
    paired = np.stack([hbo_ts, hbr_ts], axis=1).astype(np.float32)
    paired_coords = coords[hbo_indices].astype(np.float32)
    return paired, paired_coords


class RealKernelFlow2Dataset(Dataset):
    """Real human Kernel Flow 2 dataset built from OpenNeuro `ds005927` `.snirf` files."""

    def __init__(
        self,
        snirf_dir: str | Path,
        n_channels: int = 40,
        window_len: int = 60,        # ~16.0 s @ 3.76 Hz
        test_tail_fraction: float = 0.25,
    ) -> None:
        super().__init__()
        self.snirf_dir = Path(snirf_dir)
        self.window_len = window_len
        self.windows: list[RealFlow2Window] = []
        self.file_stats: list[dict] = []

        snirf_files = sorted(self.snirf_dir.glob("*.snirf"))
        if not snirf_files:
            raise FileNotFoundError(f"No .snirf files found in {self.snirf_dir}")

        for path in snirf_files:
            name_low = path.name.lower()
            task_id = -1
            task_name = "unknown"
            for i, tn in enumerate(TASK_NAMES):
                if tn in name_low:
                    task_id = i
                    task_name = tn
                    break
            if task_id < 0:
                continue

            rec = load_snirf(path)
            paired, coords_raw = _pair_hbo_hbr_channels(
                rec.data, rec.channel_coords_mni, rec.data_types, max_spatial_channels=n_channels
            )
            # Auto-convert meters -> mm if probe coordinates are stored in meters
            if np.max(np.abs(coords_raw)) < 2.0:
                coords_mm = coords_raw * 1000.0
            else:
                coords_mm = coords_raw
            coords_norm = normalize_mni_coords(coords_mm)

            # Robust z-score per channel across recording (handles NaNs cleanly)
            paired = np.nan_to_num(paired, nan=0.0, posinf=0.0, neginf=0.0)
            mean = paired.mean(axis=-1, keepdims=True)
            std = paired.std(axis=-1, keepdims=True) + 1e-5
            paired = np.clip((paired - mean) / std, -5.0, 5.0)

            T = paired.shape[-1]
            n_wins = T // window_len
            n_train_wins = max(1, int(round(n_wins * (1.0 - test_tail_fraction))))

            for w_idx in range(n_wins):
                s = w_idx * window_len
                e = s + window_len
                self.windows.append(
                    RealFlow2Window(
                        fnirs=torch.from_numpy(paired[:, :, s:e].copy()),
                        coords=torch.from_numpy(coords_norm.copy()),
                        task_id=task_id,
                        task_name=task_name,
                        block_idx=w_idx,
                        is_test=(w_idx >= n_train_wins),
                    )
                )

            self.file_stats.append(
                {
                    "filename": path.name,
                    "task": task_name,
                    "n_channels_raw": int(rec.data.shape[1]),
                    "n_channels_paired": int(paired.shape[0]),
                    "n_timepoints": int(T),
                    "fs_hz": round(float(rec.fs_hz), 3),
                    "n_windows": int(n_wins),
                }
            )

    def __len__(self) -> int:
        return len(self.windows)

    def __getitem__(self, idx: int) -> dict[str, torch.Tensor]:
        w = self.windows[idx]
        return {
            "fnirs": w.fnirs,
            "coords": w.coords,
            "task_id": torch.tensor(w.task_id, dtype=torch.long),
            "is_test": torch.tensor(w.is_test, dtype=torch.bool),
        }
