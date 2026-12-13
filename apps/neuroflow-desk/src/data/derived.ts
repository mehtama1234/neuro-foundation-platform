// Values the original rooms used to hard-code, read from the same data files and registry
// that scripts/build_provenance_registry.py and GET /api/provenance use.
import finetunedRaw from '../../../../dashboard/ds006545_finetuned.json';
import { PROVENANCE_REGISTRY } from './provenance';
import { DS6545, SCALING_LAWS } from './telemetry';

/** ds006545 scores after tuning on the same people and scoring their held-out windows. Not a population result. */
export const TUNED = {
  p75: finetunedRaw.finetuned_p75_icc,
  median: finetunedRaw.finetuned_median_icc,
  n: DS6545.n_subjects,
  caveat: `tuned on the same ${DS6545.n_subjects} people`,
} as const;

const trial = PROVENANCE_REGISTRY.entries.find((e) => e.id === 'trial_savings');

/** Modelled saving from trial_simulator.py at its assumed 0.85 stability, e.g. "$17.7M". */
export const TRIAL_SAVINGS_MODELLED = trial?.value.split(' ')[0] ?? '—';

/** ds005927 macro-F1 at the full-data point of the scaling-law run (scaling_laws.json). */
export const SCALING_FULL_F1 = SCALING_LAWS.empirical_points[SCALING_LAWS.empirical_points.length - 1]?.macro_f1 ?? null;
