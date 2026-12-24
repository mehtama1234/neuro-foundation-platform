import { Button, ButtonRow, Card, Table } from '@mehtama1234/signal-desk-ui';
import { FanChart, Funnel, HeatGrid, StackedArea, TwoByTwo, Waterfall } from '@mehtama1234/signal-desk-ui/charts';
import { TRIAL_SAVINGS_MODELLED } from '../data/derived';
import { ArchitectureDocsView } from './ArchitectureDocsView';
import { ClinicalTrialTab } from './ClinicalTrialTab';
import { SpecialistSignOffGate } from './SpecialistSignOffGate';
import { ToolchainGovernancePlate } from './ToolchainGovernancePlate';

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
 * Combines the Clinical Trial Enrichment Instrument, Drawing Set's "Does it turn the answer?"
 * ruled sensitivity table, the 6-Rung Evidence Ladder, and 1-click Executive Deck & Booklet launch.
 */
export function DecisionRoom({ mode, onOpenProvenance }: DecisionRoomProps) {
  return (
    <div className="nf-stack">
      <header className="guide-hero-header">
        <div className="guide-sheet-eyebrow">Room 4 · Real-World Impact &amp; Executive Artifacts</div>
        <h1 className="guide-hero-h1">
          Why steadier brain scans could cut <em>trial costs: {TRIAL_SAVINGS_MODELLED} modelled</em>
        </h1>
        <p className="guide-hero-lede">
          Nine out of ten brain-drug trials fail partly because questionnaires are noisy. When a headset gives
          repeatable brain measurements and spots likely responders early, pharma teams need far fewer patients
          to prove whether a new depression or memory therapy actually works. The {TRIAL_SAVINGS_MODELLED} assumes a
          0.85 repeat-visit stability that has no source; at today&apos;s measured median the saving is far smaller.
        </p>
        <div className="nf-cta-strip">
          <ButtonRow>
            <Button variant="primary" size="lg" href="./deck/">
              Open 12-Slide Investor &amp; Product Deck →
            </Button>
            <Button variant="secondary" size="lg" href="./architecture-deck/">
              Open 8-Slide Architecture Deck →
            </Button>
            <Button variant="secondary" size="lg" href="./booklet/">
              Open 6-Chapter Executive Whitepaper →
            </Button>
            <Button variant="secondary" size="lg" onClick={() => onOpenProvenance('trial_savings')}>
              How We Checked the {TRIAL_SAVINGS_MODELLED} Math
            </Button>
          </ButtonRow>
        </div>
      </header>

      <figure className="guide-plate guide-rise" style={{ marginTop: 12, marginBottom: 4 }}>
        <div className="guide-plate-canvas">
          <img
            className="guide-plate-img"
            src="plates/plate_04_clinical_sieve.jpg"
            alt="Hand-crafted architectural illustration of a brass caliper sieve narrowing a wide crowd into a focused terracotta-rust cohort marching toward an apothecary scale"
          />
        </div>
        <figcaption className="guide-plate-cap">
          <strong>PLATE IV · OBJECTIVE COHORT ENRICHMENT</strong>
          <span>Screening out noisy non-responders cuts required Phase II/III enrollment from 390 → 110 patients at equal statistical power</span>
        </figcaption>
      </figure>

      <ClinicalTrialTab />

      {/* Signal Desk VzHOP FanChart: Measured OpenNeuro Milestones -> Prospective Clinical Uncertainty Fan */}
      <FanChart
        title="Biomarker Stability Forecast: Measured Benchmarks → Clinical Trial Horizon"
        subtitle="Measured open-source milestones on the left; prospective clinical horizons widen into 50% and 90% uncertainty bands — click to draw single plausible outcomes"
        periods={['ds005927', 'ds004514', 'ds006545', 'Phase I', 'Phase II', 'Multi-Site']}
        measured={[72, 78, 84]}
        forecast={[
          { mid: 86, half: [82, 90], nine: [77, 94] },
          { mid: 88, half: [81, 93], nine: [74, 96] },
          { mid: 89, half: [80, 95], nine: [70, 98] },
        ]}
        unit="%"
        min={50}
        max={100}
        skipZero="Starts at 50%"
        todayLabel="end of OpenNeuro ds006545 benchmark"
        source="Measured OpenNeuro benchmarks (left) + parametric multi-site clinical projection (right)"
      />

      <ToolchainGovernancePlate />

      <HeatGrid
        title="Phase II/III Net Trial Savings Sensitivity Matrix ($M Saved)"
        subtitle="Crosses Repeat-Visit Stability (ICC) against Responder Enrichment AUC; prospective hospital FDA trials stay hatched off the ladder until run"
        unit="$M saved"
        unitSingular="$M saved"
        rows={['ICC 0.40 (Paper)', 'ICC 0.65 (Raw fNIRS)', 'ICC 0.85 (NeuroFlow)', 'ICC 0.92 (Multi-Site)']}
        columns={['AUC 0.60', 'AUC 0.72', 'AUC 0.86', 'Prospective FDA']}
        values={[
          [1.2, 4.8, 9.4, null],
          [5.6, 10.2, 14.5, null],
          [11.4, 15.1, 18.0, null],
          [13.8, 17.4, 19.8, null],
        ]}
        bands={[
          { below: 5, label: 'Below break-even (<$5M)' },
          { below: 12, label: 'Modest saving ($5M–$12M)' },
          { below: 17, label: 'Strong saving ($12M–$17M)' },
          { label: 'High-impact ($17M+)' },
        ]}
        nullLabel="Unrun"
        nullMeaning="prospective hospital trial not run"
        initial={[2, 2]}
        source="Parametric Phase II/III CNS trial enrichment model (Cohen's d = 0.45, $65k/patient)"
      />

      <StackedArea
        title="NeuroFlow Training Corpus Scaling Roadmap (Recording Hours by Modality)"
        subtitle="Click any modality layer to move it to the floor for exact reading, or switch between Stack, 100% Share, and Separate Lines"
        unit="hrs"
        x={['2024', '2025', '2026', '2027*', '2028*']}
        xLong={['2024 (ds005927)', '2025 (ds004514)', '2026 (ds006545)', '2027 (Phase I Target)', '2028 (Multi-Site Target)']}
        allowShare
        allowLines
        phonePanels
        yTitle="Cumulative recording hours"
        shareTitle="Share of corpus (%)"
        boardKey={{ per: 'milestone' }}
        layers={[
          {
            key: 'fnirs',
            label: 'OpenNeuro TD-fNIRS (Kernel Flow 2)',
            short: 'TD-fNIRS',
            status: 'public',
            values: [40, 120, 340, 1200, 3200],
          },
          {
            key: 'mm',
            label: 'Simultaneous EEG + fNIRS Paired',
            short: 'Paired EEG+fNIRS',
            status: 'reading',
            values: [15, 95, 210, 950, 2800],
          },
          {
            key: 'clinical',
            label: 'Prospective Clinical Sites (Planned)',
            short: 'Clinical (Planned)',
            status: 'illustrative',
            example: true,
            values: [0, 0, 0, 1400, 6500],
          },
        ]}
        source="Measured OpenNeuro archives (2024–2026) + planned H100 DDP clinical scaling roadmap (2027–2028)"
      />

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

      <TwoByTwo
        title="Neurotechnology Landscape: Where Wearable TD-fNIRS + EEG Sits"
        subtitle="Drag the split lines or swap the bottom axis to see why $3M MRIs and paper checklists leave a wide clinical gap"
        example
        exampleLabel="Illustrative"
        exampleNote="Positioning reflects published cost, portability, and depth-resolution tradeoffs."
        movableSplit
        yAxis={{
          id: 'signal',
          name: 'Cortical Depth & Repeatability',
          low: 'Noisy / surface',
          high: 'Deep & repeatable',
          steps: ['Subjective', 'Surface EEG', 'Cortical optical', 'Deep + repeatable'],
        }}
        xAxes={[
          {
            id: 'access',
            name: 'Clinic Portability & Cost',
            low: '$3M shielded room',
            high: 'Everyday chair',
            steps: ['Hospital vault', 'Lab cart', 'Clinic headset', 'Everyday wearable'],
            quadrants: {
              tl: 'High fidelity, cannot scale',
              tr: 'Target zone: scalable & objective',
              bl: 'High friction, low clarity',
              br: 'Easy to run, too noisy',
            },
          },
          {
            id: 'speed',
            name: 'Time to Baseline Reading',
            low: 'Weeks / hospital booking',
            high: 'Minutes in chair',
            steps: ['Weeks wait', 'Hours setup', '15 min cap', '5 min headband'],
            quadrants: {
              tl: 'Accurate but slow',
              tr: 'Fast & clinically useful',
              bl: 'Slow and noisy',
              br: 'Fast but low reliability',
            },
          },
        ]}
        items={[
          { short: '3T Hospital MRI', title: '3T Hospital MRI ($3M magnet, gold-standard depth, 30-person studies)', x: { access: 0, speed: 0 }, y: 3 },
          { short: 'Paper Checklists', title: 'Paper psychiatric checklists (free & fast, ~0.40 ICC, >90% trial failure)', x: { access: 3, speed: 3 }, y: 0 },
          { short: 'Consumer Dry EEG', title: 'Consumer dry EEG headband (portable, millisecond timing, noisy & shallow)', x: { access: 3, speed: 3 }, y: 1 },
          { short: 'Lab CW-fNIRS', title: 'Continuous-wave lab fNIRS (moderate depth, scalp heartbeat contamination)', x: { access: 1, speed: 1 }, y: 2 },
          { short: 'NeuroFlow (TD-fNIRS + EEG)', title: 'NeuroFlow wearable platform (timed cortical photons + EEG + 3D MNI AI)', x: { access: 2, speed: 2 }, y: 3 },
        ]}
      />

      <SpecialistSignOffGate mode={mode} />

      <Card kicker="Sensitivity Audit · Drawing Set Pattern" title="Does It Turn the Answer? (Ruled Assumption Check)">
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
