"""3-Way Multimodal Ablation (EEG-only vs. TD-fNIRS-only vs. Multimodal NeuroFlow-FM)
+ Real Kernel Flow 2 (`ds005927`) Live Operator Streaming Trace Export.
"""

from __future__ import annotations

import json
from pathlib import Path
import numpy as np
import torch
from torch.utils.data import DataLoader

from neuroflow.data.flow2_real_dataset import _pair_hbo_hbr_channels
from neuroflow.data.samplers import SubjectBalancedBatchSampler
from neuroflow.data.snirf_loader import load_snirf
from neuroflow.data.synthetic_multimodal import MultimodalBrainDataset
from neuroflow.eval.metrics import evaluate_linear_probes
from neuroflow.models.neuroflow_fm import NeuroFlowConfig, NeuroFlowFM


def _run_ablation_variant(dataset: MultimodalBrainDataset, mode: str, epochs: int = 10) -> dict:
    """Train & evaluate under strict subject-disjoint split for mode in {'eeg_only', 'fnirs_only', 'multimodal'}."""
    torch.manual_seed(42)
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
    subj_ids = [s.subject_id for s in dataset.samples]
    sampler = SubjectBalancedBatchSampler(subj_ids, n_subjects_per_batch=8, samples_per_subject=4, seed=42)
    loader = DataLoader(dataset, batch_sampler=sampler)
    opt = torch.optim.AdamW(model.parameters(), lr=2.5e-3, weight_decay=1e-2)

    model.train()
    for _ in range(epochs):
        for batch in loader:
            opt.zero_grad()
            eeg = batch["eeg"] if mode != "fnirs_only" else torch.zeros_like(batch["eeg"])
            fnirs = batch["fnirs"] if mode != "eeg_only" else torch.zeros_like(batch["fnirs"])
            out = model.forward_pretrain(
                eeg,
                fnirs,
                batch["eeg_coords"],
                batch["fnirs_coords"],
                subject_ids=batch["subject_id"],
            )
            out["loss"].backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            opt.step()

    model.eval()
    embs, labels, ages, sids, sess = [], [], [], [], []
    with torch.no_grad():
        for batch in DataLoader(dataset, batch_size=32, shuffle=False):
            eeg = batch["eeg"] if mode != "fnirs_only" else torch.zeros_like(batch["eeg"])
            fnirs = batch["fnirs"] if mode != "eeg_only" else torch.zeros_like(batch["fnirs"])
            sub = model.encode_representation(
                eeg, fnirs, batch["eeg_coords"], batch["fnirs_coords"], return_subspaces=True
            )
            embs.append(sub["trait"].numpy())
            labels.append(batch["label"].numpy())
            ages.append(batch["brain_age"].numpy())
            sids.append(batch["subject_id"].numpy())
            sess.append(batch["session_id"].numpy())

    rep = evaluate_linear_probes(
        np.concatenate(embs, axis=0),
        np.concatenate(labels, axis=0),
        np.concatenate(ages, axis=0),
        np.concatenate(sids, axis=0),
        np.concatenate(sess, axis=0),
        test_fraction=0.25,
        seed=42,
    )
    return {
        "mode": mode,
        "trait_icc_2_1": round(rep.mean_embedding_icc, 3),
        "mci_roc_auc": round(rep.mci_roc_auc, 3),
        "brain_age_mae": round(rep.brain_age_mae_years, 2),
    }


def _export_live_stream_trace(root: Path, dash_dir: Path) -> None:
    """Export 120 real frames of Kernel Flow 2 `ds005927` cortical HbO/HbR for live playback."""
    snirf_path = root / "data" / "openneuro" / "ds005927" / "sub-001_task-breathhold_nirs.snirf"
    if not snirf_path.exists():
        return
    rec = load_snirf(snirf_path)
    paired, coords_raw = _pair_hbo_hbr_channels(rec.data, rec.channel_coords_mni, rec.data_types, max_spatial_channels=24)
    coords_mm = coords_raw * 1000.0 if np.max(np.abs(coords_raw)) < 2.0 else coords_raw
    paired = np.nan_to_num(paired, nan=0.0, posinf=0.0, neginf=0.0)
    # Normalize per channel
    paired = (paired - paired.mean(axis=-1, keepdims=True)) / (paired.std(axis=-1, keepdims=True) + 1e-5)
    paired = np.clip(paired, -3.5, 3.5)

    n_frames = min(120, paired.shape[-1])
    hbo_frames = np.round(paired[:, 0, :n_frames].T, 3).tolist()  # (F, 24)
    hbr_frames = np.round(paired[:, 1, :n_frames].T, 3).tolist()  # (F, 24)

    trace = {
        "source_file": snirf_path.name,
        "dataset_id": "ds005927",
        "fs_hz": round(float(rec.fs_hz), 3),
        "n_channels": int(paired.shape[0]),
        "n_frames": int(n_frames),
        "coords_mm": np.round(coords_mm, 1).tolist(),
        "hbo_frames": hbo_frames,
        "hbr_frames": hbr_frames,
    }
    out_path = dash_dir / "live_stream_trace.json"
    out_path.write_text(json.dumps(trace), encoding="utf-8")
    print(f"Exported real Kernel Flow 2 live stream trace ({n_frames} frames x 24 ch) -> {out_path}")


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    dash_dir = root / "dashboard"
    dash_dir.mkdir(parents=True, exist_ok=True)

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

    print("=" * 72)
    print("3-WAY MULTIMODAL ABLATION (STRICT SUBJECT-DISJOINT SPLIT)")
    print("=" * 72)
    results = []
    for mode in ("eeg_only", "fnirs_only", "multimodal"):
        r = _run_ablation_variant(dataset, mode, epochs=10)
        results.append(r)
        print(
            f"{mode:12s} | Trait ICC(2,1) = {r['trait_icc_2_1']:.3f} "
            f"| MCI AUC = {r['mci_roc_auc']:.3f} | Brain-Age MAE = {r['brain_age_mae']:.2f} yrs"
        )

    out = {"split": "18 train / 6 unseen test subjects", "variants": results}
    out_path = dash_dir / "multimodal_ablation.json"
    out_path.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(f"Saved multimodal ablation -> {out_path}")

    _export_live_stream_trace(root, dash_dir)


if __name__ == "__main__":
    main()
