"""Subject-Balanced Batch Sampler for Longitudinal Trait-ICC Contrastive Pretraining.

Guarantees every batch contains `n_subjects_per_batch` distinct subjects with
`samples_per_subject` multi-session trials each, eliminating sparse-positive batches
in Supervised Contrastive (`loss_trait`) optimization.
"""

from __future__ import annotations

from collections import defaultdict
from typing import Iterator
import numpy as np
from torch.utils.data import Sampler


class SubjectBalancedBatchSampler(Sampler[list[int]]):
    """Yields batches of size `n_subjects_per_batch * samples_per_subject`."""

    def __init__(
        self,
        subject_ids: list[int] | np.ndarray,
        n_subjects_per_batch: int = 8,
        samples_per_subject: int = 4,
        seed: int = 42,
    ) -> None:
        super().__init__()
        self.by_subject: dict[int, list[int]] = defaultdict(list)
        for idx, sid in enumerate(subject_ids):
            self.by_subject[int(sid)].append(idx)

        self.subjects = sorted(self.by_subject.keys())
        self.n_subjects_per_batch = min(n_subjects_per_batch, len(self.subjects))
        self.samples_per_subject = samples_per_subject
        self.rng = np.random.default_rng(seed)
        self.n_batches = max(1, len(subject_ids) // (self.n_subjects_per_batch * self.samples_per_subject))

    def __len__(self) -> int:
        return self.n_batches

    def __iter__(self) -> Iterator[list[int]]:
        for _ in range(self.n_batches):
            chosen_subjs = self.rng.choice(
                self.subjects, size=self.n_subjects_per_batch, replace=False
            )
            batch: list[int] = []
            for s in chosen_subjs:
                pool = self.by_subject[int(s)]
                replace = len(pool) < self.samples_per_subject
                picked = self.rng.choice(pool, size=self.samples_per_subject, replace=replace)
                batch.extend(int(i) for i in picked)
            yield batch
