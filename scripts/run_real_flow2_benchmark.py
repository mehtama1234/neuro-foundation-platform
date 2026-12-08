"""Self-supervised pretraining & real-human task decoding on OpenNeuro Kernel Flow 2 (`ds005927`).

Tasks: breathhold (0), fingertapping (1), auditory (2).
Uses strict chronological block-disjoint splits (last 25% of each recording held out)
to prevent temporal autocorrelation leakage.
"""

from __future__ import annotations

import json
from pathlib import Path
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score
from sklearn.preprocessing import StandardScaler
import torch
from torch.utils.data import DataLoader

from neuroflow.data.flow2_real_dataset import RealKernelFlow2Dataset, TASK_NAMES
from neuroflow.models.neuroflow_fm import NeuroFlowConfig, NeuroFlowFM


def main() -> None:
    torch.manual_seed(42)
    np.random.seed(42)
    root = Path(__file__).resolve().parents[1]
    snirf_dir = root / "data" / "openneuro" / "ds005927"
    dash_dir = root / "dashboard"
    dash_dir.mkdir(parents=True, exist_ok=True)

    ds = RealKernelFlow2Dataset(snirf_dir, n_channels=32, window_len=60, test_tail_fraction=0.25)
    print("=" * 72)
    print("REAL HUMAN KERNEL FLOW 2 (`ds005927`) DATASET SUMMARY")
    print("=" * 72)
    for st in ds.file_stats:
        print(
            f"  {st['filename']} | task={st['task']:13s} | raw_ch={st['n_channels_raw']} "
            f"-> paired={st['n_channels_paired']} | T={st['n_timepoints']} @ {st['fs_hz']} Hz | windows={st['n_windows']}"
        )
    print(f"Total real windows: {len(ds)}")

    cfg = NeuroFlowConfig(
        d_model=64,
        d_trait=32,
        d_state=32,
        n_heads=4,
        n_layers=2,
        n_experts=4,
        fnirs_patch_len=15,   # 4 patches per 60-step (~16s) window
        fnirs_features=2,     # [HbO, HbR]
        mask_ratio=0.40,
    )
    model = NeuroFlowFM(cfg)
    optimizer = torch.optim.AdamW(model.parameters(), lr=3e-3, weight_decay=1e-2)

    # Pretrain only on chronological training blocks (zero test leakage!)
    train_indices = [i for i, w in enumerate(ds.windows) if not w.is_test]
    test_indices = [i for i, w in enumerate(ds.windows) if w.is_test]
    train_subset = torch.utils.data.Subset(ds, train_indices)
    train_loader = DataLoader(train_subset, batch_size=12, shuffle=True)

    print("\n" + "=" * 72)
    print("SELF-SUPERVISED TD-fNIRS PRETRAINING ON REAL KERNEL FLOW 2")
    print("=" * 72)
    pretrain_hist = []
    model.train()
    for epoch in range(1, 16):
        tot = 0.0
        for batch in train_loader:
            optimizer.zero_grad()
            fnirs = batch["fnirs"]
            coords = batch["coords"]
            tok, raw = model.fnirs_tokenizer(fnirs)
            B, C, P, _ = tok.shape
            mask = torch.rand(B, C, P, device=fnirs.device) < cfg.mask_ratio
            h = model._encode_stream(tok, coords, modality_id=1, mask=mask)
            pred = model.fnirs_recon_head(h)
            loss = model._dual_domain_recon_loss(pred, raw, mask)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            tot += float(loss.item())
        avg_loss = tot / len(train_loader)
        pretrain_hist.append({"epoch": epoch, "recon_loss": round(avg_loss, 4)})
        if epoch in (1, 5, 10, 15):
            print(f"Epoch {epoch:2d}/15 | Masked Time-Freq Recon Loss = {avg_loss:.4f}")

    # Extract frozen representations on all windows
    model.eval()
    all_X, all_y, all_is_test = [], [], []
    with torch.no_grad():
        for batch in DataLoader(ds, batch_size=16, shuffle=False):
            tok, _ = model.fnirs_tokenizer(batch["fnirs"])
            h = model._encode_stream(tok, batch["coords"], modality_id=1, mask=None)
            # Spatio-temporal mean + std pooling
            emb = torch.cat([h.mean(dim=(1, 2)), h.std(dim=(1, 2), unbiased=False)], dim=-1)
            all_X.append(emb.numpy())
            all_y.append(batch["task_id"].numpy())
            all_is_test.append(batch["is_test"].numpy())

    X = np.concatenate(all_X, axis=0)
    y = np.concatenate(all_y, axis=0)
    is_test = np.concatenate(all_is_test, axis=0)

    scaler = StandardScaler()
    X_tr = scaler.fit_transform(X[~is_test])
    X_te = scaler.transform(X[is_test])
    y_tr, y_te = y[~is_test], y[is_test]

    clf = LogisticRegression(C=1.0, max_iter=1000)
    clf.fit(X_tr, y_tr)
    y_pred = clf.predict(X_te)

    acc = float(accuracy_score(y_te, y_pred))
    macro_f1 = float(f1_score(y_te, y_pred, average="macro"))

    print("\n" + "=" * 72)
    print("REAL HUMAN KERNEL FLOW 2 TASK DECODING (HELD-OUT CHRONOLOGICAL BLOCKS)")
    print("=" * 72)
    print(f"Train windows: {len(y_tr)} | Held-out test windows: {len(y_te)}")
    print(f"Tasks        : {', '.join(TASK_NAMES)}")
    print(f"Accuracy     : {acc * 100:.1f}%")
    print(f"Macro-F1     : {macro_f1:.3f}")

    result = {
        "dataset_id": "ds005927",
        "files": ds.file_stats,
        "n_train_windows": int(len(y_tr)),
        "n_test_windows": int(len(y_te)),
        "tasks": list(TASK_NAMES),
        "accuracy_pct": round(acc * 100.0, 1),
        "macro_f1": round(macro_f1, 3),
        "pretrain_history": pretrain_hist,
    }
    out_path = dash_dir / "real_flow2_benchmark.json"
    out_path.write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(f"Saved real Flow 2 benchmark -> {out_path}")


if __name__ == "__main__":
    main()
