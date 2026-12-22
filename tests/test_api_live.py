"""End-to-end HTTP & WebSocket integration tests for NeuroFlow FastAPI backend."""

from __future__ import annotations

from pathlib import Path
import h5py
import numpy as np
import pytest

fastapi = pytest.importorskip("fastapi")
from fastapi.testclient import TestClient  # noqa: E402
from neuroflow.api.server import create_app  # noqa: E402


@pytest.fixture(scope="module")
def client() -> TestClient:
    return TestClient(create_app())


def test_api_health_and_telemetry(client: TestClient) -> None:
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

    t = client.get("/api/telemetry")
    assert t.status_code == 200
    body = t.json()
    assert body["telemetry"] is not None
    assert body["real_bench"] is not None


def test_api_physics_dtof_and_chromophores(client: TestClient) -> None:
    r10 = client.post("/api/physics/dtof", json={"rho_mm": 10.0, "mu_a": 0.012, "mu_s_prime": 1.0})
    r30 = client.post("/api/physics/dtof", json={"rho_mm": 30.0, "mu_a": 0.012, "mu_s_prime": 1.0})
    assert r10.status_code == 200 and r30.status_code == 200
    assert r30.json()["m1_ps"] > r10.json()["m1_ps"]

    rc = client.post("/api/physics/chromophores", json={"delta_mu_a_690": -0.0005, "delta_mu_a_850": 0.0012})
    assert rc.status_code == 200
    assert rc.json()["delta_hbo_uM"] > 0.0
    assert rc.json()["delta_hbr_uM"] < 0.0


def test_api_clinical_trial_power(client: TestClient) -> None:
    r = client.post(
        "/api/clinical/trial-power",
        json={"true_effect_size_d": 0.45, "baseline_icc": 0.40, "biomarker_icc": 0.88, "biomarker_auc": 0.86, "cost_per_patient_kusd": 65.0},
    )
    assert r.status_code == 200
    d = r.json()
    assert d["enriched_n_total"] < d["unstratified_n_total"]
    assert d["net_savings_musd"] > 0.0


def test_api_snirf_multipart_upload(client: TestClient, tmp_path: Path) -> None:
    snirf_path = tmp_path / "upload_test.snirf"
    T, C = 80, 6
    t = np.arange(T) / 5.0
    data = np.sin(2 * np.pi * 1.1 * t)[:, None] * np.ones((1, C), dtype=np.float32)
    with h5py.File(snirf_path, "w") as f:
        nirs = f.create_group("nirs")
        d1 = nirs.create_group("data1")
        d1.create_dataset("time", data=t)
        d1.create_dataset("dataTimeSeries", data=data)
        for i in range(C):
            ml = d1.create_group(f"measurementList{i+1}")
            ml.create_dataset("sourceIndex", data=1)
            ml.create_dataset("detectorIndex", data=(i // 2) + 1)
            ml.create_dataset("dataTypeLabel", data=b"HbO" if i % 2 == 0 else b"HbR")
        probe = nirs.create_group("probe")
        probe.create_dataset("sourcePos3D", data=np.array([[0.0, 50.0, 20.0]], dtype=np.float32))
        probe.create_dataset("detectorPos3D", data=np.array([[10.0, 50.0, 20.0], [-10.0, 50.0, 20.0], [0.0, 60.0, 20.0]], dtype=np.float32))

    with open(snirf_path, "rb") as fh:
        r = client.post("/api/infer/snirf", files={"file": ("upload_test.snirf", fh, "application/octet-stream")})
    assert r.status_code == 200
    body = r.json()
    assert body["filename"] == "upload_test.snirf"
    assert body["n_channels_raw"] == C


def test_api_websocket_live_stream(client: TestClient) -> None:
    with client.websocket_connect("/ws/stream?speed=8.0") as ws:
        frame0 = ws.receive_json()
        frame1 = ws.receive_json()
    assert frame0["frame"] == 0
    assert frame1["frame"] == 1
    assert len(frame0["hbo"]) == 24


def test_live_api_provenance_registry():
    app = create_app()
    client = TestClient(app)
    r = client.get("/api/provenance")
    assert r.status_code == 200
    body = r.json()
    assert body["schema_version"] == "1.0.0"
    assert len(body["entries"]) >= 6
    assert len(body["specialists"]) == 4


def test_api_stream_status_and_lsl_ring_buffer():
    import numpy as np
    from neuroflow.streaming.lsl_bridge import OnlineOpticalRingBuffer

    app = create_app()
    client = TestClient(app)
    r = client.get("/api/stream/status")
    assert r.status_code == 200
    body = r.json()
    assert "snirf_emulator" in body["supported_modes"]
    assert "lsl_hardware" in body["supported_modes"]

    # Feed 40 samples (10 s @ 4 Hz) with a 1.1 Hz cardiac pulse into the online ring buffer
    fs = 4.0
    ring = OnlineOpticalRingBuffer(n_channels=4, fs_hz=fs, window_sec=8.0)
    t_arr = np.arange(40) / fs
    for ti in t_arr:
        val = 100.0 + 2.5 * np.sin(2.0 * np.pi * 1.1 * ti)
        ring.push(np.array([val, val * 1.01, val * 0.99, val * 1.02], dtype=np.float32))
    ready, pass_pct, snr_db = ring.evaluate_qc()
    assert ready is True
    assert pass_pct >= 50.0
    assert np.isfinite(snr_db)


def test_api_upload_guardrails_feedback_and_concurrency():
    from concurrent.futures import ThreadPoolExecutor

    app = create_app()
    client = TestClient(app)

    # 1. Invalid non-HDF5 upload must be rejected cleanly with 400
    bad = client.post("/api/infer/snirf", files={"file": ("bad.snirf", b"not-an-hdf5-file", "application/octet-stream")})
    assert bad.status_code == 400

    # 2. Structured user-testing feedback endpoint
    fb = client.post(
        "/api/feedback",
        json={"room": "story", "language_mode": "plain", "theme": "light", "category": "clarity", "clarity_rating": 5, "note": "Clear!"},
    )
    assert fb.status_code == 200
    assert fb.json()["status"] == "recorded"

    # 3. 16 concurrent parallel API requests (scalable user-testing smoke load test)
    def hit(i: int) -> int:
        if i % 3 == 0:
            return client.get("/api/health").status_code
        if i % 3 == 1:
            return client.get("/api/provenance").status_code
        return client.post("/api/physics/dtof", json={"rho_mm": 30.0}).status_code

    with ThreadPoolExecutor(max_workers=8) as pool:
        codes = list(pool.map(hit, range(16)))
    assert all(c == 200 for c in codes)


def test_api_community_leaderboard(client: TestClient) -> None:
    r = client.get("/api/community/leaderboard")
    assert r.status_code == 200
    body = r.json()
    assert body["schema_version"] == "1.0.0"
    assert len(body["entries"]) >= 3
    assert body["entries"][0]["rank"] == 1


def test_enterprise_api_key_guard(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("NEUROFLOW_API_KEY", "enterprise-secret-token")
    h = client.get("/api/health")
    assert h.status_code == 200
    assert h.json()["enterprise_auth_enabled"] is True

    # Missing key must return 401
    denied = client.post("/api/infer/snirf", files={"file": ("bad.snirf", b"not-hdf5", "application/octet-stream")})
    assert denied.status_code == 401

    # Valid key passes auth guard and reaches HDF5 validation (400)
    authed = client.post(
        "/api/infer/snirf",
        headers={"X-API-Key": "enterprise-secret-token"},
        files={"file": ("bad.snirf", b"not-hdf5", "application/octet-stream")},
    )
    assert authed.status_code == 400
