"""Strict Subject-Disjoint Biomarker Evaluation & Longitudinal Reliability (ICC).

Designed to prevent the #1 failure mode in neuroimaging ML: subject-identity leakage
across train/test splits, and to measure clinical-grade test-retest stability via ICC(2,1).
"""

from __future__ import annotations

from dataclasses import dataclass
import numpy as np
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.metrics import mean_absolute_error, roc_auc_score
from sklearn.preprocessing import StandardScaler


@dataclass
class BiomarkerReport:
    mci_roc_auc: float
    brain_age_mae_years: float
    mean_embedding_icc: float
    n_train_subjects: int
    n_test_subjects: int


def subject_disjoint_split(
    subject_ids: np.ndarray,
    test_fraction: float = 0.25,
    seed: int = 42,
) -> tuple[np.ndarray, np.ndarray]:
    """Return boolean masks (train_mask, test_mask) with strictly zero overlapping subjects."""
    sids = np.asarray(subject_ids)
    unique_subjects = np.unique(sids)
    rng = np.random.default_rng(seed)
    perm = rng.permutation(unique_subjects)

    n_test = max(2, int(round(len(unique_subjects) * test_fraction)))
    test_subjects = set(perm[:n_test].tolist())

    test_mask = np.array([s in test_subjects for s in sids], dtype=bool)
    train_mask = ~test_mask
    return train_mask, test_mask


def compute_icc_2_1(measurements: np.ndarray) -> float:
    """Compute Shrout & Fleiss ICC(2,1): two-way random effects, absolute agreement, single rater.

    Args:
        measurements: 2D array of shape (n_subjects, k_sessions).

    Returns:
        Scalar ICC(2,1) in [-1, 1] (>0.75 = good-to-excellent clinical reliability).
    """
    Y = np.asarray(measurements, dtype=np.float64)
    if Y.ndim != 2:
        raise ValueError(f"Expected 2D array (n_subjects, k_sessions), got {Y.shape}")
    n, k = Y.shape
    if n < 2 or k < 2:
        return 0.0

    grand_mean = np.mean(Y)
    row_means = np.mean(Y, axis=1, keepdims=True)
    col_means = np.mean(Y, axis=0, keepdims=True)

    ss_rows = k * np.sum((row_means - grand_mean) ** 2)
    ss_cols = n * np.sum((col_means - grand_mean) ** 2)
    ss_err = np.sum((Y - row_means - col_means + grand_mean) ** 2)

    ms_r = ss_rows / (n - 1)
    ms_c = ss_cols / (k - 1)
    ms_e = ss_err / ((n - 1) * (k - 1))

    denom = ms_r + (k - 1) * ms_e + (k / n) * (ms_c - ms_e)
    if abs(denom) < 1e-12:
        return 0.0
    return float((ms_r - ms_e) / denom)


def evaluate_linear_probes(
    embeddings: np.ndarray,
    labels: np.ndarray,
    ages: np.ndarray,
    subject_ids: np.ndarray,
    session_ids: np.ndarray,
    test_fraction: float = 0.25,
    seed: int = 42,
) -> BiomarkerReport:
    """Evaluate frozen NeuroFlow-FM embeddings on MCI classification, Brain Age, and ICC."""
    X = np.asarray(embeddings, dtype=np.float64)
    y_cls = np.asarray(labels, dtype=np.int64)
    y_age = np.asarray(ages, dtype=np.float64)
    sids = np.asarray(subject_ids)
    sess = np.asarray(session_ids)

    train_mask, test_mask = subject_disjoint_split(sids, test_fraction=test_fraction, seed=seed)

    scaler = StandardScaler()
    X_train = scaler.fit_transform(X[train_mask])
    X_test = scaler.transform(X[test_mask])

    # 1. MCI Classification probe
    if len(np.unique(y_cls[test_mask])) > 1 and len(np.unique(y_cls[train_mask])) > 1:
        clf = LogisticRegression(C=0.5, max_iter=500)
        clf.fit(X_train, y_cls[train_mask])
        probs = clf.predict_proba(X_test)[:, 1]
        auc = float(roc_auc_score(y_cls[test_mask], probs))
    else:
        auc = float("nan")

    # 2. Brain Age Regression probe
    reg = Ridge(alpha=10.0)
    reg.fit(X_train, y_age[train_mask])
    age_pred = reg.predict(X_test)
    mae = float(mean_absolute_error(y_age[test_mask], age_pred))

    # 3. Longitudinal test-retest ICC(2,1) across sessions per subject
    unique_subjs = np.unique(sids)
    unique_sess = np.unique(sess)
    if len(unique_sess) >= 2:
        # Average embedding per (subject, session) -> (n_subjects, k_sessions, D)
        mat = np.zeros((len(unique_subjs), len(unique_sess), X.shape[1]), dtype=np.float64)
        for i, s in enumerate(unique_subjs):
            for j, se in enumerate(unique_sess):
                m = (sids == s) & (sess == se)
                if np.any(m):
                    mat[i, j] = X[m].mean(axis=0)
        # Compute ICC on top-16 highest-variance latent dimensions
        top_dims = np.argsort(X.var(axis=0))[-min(16, X.shape[1]) :]
        iccs = [compute_icc_2_1(mat[:, :, d]) for d in top_dims]
        mean_icc = float(np.mean(iccs))
    else:
        mean_icc = float("nan")

    return BiomarkerReport(
        mci_roc_auc=auc,
        brain_age_mae_years=mae,
        mean_embedding_icc=mean_icc,
        n_train_subjects=int(len(np.unique(sids[train_mask]))),
        n_test_subjects=int(len(np.unique(sids[test_mask]))),
    )
