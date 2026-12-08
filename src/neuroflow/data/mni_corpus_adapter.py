"""MNI 3D Corpus Adapter compatible with the 67-dataset public fNIRS corpus (arXiv:2610.40277).

Standardizes heterogeneous `.npz` / `.h5` / `.snirf` fNIRS recordings with MNI 3D channel
coordinates (e.g., `github.com/sposso/fnirs-datasets`, 1,955 hours across 67 public datasets)
into fixed-window PyTorch tensors ready for montage-invariant NeuroFlow-FM pretraining.
"""

from __future__ import annotations

from pathlib import Path
import numpy as np
import torch
from torch.utils.data import Dataset

from neuroflow.data.snirf_loader import normalize_mni_coords


class MNICorpusDataset(Dataset):
    """Montage-invariant loader for standardized MNI-space fNIRS `.npz` shards.

    Expected `.npz` keys per recording (matching arXiv:2610.40277 schema):
        - `hbo`: (C, T) oxygenated hemoglobin time series
        - `hbr`: (C, T) deoxygenated hemoglobin time series
        - `mni_coords`: (C, 3) 3D MNI coordinates in mm
        - `subject_id` (optional): int or str
        - `dataset_name` (optional): str
    """

    def __init__(
        self,
        shard_dir: str | Path,
        window_len: int = 60,
        max_channels: int = 40,
    ) -> None:
        super().__init__()
        self.shard_dir = Path(shard_dir)
        self.window_len = window_len
        self.max_channels = max_channels
        self.items: list[dict[str, torch.Tensor]] = []

        for path in sorted(self.shard_dir.glob("*.npz")):
            blob = np.load(path, allow_pickle=True)
            hbo = np.asarray(blob["hbo"], dtype=np.float32)
            hbr = np.asarray(blob["hbr"], dtype=np.float32)
            coords = np.asarray(blob["mni_coords"], dtype=np.float32)

            C, T = hbo.shape
            # Pad or subsample to fixed `max_channels` with a binary channel mask
            mask = np.zeros(max_channels, dtype=np.bool_)
            if C >= max_channels:
                sel = np.linspace(0, C - 1, max_channels, dtype=int)
                hbo_s, hbr_s, coords_s = hbo[sel], hbr[sel], coords[sel]
                mask[:] = True
            else:
                hbo_s = np.zeros((max_channels, T), dtype=np.float32)
                hbr_s = np.zeros((max_channels, T), dtype=np.float32)
                coords_s = np.zeros((max_channels, 3), dtype=np.float32)
                hbo_s[:C], hbr_s[:C], coords_s[:C] = hbo, hbr, coords
                mask[:C] = True

            paired = np.stack([hbo_s, hbr_s], axis=1)  # (max_channels, 2, T)
            paired = np.nan_to_num(paired, nan=0.0, posinf=0.0, neginf=0.0)
            paired = np.clip(
                (paired - paired.mean(axis=-1, keepdims=True)) / (paired.std(axis=-1, keepdims=True) + 1e-5),
                -5.0,
                5.0,
            )
            coords_norm = normalize_mni_coords(coords_s)

            for start in range(0, T - window_len + 1, window_len):
                self.items.append(
                    {
                        "fnirs": torch.from_numpy(paired[:, :, start : start + window_len].copy()),
                        "coords": torch.from_numpy(coords_norm.copy()),
                        "channel_mask": torch.from_numpy(mask.copy()),
                    }
                )

    def __len__(self) -> int:
        return len(self.items)

    def __getitem__(self, idx: int) -> dict[str, torch.Tensor]:
        return self.items[idx]
