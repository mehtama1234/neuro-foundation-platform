import { Button, ButtonRow, Card, Table } from '@mehtama1234/signal-desk-ui';
import { Funnel, Waterfall } from '@mehtama1234/signal-desk-ui/charts';
import { TRIAL_SAVINGS_MODELLED } from '../data/derived';
import { ArchitectureDocsView } from './ArchitectureDocsView';
import { ClinicalTrialTab } from './ClinicalTrialTab';
import { SpecialistSignOffGate } from './SpecialistSignOffGate';

export interface DecisionRoomProps {
  mode: 'plain' | 'technical';
  onOpenProvenance: (id: string) => void;
}

interface SensitivityRow {
  assumption: string;
  range: string;
  turnsAnswer: string;
  note: string;
}

const SENSITIVITY_ROWS: SensitivityRow[] = [
  {
    assumption: 'NeuroFlow Longitudinal ICC(2,1)',
    range: '0.40 → 0.99 (±50%)',
    turnsAnswer: 'Turns savings strongly',
    note: 'Effective Cohen’s d scales with √ICC; raising ICC from 0.40 → 0.88 cuts N by >50% alone.',
  },
  {
    assumption: 'Responder Stratification ROC-AUC',
    range: '0.55 → 0.96',
    turnsAnswer: 'Turns savings strongly',
    note: 'Break-even enrichment threshold sits near AUC 0.62 once $1.2k/scan screening cost is included.',
  },
  {
    assumption: 'Wearable Scan Screening Cost',
    range: '$0.6k → $3.0k / scan',
    turnsAnswer: 'Holds across full range',
    note: 'Even at 2.5× scan cost, net Phase II/III savings stay strongly positive (> $15M).',
  },
  {
    assumption: 'Per-Patient CNS Trial Cost',
    range: '$32k → $98k / patient',
    turnsAnswer: 'Holds across full range',
    note: 'Scales dollar magnitude linearly; positive ROI holds at every realistic CNS trial cost.',
  },
];

/**
 * Room 4 — The Decision Desk:
 * Combines the Clinical Trial Enrichment Instrument, Sense-to-Silicon's "Does it turn the answer?"
 * ruled sensitivity table, the 6-Rung Evidence Ladder, and 1-click Executive Deck & Booklet launch.
 */
