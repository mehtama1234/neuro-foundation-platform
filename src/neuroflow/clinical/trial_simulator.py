"""CNS Clinical Trial Power & Biomarker Enrichment Economics Engine.

Quantifies how wearable TD-fNIRS + EEG foundation model biomarkers (longitudinal ICC(2,1)
and responder-stratification ROC-AUC) reduce required Phase II/III CNS trial sample size
and dollar cost per trial (e.g., MDD / TMS / ketamine / MCI trials).

First-principles biostatistics:
1. Measurement reliability attenuation: observed effect size d_obs = d_true * sqrt(ICC).
   Higher longitudinal ICC directly reduces endpoint variance and required N ~ 1 / ICC.
2. Responder enrichment via ROC-AUC: screening out likely non-responders increases the
   enrolled responder prevalence p_enriched, boosting treatment effect separation.
"""

from __future__ import annotations

from dataclasses import dataclass
import math
from scipy.stats import norm


@dataclass
class TrialEconomicsResult:
    unstratified_n_total: int
    enriched_n_total: int
    patients_saved: int
    sample_size_reduction_pct: float
    unstratified_cost_musd: float
    enriched_cost_musd: float
    net_savings_musd: float
    effective_effect_size_unstratified: float
    effective_effect_size_enriched: float


def _required_n_per_arm(effect_size: float, alpha: float = 0.05, power: float = 0.80) -> int:
    """Two-sided two-sample t/z sample size per arm: n = 2 * ((z_a + z_b) / d)^2."""
    d = max(abs(effect_size), 0.05)
    z_alpha = float(norm.ppf(1.0 - alpha / 2.0))
    z_beta = float(norm.ppf(power))
    return int(math.ceil(2.0 * ((z_alpha + z_beta) / d) ** 2))


def simulate_cns_trial_enrichment(
    true_effect_size_d: float = 0.45,
    baseline_icc: float = 0.40,
    biomarker_icc: float = 0.85,
    biomarker_auc: float = 0.86,
    base_responder_rate: float = 0.35,
    cost_per_patient_kusd: float = 65.0,
    scan_cost_kusd: float = 1.2,
    alpha: float = 0.05,
    power: float = 0.80,
) -> TrialEconomicsResult:
    """Compare unstratified subjective-endpoint CNS trial vs. NeuroFlow biomarker-enriched trial."""
    # 1. Unstratified baseline (subjective questionnaire reliability ~ baseline_icc)
    d_unstrat = true_effect_size_d * math.sqrt(max(baseline_icc, 0.05))
    n_unstrat_total = 2 * _required_n_per_arm(d_unstrat, alpha=alpha, power=power)

    # 2. Biomarker-enriched arm:
    #    - Higher endpoint reliability via longitudinal ICC(2,1)
    #    - Enrichment gain from responder stratification (AUC in [0.5, 1.0])
    #      At AUC = 0.50 -> enrichment multiplier = 1.0x; at AUC = 0.90 -> ~1.48x effect boost
    enrichment_boost = 1.0 + 1.2 * max(0.0, biomarker_auc - 0.5) * (1.0 - base_responder_rate)
    d_enriched = true_effect_size_d * math.sqrt(max(biomarker_icc, 0.05)) * enrichment_boost
    n_enriched_total = 2 * _required_n_per_arm(d_enriched, alpha=alpha, power=power)

    patients_saved = max(0, n_unstrat_total - n_enriched_total)
    reduction_pct = (patients_saved / max(1, n_unstrat_total)) * 100.0

    # Screen ~1.8x enrolled patients with brief wearable TD-fNIRS+EEG scan
    unstrat_cost_m = (n_unstrat_total * cost_per_patient_kusd) / 1000.0
    screening_cost_m = (n_enriched_total * 1.8 * scan_cost_kusd) / 1000.0
    enriched_cost_m = (n_enriched_total * cost_per_patient_kusd) / 1000.0 + screening_cost_m
    net_savings_m = unstrat_cost_m - enriched_cost_m

    return TrialEconomicsResult(
        unstratified_n_total=n_unstrat_total,
        enriched_n_total=n_enriched_total,
        patients_saved=patients_saved,
        sample_size_reduction_pct=round(reduction_pct, 1),
        unstratified_cost_musd=round(unstrat_cost_m, 2),
        enriched_cost_musd=round(enriched_cost_m, 2),
        net_savings_musd=round(net_savings_m, 2),
        effective_effect_size_unstratified=round(d_unstrat, 3),
        effective_effect_size_enriched=round(d_enriched, 3),
    )
