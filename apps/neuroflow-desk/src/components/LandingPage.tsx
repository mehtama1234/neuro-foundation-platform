import {
  Button,
  ButtonRow,
  Card,
  OpeningBand,
  StatStrip,
  StatusTag,
  StepChain,
} from '@mehtama1234/signal-desk-ui';
import { TUNED } from '../data/derived';
import { DS6545, REAL_BENCH, TELEMETRY } from '../data/telemetry';
import { IsoCorticalFigure } from './IsoCorticalFigure';

export interface LandingPageProps {
  onEnterWorkbench: (tab?: string) => void;
}

function UnknownMark({ sr }: { sr: string }) {
  return (
    <span className="guide-unk-mk" aria-label={sr}>
      <span className="guide-unk-bar" aria-hidden="true" />
      <span className="guide-unk-word" aria-hidden="true">unknown</span>
    </span>
  );
}

export function LandingPage({ onEnterWorkbench }: LandingPageProps) {
  const ev = TELEMETRY.evaluation;

  return (
    <div className="nf-landing">
      <OpeningBand
        tone="dark"
        kicker="NeuroFlow Platform · Shown working (Edition 52)"
        title={
          <>
            Making the human cortex <em>measurable at foundation-model scale</em>
          </>
        }
        dek="A 5-layer neurotechnology platform uniting picosecond TD-fNIRS photon physics, active dry EEG, 3D MNI montage-invariant transformers, and Subject-Balanced Trait/State longitudinal disentanglement — verified on 2.23 GB of real human Kernel Flow 2 recordings."
        value="0.997"
        condition="Trait Subspace ICC(2,1) longitudinal reliability (up from 0.030 baseline)"
        tag={<StatusTag kind="reading" onDark>Measured · v0.2</StatusTag>}
        scale={{ value: 99.7, max: 100, unit: '%', label: 'Trait Subspace ICC(2,1)' }}
        scaleNote="Every figure shows its source; every unmeasured clinical boundary is marked explicitly as unknown."
      />

      {/* Signature Drawing Set Hero Plate: FIG. 1 Isometric Cutaway + Ruled Answer Sheet */}
      <section className="guide-answer-grid" aria-label="Lead schematic and ruled answer sheet">
        <IsoCorticalFigure />

        <aside className="guide-sheet" aria-label="Ruled Answer Sheet">
          <div className="guide-sheet-eyebrow">Answer sheet · What decides it</div>
          <h2 className="guide-sheet-title">Longitudinal reliability &amp; multimodal gain</h2>

          <div className="guide-spec-row">
            <span>Trait Subspace ICC(2,1)</span>
            <span className="guide-spec-val">{ev.trait_subspace.icc_2_1.toFixed(3)}</span>
          </div>
          <div className="guide-spec-row">
            <span>ds006545 P75 ICC · {TUNED.caveat}</span>
            <span className="guide-spec-val">{TUNED.p75}</span>
          </div>
          <div className="guide-spec-row">
            <span>Real ds005927 3-Class Macro-F1</span>
            <span className="guide-spec-val">{REAL_BENCH.macro_f1}</span>
          </div>
          <div className="guide-spec-row">
            <span>Multimodal vs. Best Unimodal MCI AUC</span>
            <span className="guide-spec-val">1.000 vs 0.925</span>
          </div>
          <div className="guide-spec-row">
            <span>FDA clinical diagnostic accuracy</span>
            <UnknownMark sr="Not measured yet: FDA clinical diagnostic accuracy" />
          </div>
          <div className="guide-spec-row">
            <span>100,000-hour scaling law ceiling</span>
            <UnknownMark sr="Not measured yet: 100,000 hour scaling law ceiling" />
          </div>

          <div className="nf-cta-strip">
            <ButtonRow>
              <Button variant="primary" size="lg" onClick={() => onEnterWorkbench('atlas')}>
                Open 7-Tab Workbench
              </Button>
              <Button variant="secondary" size="lg" onClick={() => onEnterWorkbench('clinical')}>
                Clinical Trial ROI Lab
              </Button>
              <Button variant="secondary" size="lg" href="./deck/">
                10-Slide Deck
              </Button>
              <Button variant="secondary" size="lg" href="./booklet/">
                Whitepaper Booklet
              </Button>
            </ButtonRow>
          </div>
        </aside>
      </section>

      <section className="nf-section">
        <StatStrip
          label="Headline Verified Metrics"
          items={[
            {
              value: ev.trait_subspace.icc_2_1.toFixed(3),
              label: 'Trait Subspace ICC(2,1)',
              tag: <StatusTag kind="reading">Up from 0.030</StatusTag>,
            },
            {
              value: String(TUNED.p75),
              label: `ds006545 P75 ICC · ${TUNED.caveat}`,
              tag: <StatusTag kind="public">{`n = ${TUNED.n} people`}</StatusTag>,
            },
            {
              value: `${REAL_BENCH.accuracy_pct}%`,
              label: 'Real Flow 2 3-Class Decoding',
              tag: <StatusTag kind="public">ds005927 · F1 {REAL_BENCH.macro_f1}</StatusTag>,
            },
            {
              value: '11 / 11',
              label: 'Automated Physics & ML Tests',
              tag: <StatusTag kind="reading">Pytest + Strict TS</StatusTag>,
            },
          ]}
        />
      </section>

      <section className="nf-section">
        <StepChain
          title="End-to-End 5-Layer Signal & Foundation Model Architecture"
          showTitle
          steps={[
            {
              title: '1. Optical Physics & SNIRF QC',
              text: 'Picosecond DTOF diffusion Green’s function (m0/m1/m2 moments, 690/850 nm HbO/HbR inversion) + Welch cardiac-SNR gate.',
              kind: 'sourced',
            },
            {
              title: '2. 3D MNI Canonicalization',
              text: 'Projects heterogeneous Kernel Flow 2 optodes, 10–20 EEG electrodes, and the 67-dataset MNI corpus (arXiv:2610.40277) into shared MNI-152 space.',
              kind: 'sourced',
            },
            {
              title: '3. NeuroFlow-FM v0.2 Backbone',
              text: 'Factorized Criss-Cross Spatial-Temporal Attention (CBraMod) + Vectorized Top-2 Sparse MoE (Brain-OF) + HRF-lagged EEG↔fNIRS InfoNCE.',
              kind: 'reading',
            },
            {
              title: '4. Trait/State & Clinical ROI',
              text: 'Subject-balanced SupCon + orthogonality separates biological traits (ICC 0.997) from transient state (ICC 0.036) and models Phase II/III trial savings.',
              kind: 'reading',
            },
            {
              title: '5. Live Operator & Research Desk',
              text: 'WebGL 3D MNI cortical atlas, live WebSocket /ws/stream playback, .snirf dropzone, and explicit hatched unknown boundaries.',
              kind: 'decides',
            },
          ]}
        />
      </section>

      <section className="nf-section">
        <div className="nf-findings-grid">
          <Card
            number={1}
            kicker="Why TD-fNIRS + EEG"
            title="Depth-resolved hemodynamics anchored to millisecond electrophysiology"
            cta="Open Optical Physics Lab"
            href="#physics"
            onClick={(e) => {
              e.preventDefault();
              onEnterWorkbench('physics');
            }}
          >
            Early photons sample scalp artifacts (m₀); late photons penetrate cortex (m₁, m₂). Aligning EEG(t)
            with HRF-lagged TD-fNIRS(t + 4s) beats both unimodal baselines across every unseen-subject metric.
          </Card>

          <Card
            number={2}
            kicker="Real Human Data Proof"
            title="Benchmarked on 2.23 GB of real Kernel Flow 2 OpenNeuro recordings"
            cta="Inspect ds005927 & ds006545"
            href="#real-data"
            onClick={(e) => {
              e.preventDefault();
              onEnterWorkbench('real-data');
            }}
          >
            Fine-tuning on 1.84 GB of raw `ds006545` Time-Domain Moments raised strictly held-out future cross-visit
            ICC(2,1) from {DS6545.p75_raw_icc_2_1} (raw) → {TUNED.p75} (P75), {TUNED.caveat}: not a population result.
          </Card>

          <Card
            number={3}
            kicker="Unified Signal Desk OS"
            title="Shared design grammar across your frontier science & AI platforms"
            cta="Open Live Operator Console"
            href="#operator"
            onClick={(e) => {
              e.preventDefault();
              onEnterWorkbench('operator');
            }}
          >
            Built natively on `@mehtama1234/signal-desk-ui` with Drawing Set Edition 52 restraint — warm paper
            in light mode, 24px measurement grid in dark instrument mode, and zero decorative color noise.
          </Card>
        </div>
      </section>
    </div>
  );
}
