"""End-to-end NeuroFlow Platform v0.2 benchmark + Layer 5 telemetry exporter."""

from __future__ import annotations

import json
from pathlib import Path
import numpy as np
import torch
from torch.utils.data import DataLoader

from neuroflow.data.samplers import SubjectBalancedBatchSampler
from neuroflow.data.snirf_loader import run_optical_qc
from neuroflow.data.synthetic_multimodal import MultimodalBrainDataset
from neuroflow.eval.metrics import evaluate_linear_probes
from neuroflow.models.neuroflow_fm import NeuroFlowConfig, NeuroFlowFM
from neuroflow.physics.dtof import (
    TissueOpticalProps,
    canonical_hrf,
    compute_dtof_moments,
    invert_chromophores,
    simulate_dtof,
)


def main() -> None:
    torch.manual_seed(42)
    np.random.seed(42)
    root = Path(__file__).resolve().parents[1]
    dash_dir = root / "dashboard"
    dash_dir.mkdir(parents=True, exist_ok=True)

    print("=" * 72)
    print("1. FIRST-PRINCIPLES TD-fNIRS DTOF PHYSICS CHECK")
    print("=" * 72)
    time_ps = np.linspace(10.0, 3500.0, 200)
    props = TissueOpticalProps(mu_a=0.012, mu_s_prime=1.0, n_tissue=1.4)
    dtof_10 = simulate_dtof(time_ps, rho_mm=10.0, props=props, irf_fwhm_ps=130.0)
    dtof_30 = simulate_dtof(time_ps, rho_mm=30.0, props=props, irf_fwhm_ps=130.0)
    _, m1_10, m2_10 = compute_dtof_moments(time_ps, dtof_10)
    _, m1_30, m2_30 = compute_dtof_moments(time_ps, dtof_30)
    print(f"Short separation (10 mm): mean ToF m1 = {m1_10:.1f} ps, std = {np.sqrt(m2_10):.1f} ps")
    print(f"Long  separation (30 mm): mean ToF m1 = {m1_30:.1f} ps, std = {np.sqrt(m2_30):.1f} ps")

    hbo_uM, hbr_uM = invert_chromophores(
        np.array([-0.0005], dtype=np.float64),
        np.array([0.0012], dtype=np.float64),
    )
    print(f"690/850 nm inversion -> delta-HbO = {hbo_uM[0]:+.2f} uM, delta-HbR = {hbr_uM[0]:+.2f} uM")

    hrf_t = np.arange(0.0, 24.0, 0.2)
    hrf_y = canonical_hrf(dt_sec=0.2, duration_sec=24.0)

    print("\n" + "=" * 72)
    print("2. PHYSICS-GROUNDED SIMULTANEOUS EEG + TD-fNIRS DATASET & QC GATE")
    print("=" * 72)
    dataset = MultimodalBrainDataset(
        n_subjects=24,
        sessions_per_subject=2,
        trials_per_session=4,
        duration_sec=20.0,
        eeg_fs=100.0,
        fnirs_fs=5.0,
        n_eeg_ch=16,
        n_fnirs_ch=20,
        seed=7,
    )
    sample0 = dataset[0]
    m0_ts = sample0["fnirs"][:, 2, :].numpy().T
    qc = run_optical_qc(m0_ts, fs_hz=5.0)
    print(f"Dataset size: {len(dataset)} trials (24 subjects x 2 sessions x 4 trials)")
    print(f"Optical QC pass rate: {qc.pass_rate * 100:.1f}% (median cardiac SNR: {np.median(qc.cardiac_snr_db):.1f} dB)")

    print("\n" + "=" * 72)
    print("3. NEUROFLOW-FM v0.2 QUAD-OBJECTIVE PRETRAINING (WITH TRAIT/STATE ICC)")
    print("=" * 72)
    cfg = NeuroFlowConfig(
        d_model=64,
        d_trait=32,
        d_state=32,
        n_heads=4,
        n_layers=2,
        n_experts=4,
        eeg_patch_len=400,
        fnirs_patch_len=20,
        fnirs_features=5,
        mask_ratio=0.40,
        hrf_lag_patches=1,
    )
    model = NeuroFlowFM(cfg)
    n_params = sum(p.numel() for p in model.parameters())
    print(f"NeuroFlow-FM v0.2 parameters: {n_params:,}")

    # Subject-Balanced Batch Sampler: 8 subjects x 4 multi-session trials per batch
    subj_ids = [s.subject_id for s in dataset.samples]
    sampler = SubjectBalancedBatchSampler(subj_ids, n_subjects_per_batch=8, samples_per_subject=4, seed=42)
    loader = DataLoader(dataset, batch_sampler=sampler)
    optimizer = torch.optim.AdamW(model.parameters(), lr=2.5e-3, weight_decay=1e-2)

    history = []
    n_epochs = 12
    model.train()
    for epoch in range(1, n_epochs + 1):
        tot = rec = xm = tr_l = var = 0.0
        for batch in loader:
            optimizer.zero_grad()
            out = model.forward_pretrain(
                batch["eeg"],
                batch["fnirs"],
                batch["eeg_coords"],
                batch["fnirs_coords"],
                subject_ids=batch["subject_id"],
            )
            out["loss"].backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            tot += float(out["loss"].item())
            rec += float(out["loss_recon"].item())
            xm += float(out["loss_xmodal"].item())
            tr_l += float(out["loss_trait"].item())
            var += float(out["loss_var"].item())
        nb = len(loader)
        row = {
            "epoch": epoch,
            "total": round(tot / nb, 4),
            "recon": round(rec / nb, 4),
            "hrf_xmodal": round(xm / nb, 4),
            "trait_icc_loss": round(tr_l / nb, 4),
            "var": round(var / nb, 4),
        }
        history.append(row)
        print(
            f"Epoch {epoch:2d}/{n_epochs} | total={row['total']:.4f} | recon={row['recon']:.4f} "
            f"| hrf_xmodal={row['hrf_xmodal']:.4f} | trait={row['trait_icc_loss']:.4f}"
        )

    print("\n" + "=" * 72)
    print("4. STRICT SUBJECT-DISJOINT BIOMARKER & TRAIT/STATE ICC EVALUATION")
    print("=" * 72)
    model.eval()
    trait_embs, state_embs, comb_embs = [], [], []
    eeg_attrs, fnirs_attrs = [], []
    all_labels, all_ages, all_subjs, all_sess = [], [], [], []

    eval_loader = DataLoader(dataset, batch_size=32, shuffle=False)
    for batch in eval_loader:
        sub = model.encode_representation(
            batch["eeg"],
            batch["fnirs"],
            batch["eeg_coords"],
            batch["fnirs_coords"],
            return_subspaces=True,
        )
        trait_embs.append(sub["trait"].numpy())
        state_embs.append(sub["state"].numpy())
        comb_embs.append(sub["combined"].numpy())
        eeg_attrs.append(sub["eeg_attribution"].numpy())
        fnirs_attrs.append(sub["fnirs_attribution"].numpy())
        all_labels.append(batch["label"].numpy())
        all_ages.append(batch["brain_age"].numpy())
        all_subjs.append(batch["subject_id"].numpy())
        all_sess.append(batch["session_id"].numpy())

    y_lbl = np.concatenate(all_labels, axis=0)
    y_age = np.concatenate(all_ages, axis=0)
    sids = np.concatenate(all_subjs, axis=0)
    sess = np.concatenate(all_sess, axis=0)

    rep_trait = evaluate_linear_probes(np.concatenate(trait_embs, axis=0), y_lbl, y_age, sids, sess)
    rep_state = evaluate_linear_probes(np.concatenate(state_embs, axis=0), y_lbl, y_age, sids, sess)
    rep_comb = evaluate_linear_probes(np.concatenate(comb_embs, axis=0), y_lbl, y_age, sids, sess)

    print(f"Split: {rep_trait.n_train_subjects} train subjects | {rep_trait.n_test_subjects} unseen test subjects")
    print(f"[Trait Subspace]  ICC(2,1) = {rep_trait.mean_embedding_icc:.3f} | MCI AUC = {rep_trait.mci_roc_auc:.3f} | Age MAE = {rep_trait.brain_age_mae_years:.2f} yrs")
    print(f"[State Subspace]  ICC(2,1) = {rep_state.mean_embedding_icc:.3f} | MCI AUC = {rep_state.mci_roc_auc:.3f} | Age MAE = {rep_state.brain_age_mae_years:.2f} yrs")
    print(f"[Combined]        ICC(2,1) = {rep_comb.mean_embedding_icc:.3f} | MCI AUC = {rep_comb.mci_roc_auc:.3f} | Age MAE = {rep_comb.brain_age_mae_years:.2f} yrs")

    telemetry = {
        "physics": {
            "time_ps": time_ps.tolist(),
            "dtof_10mm": dtof_10.tolist(),
            "dtof_30mm": dtof_30.tolist(),
            "m1_10mm_ps": round(m1_10, 1),
            "m1_30mm_ps": round(m1_30, 1),
            "hbo_uM": round(float(hbo_uM[0]), 2),
            "hbr_uM": round(float(hbr_uM[0]), 2),
            "hrf_t_sec": hrf_t.tolist(),
            "hrf_y": hrf_y.tolist(),
        },
        "model": {
            "version": "NeuroFlow-FM v0.2",
            "n_params": int(n_params),
            "history": history,
        },
        "evaluation": {
            "v01_baseline_icc": 0.030,
            "trait_subspace": {
                "icc_2_1": round(rep_trait.mean_embedding_icc, 3),
                "mci_roc_auc": round(rep_trait.mci_roc_auc, 3),
                "brain_age_mae": round(rep_trait.brain_age_mae_years, 2),
            },
            "state_subspace": {
                "icc_2_1": round(rep_state.mean_embedding_icc, 3),
                "mci_roc_auc": round(rep_state.mci_roc_auc, 3),
                "brain_age_mae": round(rep_state.brain_age_mae_years, 2),
            },
            "combined": {
                "icc_2_1": round(rep_comb.mean_embedding_icc, 3),
                "mci_roc_auc": round(rep_comb.mci_roc_auc, 3),
                "brain_age_mae": round(rep_comb.brain_age_mae_years, 2),
            },
        },
        "cortical_map": {
            "eeg_coords_mm": dataset.eeg_coords_mm.tolist(),
            "fnirs_coords_mm": dataset.fnirs_coords_mm.tolist(),
            "eeg_attribution": np.concatenate(eeg_attrs, axis=0).mean(axis=0).tolist(),
            "fnirs_attribution": np.concatenate(fnirs_attrs, axis=0).mean(axis=0).tolist(),
        },
    }

    out_path = dash_dir / "telemetry.json"
    out_path.write_text(json.dumps(telemetry, indent=2), encoding="utf-8")
    print(f"\nExported Layer 5 telemetry -> {out_path}")


if __name__ == "__main__":
    main()
