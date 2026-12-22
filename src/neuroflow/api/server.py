"""NeuroFlow Signal Desk Live API (FastAPI) for real-time optical physics & telemetry."""

from __future__ import annotations

import asyncio
from collections import defaultdict, deque
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import tempfile
import threading
import time
from typing import Any
import numpy as np
import torch

from neuroflow.clinical.trial_simulator import simulate_cns_trial_enrichment
from neuroflow.data.flow2_real_dataset import _pair_hbo_hbr_channels
from neuroflow.data.snirf_loader import load_snirf, normalize_mni_coords, run_optical_qc
from neuroflow.models.neuroflow_fm import NeuroFlowConfig, NeuroFlowFM
from neuroflow.physics.dtof import (
    TissueOpticalProps,
    compute_dtof_moments,
    invert_chromophores,
    simulate_dtof,
)
from neuroflow.streaming.lsl_bridge import LSL_AVAILABLE

try:
    from fastapi import FastAPI, File, HTTPException, Request, UploadFile, WebSocket, WebSocketDisconnect
    from fastapi.middleware.cors import CORSMiddleware
    from pydantic import BaseModel, Field
except ImportError:  # pragma: no cover - optional server extra
    FastAPI = None  # type: ignore[assignment]
    File = None  # type: ignore[assignment]
    HTTPException = Exception  # type: ignore[assignment]
    Request = Any  # type: ignore[assignment]
    UploadFile = Any  # type: ignore[assignment]
    WebSocket = Any  # type: ignore[assignment]
    WebSocketDisconnect = Exception  # type: ignore[assignment]
    CORSMiddleware = None  # type: ignore[assignment]
    BaseModel = object  # type: ignore[assignment]
    Field = lambda *a, **kw: None  # type: ignore[assignment]


ROOT_DIR = Path(__file__).resolve().parents[3]
DASH_DIR = ROOT_DIR / "dashboard"
CKPT_PATH = ROOT_DIR / "checkpoints" / "neuroflow_v02_flow2.pt"
MAX_UPLOAD_BYTES = 25 * 1024 * 1024  # 25 MB safety cap for public user testing
HDF5_MAGIC = b"\x89HDF\r\n\x1a\n"

_MODEL_LOCK = threading.Lock()
_CACHED_MODEL: tuple[NeuroFlowFM, bool] | None = None
_RATE_LOCK = threading.Lock()
_RATE_BUCKETS: dict[str, deque[float]] = defaultdict(deque)


def _get_cached_model() -> tuple[NeuroFlowFM, bool]:
    """Load NeuroFlow-FM checkpoint once per worker process (thread-safe)."""
    global _CACHED_MODEL
    if _CACHED_MODEL is not None:
        return _CACHED_MODEL
    with _MODEL_LOCK:
        if _CACHED_MODEL is not None:
            return _CACHED_MODEL
        cfg = NeuroFlowConfig(
            d_model=64, d_trait=32, d_state=32, n_heads=4, n_layers=2, n_experts=4, fnirs_patch_len=15, fnirs_features=2
        )
        model = NeuroFlowFM(cfg)
        ckpt_loaded = False
        if CKPT_PATH.exists():
            blob = torch.load(CKPT_PATH, map_location="cpu", weights_only=False)
            model.load_state_dict(blob["state_dict"], strict=False)
            ckpt_loaded = True
        model.eval()
        _CACHED_MODEL = (model, ckpt_loaded)
        return _CACHED_MODEL


def _require_enterprise_key(request: Request) -> None:
    """Enforce X-API-Key header when NEUROFLOW_API_KEY is configured for enterprise VPC deployments."""
    expected = os.environ.get("NEUROFLOW_API_KEY", "").strip()
    if not expected:
        return
    provided = (request.headers.get("x-api-key") or "").strip()
    if provided != expected:
        raise HTTPException(status_code=401, detail="Missing or invalid X-API-Key header.")


