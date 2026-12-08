"""Physics-grounded simultaneous EEG + TD-fNIRS multimodal dataset generator.

Models the true biophysical structure of Kernel Flow 2e recordings:
- Shared latent cortical neural activity z(t) across 3D MNI cortical regions
- EEG (fast electrical, 100-200 Hz): oscillatory modulation + volume conduction + EMG/blink noise
- TD-fNIRS (slow depth-resolved optical, 10 Hz): HRF-convolved cortical activity in deep moments
  (m1, m2, delta-HbO, delta-HbR) + independent superficial Mayer waves (~0.1 Hz) & cardiac (~1.1 Hz)
  concentrated in shallow moment m0
- Multi-subject + multi-session structure for strict subject-disjoint splits & ICC reliability testing
"""

from __future__ import annotations

from dataclasses import dataclass
import numpy as np
import torch
from torch.utils.data import Dataset

from neuroflow.data.snirf_loader import normalize_mni_coords
from neuroflow.physics.dtof import canonical_hrf


def generate_mni_montage(n_channels: int, radius_mm: float = 75.0, seed: int = 42) -> np.ndarray:
    """Generate realistic upper-hemisphere 3D MNI cortical sensor coordinates [mm]."""
    rng = np.random.default_rng(seed)
    # Fibonacci hemisphere for even cortical coverage
    indices = np.arange(n_channels, dtype=np.float64) + 0.5
    phi = np.arccos(1.0 - 0.85 * indices / n_channels)  # upper cortex cap
    theta = np.pi * (1.0 + 5.0 ** 0.5) * indices
    x = radius_mm * np.sin(phi) * np.cos(theta)
    y = radius_mm * 1.12 * np.sin(phi) * np.sin(theta) - 10.0
    z = radius_mm * 0.95 * np.cos(phi) + 10.0
    coords = np.stack([x, y, z], axis=-1).astype(np.float32)
    coords += rng.normal(0.0, 1.5, size=coords.shape).astype(np.float32)
    return coords


@dataclass
class MultimodalSample:
    eeg: torch.Tensor              # (C_eeg, T_eeg)
    fnirs: torch.Tensor            # (C_fnirs, F_fnirs, T_fnirs) -> [HbO, HbR, m0, m1, m2]
    eeg_coords: torch.Tensor       # (C_eeg, 3) normalized MNI
    fnirs_coords: torch.Tensor     # (C_fnirs, 3) normalized MNI
    subject_id: int
    session_id: int
    label: int                     # e.g., 0 = Healthy/Rest, 1 = MCI/Task
    brain_age: float               # continuous biological brain age [years]


