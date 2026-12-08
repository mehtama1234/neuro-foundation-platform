"""Unit & integration tests for the NeuroFlow Platform v0.2."""

from __future__ import annotations

from pathlib import Path
import h5py
import numpy as np
import torch

from neuroflow.data.snirf_loader import load_snirf, normalize_mni_coords, run_optical_qc
from neuroflow.data.synthetic_multimodal import MultimodalBrainDataset
from neuroflow.eval.metrics import compute_icc_2_1, subject_disjoint_split
from neuroflow.models.neuroflow_fm import NeuroFlowConfig, NeuroFlowFM
from neuroflow.physics.dtof import (
    TissueOpticalProps,
    canonical_hrf,
    compute_dtof_moments,
    invert_chromophores,
    simulate_dtof,
)


def test_dtof_depth_and_moments_physics() -> None:
    t = np.linspace(10.0, 4000.0, 400)
    props = TissueOpticalProps(mu_a=0.012, mu_s_prime=1.0, n_tissue=1.4)
    d10 = simulate_dtof(t, rho_mm=10.0, props=props)
    d30 = simulate_dtof(t, rho_mm=30.0, props=props)

    m0_10, m1_10, m2_10 = compute_dtof_moments(t, d10)
    m0_30, m1_30, m2_30 = compute_dtof_moments(t, d30)

    assert np.isclose(m0_10, 1.0, atol=1e-2)
    assert np.isclose(m0_30, 1.0, atol=1e-2)
    assert m1_30 > m1_10
    assert m2_30 > m2_10


def test_chromophore_inversion_signs() -> None:
    hbo, hbr = invert_chromophores(np.array([-0.0005]), np.array([0.0012]))
    assert hbo[0] > 0.0
    assert hbr[0] < 0.0


def test_canonical_hrf_peak_latency() -> None:
    dt = 0.1
    h = canonical_hrf(dt_sec=dt, duration_sec=30.0)
    peak_sec = float(np.argmax(h) * dt)
    assert 4.0 <= peak_sec <= 7.0


def test_snirf_roundtrip_and_qc(tmp_path: Path) -> None:
    snirf_path = tmp_path / "test_flow2.snirf"
    T, C = 200, 4
    fs = 10.0
    t = np.arange(T) / fs
    data = np.zeros((T, C), dtype=np.float32)
    for c in range(3):
        data[:, c] = np.sin(2 * np.pi * 1.1 * t) + 0.05 * np.random.default_rng(c).normal(size=T)

    with h5py.File(snirf_path, "w") as f:
        nirs = f.create_group("nirs")
        d1 = nirs.create_group("data1")
        d1.create_dataset("time", data=t)
        d1.create_dataset("dataTimeSeries", data=data)
        for i in range(C):
            ml = d1.create_group(f"measurementList{i+1}")
            ml.create_dataset("sourceIndex", data=1)
            ml.create_dataset("detectorIndex", data=i + 1)
            ml.create_dataset("wavelengthIndex", data=1 if i % 2 == 0 else 2)
            ml.create_dataset("dataTypeLabel", data=b"moment_1")
        probe = nirs.create_group("probe")
        probe.create_dataset("sourcePos3D", data=np.array([[0.0, 50.0, 20.0]], dtype=np.float32))
        probe.create_dataset(
            "detectorPos3D",
            data=np.array(
                [[10.0, 50.0, 20.0], [-10.0, 50.0, 20.0], [0.0, 60.0, 20.0], [0.0, 40.0, 20.0]],
                dtype=np.float32,
            ),
        )
        probe.create_dataset("wavelengths", data=np.array([690.0, 850.0], dtype=np.float32))

    rec = load_snirf(snirf_path)
    assert rec.data.shape == (T, C)
    assert rec.channel_coords_mni.shape == (C, 3)
    assert np.isclose(rec.fs_hz, fs, atol=1e-2)

    qc = run_optical_qc(rec.data, rec.fs_hz)
    assert qc.valid_mask[:3].all()
    assert not qc.valid_mask[3]
    assert qc.flatline_mask[3]

    norm_coords = normalize_mni_coords(rec.channel_coords_mni)
    assert np.all(np.abs(norm_coords) <= 1.5)


def test_neuroflow_fm_trait_state_and_attribution() -> None:
    ds = MultimodalBrainDataset(
        n_subjects=4, sessions_per_subject=2, trials_per_session=1, duration_sec=12.0, n_eeg_ch=8, n_fnirs_ch=10
    )
    batch = {k: torch.stack([ds[i][k] for i in range(4)]) for k in ds[0].keys()}
    cfg = NeuroFlowConfig(
        d_model=32, d_trait=16, d_state=16, n_heads=2, n_layers=1, n_experts=2, eeg_patch_len=400, fnirs_patch_len=20
    )
    model = NeuroFlowFM(cfg)

    out = model.forward_pretrain(
        batch["eeg"],
        batch["fnirs"],
        batch["eeg_coords"],
        batch["fnirs_coords"],
        subject_ids=batch["subject_id"],
    )
    assert torch.isfinite(out["loss"])
    assert torch.isfinite(out["loss_trait"])
    out["loss"].backward()

    sub = model.encode_representation(
        batch["eeg"],
        batch["fnirs"],
        batch["eeg_coords"],
        batch["fnirs_coords"],
        return_subspaces=True,
    )
    assert sub["trait"].shape == (4, 16)
    assert sub["state"].shape == (4, 16)
    assert sub["eeg_attribution"].shape == (4, 8)
    assert sub["fnirs_attribution"].shape == (4, 10)


