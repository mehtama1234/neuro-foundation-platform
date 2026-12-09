"""Real-time hardware streaming bridges (LSL + SNIRF hardware-in-the-loop emulator)."""

from .lsl_bridge import (
    LSL_AVAILABLE,
    LSLHardwareInlet,
    OnlineOpticalRingBuffer,
    SnirfHardwareEmulator,
    StreamPacket,
)

__all__ = [
    "LSL_AVAILABLE",
    "LSLHardwareInlet",
    "OnlineOpticalRingBuffer",
    "SnirfHardwareEmulator",
    "StreamPacket",
]