class MultimodalBrainDataset(Dataset):
    """Physics-grounded simultaneous EEG + TD-fNIRS dataset for NeuroFlow-FM prototyping."""

    def __init__(
        self,
        n_subjects: int = 24,
        sessions_per_subject: int = 2,
        trials_per_session: int = 4,
        duration_sec: float = 20.0,
        eeg_fs: float = 100.0,
        fnirs_fs: float = 5.0,
        n_eeg_ch: int = 16,
        n_fnirs_ch: int = 20,
        seed: int = 7,
    ) -> None:
        super().__init__()
        self.eeg_fs = eeg_fs
        self.fnirs_fs = fnirs_fs
        self.n_eeg_ch = n_eeg_ch
        self.n_fnirs_ch = n_fnirs_ch

        rng = np.random.default_rng(seed)
        self.eeg_coords_mm = generate_mni_montage(n_eeg_ch, radius_mm=78.0, seed=seed)
        self.fnirs_coords_mm = generate_mni_montage(n_fnirs_ch, radius_mm=75.0, seed=seed + 1)

        eeg_coords_norm = normalize_mni_coords(self.eeg_coords_mm)
        fnirs_coords_norm = normalize_mni_coords(self.fnirs_coords_mm)

        # Spatial coupling kernels from 4 canonical cortical hubs (PFC, Motor-L, Motor-R, Parietal)
        hubs_mm = np.array(
            [
                [0.0, 55.0, 25.0],     # Prefrontal
                [-45.0, -10.0, 55.0],  # Left Motor
                [45.0, -10.0, 55.0],   # Right Motor
                [0.0, -60.0, 45.0],    # Parietal
            ],
            dtype=np.float32,
        )
        # EEG has broader spatial spread (volume conduction); TD-fNIRS is tighter (~25 mm)
        eeg_dist = np.linalg.norm(self.eeg_coords_mm[:, None, :] - hubs_mm[None, :, :], axis=-1)
        fnirs_dist = np.linalg.norm(self.fnirs_coords_mm[:, None, :] - hubs_mm[None, :, :], axis=-1)
        W_eeg = np.exp(-(eeg_dist ** 2) / (2.0 * 48.0 ** 2))
        W_fnirs = np.exp(-(fnirs_dist ** 2) / (2.0 * 26.0 ** 2))

        T_eeg = int(duration_sec * eeg_fs)
        T_fnirs = int(duration_sec * fnirs_fs)
        t_eeg = np.arange(T_eeg) / eeg_fs
        t_fnirs = np.arange(T_fnirs) / fnirs_fs
        hrf = canonical_hrf(dt_sec=1.0 / fnirs_fs, duration_sec=min(20.0, duration_sec))

        self.samples: list[MultimodalSample] = []

        for subj in range(n_subjects):
            # Subject-level biological traits
            age = float(rng.uniform(22.0, 78.0))
            is_mci = int((age > 55.0 and rng.random() < 0.65) or (rng.random() < 0.25))
            alpha_freq = float(10.5 - 0.03 * (age - 25.0) - 0.8 * is_mci + rng.normal(0, 0.25))
            pfc_efficiency = float(1.0 - 0.006 * (age - 25.0) - 0.35 * is_mci)
            subj_scalp_gain = float(rng.uniform(0.7, 1.3))
            heart_rate_hz = float(rng.uniform(0.95, 1.35))

            for sess in range(sessions_per_subject):
                # Small session-to-session drift
                sess_gain = float(rng.normal(1.0, 0.05))
                for _ in range(trials_per_session):
                    # 4 latent hub neural drives at fnirs_fs, upsampled for EEG envelope
                    z_hubs_slow = np.zeros((4, T_fnirs), dtype=np.float32)
                    for h in range(4):
                        # Event-related bursts + smooth slow fluctuations
                        burst = np.zeros(T_fnirs, dtype=np.float32)
                        onset = int(rng.integers(int(1.5 * fnirs_fs), int(6.0 * fnirs_fs)))
                        dur = int(rng.integers(int(3.0 * fnirs_fs), int(6.0 * fnirs_fs)))
                        gain = pfc_efficiency if h == 0 else 1.0
                        burst[onset : min(T_fnirs, onset + dur)] = gain * float(rng.uniform(0.7, 1.3))
                        z_hubs_slow[h] = burst + rng.normal(0.0, 0.15, size=T_fnirs)

                    # --- EEG generation (fast electrical) ---
                    z_hubs_fast = np.array(
                        [np.interp(t_eeg, t_fnirs, z_hubs_slow[h]) for h in range(4)],
                        dtype=np.float32,
                    )
                    eeg_hub_sig = np.zeros((4, T_eeg), dtype=np.float32)
                    for h in range(4):
                        phase_a = rng.uniform(0, 2 * np.pi)
                        phase_g = rng.uniform(0, 2 * np.pi)
                        # Active cortical drive suppresses alpha & boosts gamma/beta
                        alpha_osc = (1.2 - 0.4 * z_hubs_fast[h]) * np.sin(
                            2 * np.pi * alpha_freq * t_eeg + phase_a
                        )
                        beta_gamma = (0.35 + 0.55 * np.maximum(z_hubs_fast[h], 0.0)) * np.sin(
                            2 * np.pi * (24.0 + 3.0 * h) * t_eeg + phase_g
                        )
                        eeg_hub_sig[h] = alpha_osc + beta_gamma

                    eeg = (W_eeg @ eeg_hub_sig) * sess_gain
                    # Add independent EEG sensor + blink artifact
                    eeg += rng.normal(0.0, 0.25, size=eeg.shape).astype(np.float32)
                    blink_t = int(rng.integers(0, T_eeg - int(0.3 * eeg_fs)))
                    eeg[:4, blink_t : blink_t + int(0.25 * eeg_fs)] += 1.8

                    # --- TD-fNIRS generation (HRF-coupled deep + independent shallow) ---
                    # Convolve each hub's neural drive with canonical HRF
                    hbo_hub = np.zeros((4, T_fnirs), dtype=np.float32)
                    for h in range(4):
                        conv = np.convolve(z_hubs_slow[h], hrf, mode="full")[:T_fnirs]
                        hbo_hub[h] = conv.astype(np.float32)

                    cortical_hbo = (W_fnirs @ hbo_hub) * sess_gain
                    cortical_hbr = -0.35 * cortical_hbo  # canonical anti-correlated HbR

                    # Superficial physiological confounders (Mayer ~0.1 Hz + cardiac ~1.1 Hz)
                    mayer = 0.6 * np.sin(2 * np.pi * 0.1 * t_fnirs + rng.uniform(0, 2 * np.pi))
                    cardiac = 0.35 * np.sin(
                        2 * np.pi * heart_rate_hz * t_fnirs + rng.uniform(0, 2 * np.pi)
                    )
                    shallow_phys = subj_scalp_gain * (mayer + cardiac)[None, :]

                    # DTOF moments: m0 (shallow-dominated), m1 (mid-deep), m2 (deepest cortical)
                    m0 = -0.9 * shallow_phys - 0.15 * cortical_hbo + rng.normal(0, 0.08, cortical_hbo.shape)
                    m1 = -0.25 * shallow_phys - 0.75 * cortical_hbo + rng.normal(0, 0.08, cortical_hbo.shape)
                    m2 = -0.08 * shallow_phys - 0.95 * cortical_hbo + rng.normal(0, 0.10, cortical_hbo.shape)

                    # Stack (C_fnirs, 5, T_fnirs) -> [HbO, HbR, m0, m1, m2]
                    fnirs = np.stack([cortical_hbo, cortical_hbr, m0, m1, m2], axis=1).astype(np.float32)

                    # Standardize per-sample per-channel for stable pretraining
                    eeg = (eeg - eeg.mean(axis=-1, keepdims=True)) / (eeg.std(axis=-1, keepdims=True) + 1e-5)
                    fnirs = (fnirs - fnirs.mean(axis=-1, keepdims=True)) / (
                        fnirs.std(axis=-1, keepdims=True) + 1e-5
                    )

                    self.samples.append(
                        MultimodalSample(
                            eeg=torch.from_numpy(eeg),
                            fnirs=torch.from_numpy(fnirs),
                            eeg_coords=torch.from_numpy(eeg_coords_norm.copy()),
                            fnirs_coords=torch.from_numpy(fnirs_coords_norm.copy()),
                            subject_id=subj,
                            session_id=sess,
                            label=is_mci,
                            brain_age=age,
                        )
                    )

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, idx: int) -> dict[str, torch.Tensor]:
        s = self.samples[idx]
        return {
            "eeg": s.eeg,
            "fnirs": s.fnirs,
            "eeg_coords": s.eeg_coords,
            "fnirs_coords": s.fnirs_coords,
            "subject_id": torch.tensor(s.subject_id, dtype=torch.long),
            "session_id": torch.tensor(s.session_id, dtype=torch.long),
            "label": torch.tensor(s.label, dtype=torch.long),
            "brain_age": torch.tensor(s.brain_age, dtype=torch.float32),
        }