def _write_audit_event(action: str, client_ip: str, meta: dict[str, Any] | None = None) -> None:
    """Append a zero-PHI audit trail record for enterprise compliance."""
    record = {
        "timestamp_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "action": action,
        "client_ip": client_ip,
        "meta": meta or {},
    }
    DASH_DIR.mkdir(parents=True, exist_ok=True)
    with (DASH_DIR / "audit_log.jsonl").open("a", encoding="utf-8") as f:
        f.write(json.dumps(record) + "\n")


def _check_rate_limit(client_ip: str, limit: int = 60, window_sec: float = 60.0) -> None:
    now = time.monotonic()
    with _RATE_LOCK:
        bucket = _RATE_BUCKETS[client_ip]
        while bucket and (now - bucket[0]) > window_sec:
            bucket.popleft()
        if len(bucket) >= limit:
            raise HTTPException(status_code=429, detail="Rate limit exceeded. Please retry in a moment.")
        bucket.append(now)


def _load_json(name: str) -> Any:
    p = DASH_DIR / name
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else None


def load_unified_telemetry() -> dict[str, Any]:
    """Return all exported benchmark & real OpenNeuro Flow 2 telemetry in one payload."""
    return {
        "telemetry": _load_json("telemetry.json"),
        "openneuro": _load_json("openneuro_real_summary.json"),
        "real_bench": _load_json("real_flow2_benchmark.json"),
        "ds006545": _load_json("ds006545_reliability.json"),
    }


def compute_live_dtof(
    rho_mm: float = 30.0,
    mu_a: float = 0.012,
    mu_s_prime: float = 1.0,
    irf_fwhm_ps: float = 130.0,
) -> dict[str, Any]:
    """Compute analytical TD-fNIRS DTOF curve and statistical moments."""
    time_ps = np.linspace(10.0, 3500.0, 120)
    props = TissueOpticalProps(mu_a=mu_a, mu_s_prime=mu_s_prime, n_tissue=1.4)
    dtof = simulate_dtof(time_ps, rho_mm=rho_mm, props=props, irf_fwhm_ps=irf_fwhm_ps)
    m0, m1, m2 = compute_dtof_moments(time_ps, dtof)
    return {
        "time_ps": [round(float(x), 1) for x in time_ps],
        "dtof": [round(float(y), 6) for y in dtof],
        "m0": round(m0, 4),
        "m1_ps": round(m1, 1),
        "std_ps": round(float(np.sqrt(max(m2, 0.0))), 1),
    }


