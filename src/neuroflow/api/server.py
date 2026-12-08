"""NeuroFlow Signal Desk Live API (FastAPI) for real-time optical physics & telemetry."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any
import numpy as np

from neuroflow.physics.dtof import (
    TissueOpticalProps,
    compute_dtof_moments,
    invert_chromophores,
    simulate_dtof,
)

try:
    from fastapi import FastAPI
    from fastapi.middleware.cors import CORSMiddleware
    from pydantic import BaseModel, Field
except ImportError:  # pragma: no cover - optional server extra
    FastAPI = None  # type: ignore[assignment]
    CORSMiddleware = None  # type: ignore[assignment]
    BaseModel = object  # type: ignore[assignment]
    Field = lambda *a, **kw: None  # type: ignore[assignment]


ROOT_DIR = Path(__file__).resolve().parents[3]
DASH_DIR = ROOT_DIR / "dashboard"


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

    class DTOFRequest(BaseModel):
        rho_mm: float = Field(default=30.0, ge=5.0, le=55.0)
        mu_a: float = Field(default=0.012, ge=0.002, le=0.05)
        mu_s_prime: float = Field(default=1.0, ge=0.4, le=2.5)
        irf_fwhm_ps: float = Field(default=130.0, ge=0.0, le=400.0)

    class ChromophoreRequest(BaseModel):
        delta_mu_a_690: float = -0.0005
        delta_mu_a_850: float = 0.0012

    @app.get("/api/health")
    def health():
        return {"status": "ok", "service": "neuroflow-signal-desk", "version": "0.2.0"}

    @app.get("/api/telemetry")
    def telemetry():
        return load_unified_telemetry()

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

    return app


app = create_app() if FastAPI is not None else None