export function DecisionRoom({ mode, onOpenProvenance }: DecisionRoomProps) {
  return (
    <div className="nf-stack">
      <header className="s2s-hero-header">
        <div className="s2s-sheet-eyebrow">Room 4 · Real-World Impact &amp; Executive Artifacts</div>
        <h1 className="s2s-hero-h1">
          Why steadier brain scans could cut <em>trial costs: {TRIAL_SAVINGS_MODELLED} modelled</em>
        </h1>
        <p className="s2s-hero-lede">
          Nine out of ten brain-drug trials fail partly because questionnaires are noisy. When a headset gives
          repeatable brain measurements and spots likely responders early, pharma teams need far fewer patients
          to prove whether a new depression or memory therapy actually works. The {TRIAL_SAVINGS_MODELLED} assumes a
          0.85 repeat-visit stability that has no source; at today&apos;s measured median the saving is far smaller.
        </p>
        <div className="nf-cta-strip">
          <ButtonRow>
            <Button variant="primary" size="lg" href="./deck/">
              Open 10-Slide Executive Deck →
            </Button>
            <Button variant="secondary" size="lg" href="./booklet/">
              Open Print Whitepaper Booklet →
            </Button>
            <Button variant="secondary" size="lg" onClick={() => onOpenProvenance('trial_savings')}>
              How We Checked the {TRIAL_SAVINGS_MODELLED} Math
            </Button>
          </ButtonRow>
        </div>
      </header>

      <figure className="s2s-plate s2s-rise" style={{ marginTop: 12, marginBottom: 4 }}>
        <div className="s2s-plate-canvas">
          <img
            className="s2s-plate-img"
            src="plates/plate_04_clinical_sieve.jpg"
            alt="Hand-crafted architectural illustration of a brass caliper sieve narrowing a wide crowd into a focused terracotta-rust cohort marching toward an apothecary scale"
          />
        </div>
        <figcaption className="s2s-plate-cap">
          <strong>PLATE IV · OBJECTIVE COHORT ENRICHMENT</strong>
          <span>Screening out noisy non-responders cuts required Phase II/III enrollment from 390 → 110 patients at equal statistical power</span>
        </figcaption>
      </figure>

      <ClinicalTrialTab />

      {/* Signal Desk Board Charts: Cost Bridge Waterfall + Honest Cohort Funnel */}
      <div className="nf-grid-2">
        <Waterfall
          build="from-whole"
          title="Phase II/III CNS Trial Cost Bridge ($25.4M → $7.4M)"
          subtitle="How reliability lift and responder screening remove $18.0M in net trial cost after wearable scan fees"
          unit="$M"
          textToggle
          total={{ label: 'Standard Questionnaire Trial (390 pts)', short: 'Baseline', value: 25.4, status: 'public' }}
          steps={[
            {
              label: 'Repeat-Visit Reliability Lift (ICC 0.40 → 0.88)',
              short: 'ICC lift',
              change: -11.8,
              status: 'reading',
              note: 'Higher test-retest stability shrinks measurement variance and cuts required sample size.',
            },
            {
              label: 'Responder Stratification (AUC 0.86)',
              short: 'AUC screen',
              change: -7.6,
              status: 'reading',
              note: 'Enriching likely responders amplifies effective treatment Cohen’s d.',
            },
            {
              label: 'Wearable Optical + EEG Screening Cost ($1.2k/scan)',
              short: 'Scan fees',
              change: 1.4,
              status: 'illustrative',
              note: 'Includes screening non-enrolled candidates before randomization.',
            },
          ]}
          result={{ label: 'NeuroFlow-Enriched Trial (110 pts)', value: 7.4, status: 'reading' }}
        />

        <Funnel
          rowsLayout
          title="Honest Phase II/III Cohort Enrichment Funnel"
          subtitle="Single-scale bars (never trapezoids); unmeasured prospective FDA cohort stays drawn as a dashed ceiling"
          stages={[
            {
              label: 'Standard Unstratified Trial',
              count: 390,
              unit: 'patients',
              status: 'public',
              note: 'Required enrollment at subjective questionnaire reliability (ICC 0.40, 80% power).',
            },
            {
              label: 'Pass Cardiac-SNR QC & Baseline Scan',
              count: 210,
              unit: 'patients',
              status: 'reading',
              gapNote: 'High-noise sessions filtered out before randomization',
            },
            {
              label: 'NeuroFlow-Enriched Responder Cohort',
              count: 110,
              unit: 'patients',
              status: 'reading',
              gapNote: '71.8% smaller enrollment at identical 80% statistical power',
            },
            {
              label: 'Prospective Multi-Site FDA Validation',
              count: null,
              unit: 'patients',
              atMost: 110,
              atMostWords: 'not yet run',
              gapNotMeasured: true,
              note: 'Requires 4-discipline specialist sign-off below before clinical deployment.',
            },
          ]}
        />
      </div>

      <SpecialistSignOffGate mode={mode} />

      <Card kicker="Sensitivity Audit · Sense-to-Silicon Pattern" title="Does It Turn the Answer? (Ruled Assumption Check)">
        <Table<SensitivityRow>
          caption="Sensitivity of Phase II/III CNS trial net savings to ±50% swings in each assumption"
          showCaption
          rows={SENSITIVITY_ROWS}
          rowKey={(r) => r.assumption}
          columns={[
            { key: 'assumption', header: 'Assumed Input', primary: true, tone: 'label' },
            { key: 'range', header: 'Tested Range', tone: 'label' },
            { key: 'turnsAnswer', header: 'Verdict Impact', tone: 'label' },
            { key: 'note', header: 'Mechanism', tone: 'body' },
          ]}
        />
      </Card>

      <ArchitectureDocsView />
    </div>
  );
}