def test_subject_disjoint_and_icc_math() -> None:
    sids = np.repeat(np.arange(10), 4)
    tr, te = subject_disjoint_split(sids, test_fraction=0.3, seed=0)
    assert len(set(sids[tr]).intersection(set(sids[te]))) == 0

    base = np.linspace(1.0, 10.0, 10)[:, None]
    Y = np.concatenate([base, base + 0.05], axis=1)
    icc = compute_icc_2_1(Y)
    assert icc > 0.98


def test_subject_balanced_sampler_and_hbo_hbr_pairing() -> None:
    from neuroflow.data.flow2_real_dataset import _pair_hbo_hbr_channels
    from neuroflow.data.samplers import SubjectBalancedBatchSampler

    sids = np.repeat(np.arange(12), 4)
    sampler = SubjectBalancedBatchSampler(sids, n_subjects_per_batch=4, samples_per_subject=2, seed=0)
    batches = list(sampler)
    assert len(batches) > 0
    for b in batches:
        assert len(b) == 8
        assert len(set(sids[b])) == 4

    # Synthetic HbO/HbR pairing check
    T = 20
    data = np.ones((T, 6), dtype=np.float32)
    coords = np.array([[0, 0, 1], [0, 0, 1], [10, 0, 1], [10, 0, 1], [20, 0, 1], [20, 0, 1]], dtype=np.float32)
    dtypes = np.array(["HbO", "HbR", "HbO", "HbR", "HbO", "HbR"])
    paired, pcoords = _pair_hbo_hbr_channels(data, coords, dtypes, max_spatial_channels=3)
    assert paired.shape == (3, 2, T)
    assert pcoords.shape == (3, 3)


def test_mni_corpus_adapter(tmp_path: Path) -> None:
    from neuroflow.data.mni_corpus_adapter import MNICorpusDataset

    C, T = 18, 120
    np.savez(
        tmp_path / "study01_sub01.npz",
        hbo=np.random.default_rng(0).normal(size=(C, T)).astype(np.float32),
        hbr=np.random.default_rng(1).normal(size=(C, T)).astype(np.float32),
        mni_coords=np.random.default_rng(2).uniform(-50, 50, size=(C, 3)).astype(np.float32),
    )
    ds = MNICorpusDataset(tmp_path, window_len=60, max_channels=24)
    assert len(ds) == 2
    item = ds[0]
    assert item["fnirs"].shape == (24, 2, 60)
    assert item["coords"].shape == (24, 3)
    assert int(item["channel_mask"].sum()) == 18


def test_api_live_dtof_and_snirf_inference(tmp_path: Path) -> None:
    from neuroflow.api.server import compute_live_dtof, infer_snirf_file

    res = compute_live_dtof(rho_mm=30.0)
    assert res["m1_ps"] > 500.0
    assert len(res["time_ps"]) == len(res["dtof"])

    # Create compact synthetic .snirf and verify end-to-end API inference pipeline
    snirf_path = tmp_path / "api_test.snirf"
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

    report = infer_snirf_file(snirf_path)
    assert report["n_channels_raw"] == C
    assert len(report["top_attended_mni_channels"]) >= 1


def test_bids_eeg_1020_mni_and_alignment() -> None:
    from neuroflow.data.bids_eeg_loader import align_eeg_and_fnirs, project_eeg_montage_to_mni

    coords = project_eeg_montage_to_mni(["Fp1", "Fz", "C3", "Cz", "O2"], normalize=True)
    assert coords.shape == (5, 3)
    assert np.all(np.abs(coords) <= 1.5)

    eeg = np.zeros((5, 2000), dtype=np.float32)  # 10 s @ 200 Hz
    fnirs = np.zeros((8, 2, 50), dtype=np.float32)  # 10 s @ 5 Hz
    eeg_al, fnirs_al = align_eeg_and_fnirs(eeg, eeg_fs=200.0, fnirs=fnirs, fnirs_fs=5.0, target_eeg_fs=100)
    assert eeg_al.shape == (5, 1000)
    assert fnirs_al.shape == (8, 2, 50)


def test_clinical_trial_enrichment_economics() -> None:
    from neuroflow.clinical.trial_simulator import simulate_cns_trial_enrichment

    res = simulate_cns_trial_enrichment(
        true_effect_size_d=0.45,
        baseline_icc=0.40,
        biomarker_icc=0.88,
        biomarker_auc=0.86,
        cost_per_patient_kusd=65.0,
    )
    assert res.enriched_n_total < res.unstratified_n_total
    assert res.sample_size_reduction_pct > 50.0
    assert res.net_savings_musd > 0.0





