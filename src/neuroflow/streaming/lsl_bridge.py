"""Lab Streaming Layer (LSL) real-time hardware bridge & online optical QC ring buffer.

Provides a unified streaming interface for:
1. Physical LSL-enabled EEG / TD-fNIRS headsets (`LSLHardwareInlet`, requires optional `pylsl`).
2. Real-time hardware-in-the-loop `.snirf` replay (`SnirfHardwareEmulator`) using the exact same
   `OnlineOpticalRingBuffer` and Welch 0.8–1.8 Hz cardiac-SNR QC pipeline.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass
from pathlib import Path
import time
from typing import Iterator

import numpy as np

from neuroflow.data.snirf_loader import load_snirf, run_optical_qc

try:
    import pylsl  # type: ignore[import-not-found]

    LSL_AVAILABLE = True
except ImportError:
    pylsl = None
    LSL_AVAILABLE = False


@dataclass
class StreamPacket:
    """Single real-time telemetry packet emitted by the hardware bridge."""

    frame_index: int
    timestamp_sec: float
    source_mode: str  # "lsl_hardware" | "snirf_emulator"
    n_channels: int
    fs_hz: float
    mean_signal: float
    std_signal: float
    qc_ready: bool
    qc_pass_rate_pct: float
    median_cardiac_snr_db: float

    def to_dict(self) -> dict[str, float | int | str | bool]:
        return asdict(self)


class OnlineOpticalRingBuffer:
    """Fixed-horizon ring buffer computing sliding-window Welch cardiac-SNR QC."""

    def __init__(self, n_channels: int, fs_hz: float, window_sec: float = 8.0) -> None:
        self.n_channels = int(n_channels)
        self.fs_hz = float(fs_hz)
        self.window_len = max(16, int(round(window_sec * fs_hz)))
        self._buf = np.zeros((self.window_len, self.n_channels), dtype=np.float32)
        self._count = 0

    def push(self, sample: np.ndarray) -> None:
        """Append one `(C,)` sample vector to the ring buffer."""
        vec = np.asarray(sample, dtype=np.float32).reshape(-1)[: self.n_channels]
        idx = self._count % self.window_len
        self._buf[idx, : len(vec)] = vec
        self._count += 1

    @property
    def is_full(self) -> bool:
        return self._count >= self.window_len

    def snapshot(self) -> np.ndarray:
        """Return chronologically ordered `(T, C)` buffer contents."""
        if not self.is_full:
            return self._buf[: self._count].copy()
        start = self._count % self.window_len
        return np.concatenate([self._buf[start:], self._buf[:start]], axis=0)

    def evaluate_qc(self, max_eval_channels: int = 32) -> tuple[bool, float, float]:
        """Run Welch 0.8–1.8 Hz cardiac-SNR QC when the window is populated."""
        if not self.is_full:
            return False, 0.0, 0.0
        data = self.snapshot()[:, : min(self.n_channels, max_eval_channels)]
        qc = run_optical_qc(data, fs_hz=self.fs_hz)
        finite = qc.cardiac_snr_db[np.isfinite(qc.cardiac_snr_db) & (qc.cardiac_snr_db > -90)]
        med_snr = float(np.median(finite)) if len(finite) else 0.0
        return True, round(qc.pass_rate * 100.0, 2), round(med_snr, 2)


class SnirfHardwareEmulator:
    """Streams a real recorded `.snirf` file frame-by-frame through `OnlineOpticalRingBuffer`."""

    def __init__(self, snirf_path: Path | str, max_channels: int = 32, window_sec: float = 8.0) -> None:
        self.snirf_path = Path(snirf_path)
        self.rec = load_snirf(self.snirf_path)
        self.n_channels = min(self.rec.data.shape[1], max_channels)
        self.fs_hz = float(self.rec.fs_hz)
        self.ring = OnlineOpticalRingBuffer(self.n_channels, self.fs_hz, window_sec=window_sec)

    def stream(
        self,
        max_frames: int = 64,
        realtime: bool = False,
        qc_every: int = 8,
    ) -> Iterator[StreamPacket]:
        """Yield `StreamPacket` frames identically to a live LSL hardware inlet."""
        total = min(max_frames, self.rec.data.shape[0])
        dt = 1.0 / max(self.fs_hz, 1e-3)
        last_qc = (False, 0.0, 0.0)

        for i in range(total):
            sample = np.nan_to_num(self.rec.data[i, : self.n_channels], nan=0.0, posinf=0.0, neginf=0.0)
            self.ring.push(sample)
            if self.ring.is_full and (i % max(1, qc_every) == 0 or i == total - 1):
                last_qc = self.ring.evaluate_qc(max_eval_channels=self.n_channels)

            yield StreamPacket(
                frame_index=i,
                timestamp_sec=round(i * dt, 3),
                source_mode="snirf_emulator",
                n_channels=self.n_channels,
                fs_hz=round(self.fs_hz, 3),
                mean_signal=round(float(np.mean(sample)), 5),
                std_signal=round(float(np.std(sample)), 5),
                qc_ready=last_qc[0],
                qc_pass_rate_pct=last_qc[1],
                median_cardiac_snr_db=last_qc[2],
            )
            if realtime:
                time.sleep(dt)


class LSLHardwareInlet:
    """Connects directly to a live Lab Streaming Layer (LSL) EEG or TD-fNIRS headset."""

    def __init__(self, stream_type: str = "NIRS", timeout_sec: float = 5.0, window_sec: float = 8.0) -> None:
        if not LSL_AVAILABLE:
            raise RuntimeError("pylsl is not installed. Install with `uv add pylsl` to connect physical LSL headsets.")
        streams = pylsl.resolve_byprop("type", stream_type, timeout=timeout_sec)
        if not streams:
            raise TimeoutError(f"No live LSL stream of type='{stream_type}' found within {timeout_sec}s.")
        self.inlet = pylsl.StreamInlet(streams[0])
        info = self.inlet.info()
        self.n_channels = int(info.channel_count())
        self.fs_hz = float(info.nominal_srate() or 10.0)
        self.ring = OnlineOpticalRingBuffer(self.n_channels, self.fs_hz, window_sec=window_sec)

    def stream(self, max_frames: int = 256, qc_every: int = 8) -> Iterator[StreamPacket]:
        last_qc = (False, 0.0, 0.0)
        for i in range(max_frames):
            sample_list, ts = self.inlet.pull_sample(timeout=2.0)
            if sample_list is None:
                continue
            sample = np.asarray(sample_list, dtype=np.float32)
            self.ring.push(sample)
            if self.ring.is_full and (i % max(1, qc_every) == 0):
                last_qc = self.ring.evaluate_qc()
            yield StreamPacket(
                frame_index=i,
                timestamp_sec=round(float(ts), 4),
                source_mode="lsl_hardware",
                n_channels=self.n_channels,
                fs_hz=round(self.fs_hz, 3),
                mean_signal=round(float(np.mean(sample)), 5),
                std_signal=round(float(np.std(sample)), 5),
                qc_ready=last_qc[0],
                qc_pass_rate_pct=last_qc[1],
                median_cardiac_snr_db=last_qc[2],
            )