def infer_snirf_file(path: Path) -> dict[str, Any]:
    """Run Optical QC + NeuroFlow-FM checkpoint inference on a `.snirf` recording."""
    rec = load_snirf(path)
    T, C = rec.data.shape
    n_eval = min(C, 128)
    qc = run_optical_qc(rec.data[:, :n_eval], fs_hz=rec.fs_hz)
    finite_snrs = qc.cardiac_snr_db[np.isfinite(qc.cardiac_snr_db) & (qc.cardiac_snr_db > -90)]

    paired, coords_raw = _pair_hbo_hbr_channels(rec.data, rec.channel_coords_mni, rec.data_types, max_spatial_channels=32)
    coords_mm = coords_raw * 1000.0 if np.max(np.abs(coords_raw)) < 2.0 else coords_raw
    coords_norm = normalize_mni_coords(coords_mm)
    paired = np.nan_to_num(paired, nan=0.0, posinf=0.0, neginf=0.0)
    win_len = min(60, max(15, (paired.shape[-1] // 15) * 15))
    x = paired[:, :, :win_len]
    x = np.clip((x - x.mean(axis=-1, keepdims=True)) / (x.std(axis=-1, keepdims=True) + 1e-5), -5.0, 5.0)

    model, ckpt_loaded = _get_cached_model()

    with torch.no_grad():
        tok, _ = model.fnirs_tokenizer(torch.from_numpy(x).unsqueeze(0))
        h, ch_attn = model._encode_stream(
            tok, torch.from_numpy(coords_norm).unsqueeze(0), modality_id=1, mask=None, return_attn=True
        )
        emb = h.mean(dim=(1, 2)).squeeze(0).numpy()
        attn_np = ch_attn.squeeze(0).numpy()

    top_idx = np.argsort(attn_np)[-5:][::-1]
    top_channels = [
        {
            "channel_rank": int(r + 1),
            "mni_mm": [round(float(v), 1) for v in coords_mm[idx]],
            "attention_weight_pct": round(float(attn_np[idx]) * 100.0, 2),
        }
        for r, idx in enumerate(top_idx)
    ]

    return {
        "filename": path.name,
        "checkpoint_loaded": ckpt_loaded,
        "n_channels_raw": int(C),
        "n_timepoints": int(T),
        "sampling_rate_hz": round(float(rec.fs_hz), 3),
        "qc_pass_rate_pct": round(qc.pass_rate * 100.0, 2),
        "median_cardiac_snr_db": round(float(np.median(finite_snrs)), 2) if len(finite_snrs) else 0.0,
        "embedding_l2_norm": round(float(np.linalg.norm(emb)), 4),
        "top_attended_mni_channels": top_channels,
    }


class DTOFRequest(BaseModel):
    rho_mm: float = Field(default=30.0, ge=5.0, le=55.0)
    mu_a: float = Field(default=0.012, ge=0.002, le=0.05)
    mu_s_prime: float = Field(default=1.0, ge=0.4, le=2.5)
    irf_fwhm_ps: float = Field(default=130.0, ge=0.0, le=400.0)


class ChromophoreRequest(BaseModel):
    delta_mu_a_690: float = -0.0005
    delta_mu_a_850: float = 0.0012


class TrialPowerRequest(BaseModel):
    true_effect_size_d: float = 0.45
    baseline_icc: float = 0.40
    biomarker_icc: float = 0.85
    biomarker_auc: float = 0.86
    cost_per_patient_kusd: float = 65.0


class FeedbackRequest(BaseModel):
    room: str = Field(default="story", max_length=32)
    language_mode: str = Field(default="plain", max_length=32)
    theme: str = Field(default="light", max_length=16)
    category: str = Field(default="clarity", max_length=32)
    clarity_rating: int = Field(default=5, ge=1, le=5)
    note: str = Field(default="", max_length=2000)


def create_app():
    if FastAPI is None:
        raise RuntimeError("Install fastapi and uvicorn to run the live API: `uv add fastapi uvicorn`")

    app = FastAPI(title="NeuroFlow Signal Desk API", version="0.2.0")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/api/health")
    def health():
        return {
            "status": "ok",
            "service": "neuroflow-signal-desk",
            "version": "1.1.0",
            "enterprise_auth_enabled": bool(os.environ.get("NEUROFLOW_API_KEY", "").strip()),
        }

    @app.get("/api/community/leaderboard")
    def community_leaderboard():
        return {
            "schema_version": "1.0.0",
            "entries": [
                {
                    "rank": 1,
                    "model": "NeuroFlow-FM v0.2 (TD-fNIRS + EEG)",
                    "datasets": ["ds005927", "ds004514", "ds006545"],
                    "zero_shot_alignment": 0.9772,
                    "zero_shot_icc_p75": 0.656,
                    "license": "MIT",
                },
                {
                    "rank": 2,
                    "model": "Optical-Only Transformer (TD-fNIRS)",
                    "datasets": ["ds005927"],
                    "macro_f1": 0.513,
                    "license": "MIT",
                },
                {
                    "rank": 3,
                    "model": "Raw Optical Moment Baseline",
                    "datasets": ["ds006545"],
                    "zero_shot_icc_p75": 0.307,
                    "license": "Open Baseline",
                },
            ],
        }

    @app.get("/api/telemetry")
    def telemetry():
        return load_unified_telemetry()

    @app.get("/api/provenance")
    def provenance():
        reg = _load_json("provenance_registry.json")
        return reg or {"schema_version": "1.0.0", "entries": [], "specialists": []}

    @app.get("/api/stream/status")
    def stream_status():
        return {
            "lsl_available": LSL_AVAILABLE,
            "supported_modes": ["lsl_hardware", "snirf_emulator"],
            "online_qc": "welch_0.8_1.8hz_cardiac_snr",
        }

    @app.post("/api/physics/dtof")
    def physics_dtof(req: DTOFRequest):
        return compute_live_dtof(req.rho_mm, req.mu_a, req.mu_s_prime, req.irf_fwhm_ps)

    @app.post("/api/physics/chromophores")
    def physics_chromophores(req: ChromophoreRequest):
        hbo, hbr = invert_chromophores(
            np.array([req.delta_mu_a_690], dtype=np.float64),
            np.array([req.delta_mu_a_850], dtype=np.float64),
        )
        return {"delta_hbo_uM": round(float(hbo[0]), 3), "delta_hbr_uM": round(float(hbr[0]), 3)}

    @app.post("/api/clinical/trial-power")
    def clinical_trial_power(req: TrialPowerRequest):
        return simulate_cns_trial_enrichment(
            true_effect_size_d=req.true_effect_size_d,
            baseline_icc=req.baseline_icc,
            biomarker_icc=req.biomarker_icc,
            biomarker_auc=req.biomarker_auc,
            cost_per_patient_kusd=req.cost_per_patient_kusd,
        ).__dict__

    @app.post("/api/feedback")
    def submit_feedback(req: FeedbackRequest, request: Request):
        client_ip = request.client.host if request.client else "unknown"
        _check_rate_limit(f"fb:{client_ip}", limit=30, window_sec=60.0)
        entry = {
            "timestamp_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            **req.model_dump(),
        }
        fb_path = DASH_DIR / "user_feedback.jsonl"
        DASH_DIR.mkdir(parents=True, exist_ok=True)
        with fb_path.open("a", encoding="utf-8") as f:
            f.write(json.dumps(entry) + "\n")
        return {"status": "recorded", "timestamp_utc": entry["timestamp_utc"]}

    @app.post("/api/infer/snirf")
    async def infer_snirf_endpoint(request: Request, file: UploadFile = File(...)):
        _require_enterprise_key(request)
        client_ip = request.client.host if request.client else "unknown"
        _check_rate_limit(f"snirf:{client_ip}", limit=30, window_sec=60.0)
        raw = await file.read()
        if len(raw) > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail="SNIRF file exceeds 25 MB upload limit.")
        if not raw.startswith(HDF5_MAGIC):
            raise HTTPException(status_code=400, detail="Invalid SNIRF file: expected HDF5 header.")
        suffix = Path(file.filename or "upload.snirf").suffix or ".snirf"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(raw)
            tmp_path = Path(tmp.name)
        try:
            report = infer_snirf_file(tmp_path)
            report["filename"] = file.filename or "upload.snirf"
            _write_audit_event("infer_snirf", client_ip, {"bytes": len(raw), "n_frames": report.get("n_frames")})
            return report
        finally:
            tmp_path.unlink(missing_ok=True)

    @app.websocket("/ws/stream")
    async def ws_live_stream(websocket: WebSocket, speed: float = 2.0):
        await websocket.accept()
        trace = _load_json("live_stream_trace.json")
        if not trace:
            await websocket.send_json({"error": "No live_stream_trace.json exported yet."})
            await websocket.close()
            return
        fs = float(trace.get("fs_hz", 3.76))
        dt = max(0.05, (1.0 / fs) / max(speed, 0.25))
        hbo_frames = trace["hbo_frames"]
        hbr_frames = trace["hbr_frames"]
        try:
            idx = 0
            while True:
                f = idx % len(hbo_frames)
                await websocket.send_json(
                    {
                        "frame": f,
                        "time_sec": round(f / fs, 2),
                        "hbo": hbo_frames[f],
                        "hbr": hbr_frames[f],
                        "mean_hbo": round(float(np.mean(hbo_frames[f])), 3),
                        "mean_hbr": round(float(np.mean(hbr_frames[f])), 3),
                    }
                )
                idx += 1
                await asyncio.sleep(dt)
        except WebSocketDisconnect:
            return

    return app


app = create_app() if FastAPI is not None else None
