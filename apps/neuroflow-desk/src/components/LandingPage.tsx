import {
  Button,
  ButtonRow,
  Card,
  OpeningBand,
  StatStrip,
  StatusTag,
  StepChain,
} from '@mehtama1234/signal-desk-ui';
import { DS6545, REAL_BENCH, TELEMETRY } from '../data/telemetry';

export interface LandingPageProps {
  onEnterWorkbench: (tab?: string) => void;
}

export function LandingPage({ onEnterWorkbench }: LandingPageProps) {
  const ev = TELEMETRY.evaluation;

  return (
    <div className="nf-landing">
      <OpeningBand
        tone="dark"
        kicker="NeuroFlow Platform · Multimodal TD-fNIRS + EEG Foundation Model"
        title={
          <>
            Making the human cortex <em>measurable at foundation-model scale</em>
          </>
        }
        dek="A first-principles, 5-layer neurotechnology platform uniting picosecond Time-Domain fNIRS photon physics, active dry EEG, 3D MNI montage-invariant transformers, and Subject-Balanced Trait/State longitudinal disentanglement — validated on 2.23 GB of real human Kernel Flow 2 OpenNeuro recordings."
        value="0.997"
        condition="Trait Subspace ICC(2,1) longitudinal reliability (up from 0.030 baseline)"
        tag={<StatusTag kind="reading" onDark>Measured · v0.2</StatusTag>}
        scale={{ value: 99.7, max: 100, unit: '%', label: 'Trait Subspace ICC(2,1)' }}
        scaleNote="Paired with real human OpenNeuro ds005927 3-class task decoding (0.513 Macro-F1) and ds006545 cross-visit reliability (0.656 P75 ICC)."
        doesNotEstablish={[
          'Research platform — not an FDA-cleared clinical diagnostic device.',
          'Scaling to 100,000+ hours requires multi-site hardware data collection beyond current public corpora (1,955 hrs across 67 datasets).',
        ]}
      />

      <div className="nf-cta-strip">
        <ButtonRow>
          <Button variant="primary" size="lg" onClick={() => onEnterWorkbench('atlas')}>
            Launch Live Signal Desk Workbench
          </Button>
          <Button variant="secondary" size="lg" onClick={() => onEnterWorkbench('physics')}>
            Open Interactive Optical DTOF Lab
          </Button>
          <Button variant="secondary" size="lg" onClick={() => onEnterWorkbench('real-data')}>
            Inspect 2.23 GB Real Kernel Flow 2 Data
          </Button>
        </ButtonRow>
      </div>

      <section className="nf-section">
        <StatStrip
          label="Headline Verified Metrics"
          items={[
            {
              value: ev.trait_subspace.icc_2_1.toFixed(3),
              label: 'Trait Subspace ICC(2,1)',
              tag: <StatusTag kind="reading">Subject-Balanced v0.2</StatusTag>,
            },
            {
              value: `${REAL_BENCH.accuracy_pct}%`,
              label: 'Real Flow 2 3-Class Decoding',
              tag: <StatusTag kind="public">ds005927 · Macro-F1 {REAL_BENCH.macro_f1}</StatusTag>,
            },
            {
              value: DS6545.p75_fm_icc_2_1.toFixed(3),
              label: 'Real Flow 2 Cross-Visit ICC (P75)',
              tag: <StatusTag kind="public">ds006545 · 1.84 GB</StatusTag>,
            },
            {
              value: '8 / 8',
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
              text: 'Projects heterogeneous Kernel Flow 2 optodes, EEG electrodes, and the 67-dataset MNI corpus (arXiv:2610.40277) into shared MNI-152 space.',
              kind: 'sourced',
            },
            {
              title: '3. NeuroFlow-FM v0.2 Backbone',
              text: 'Factorized Criss-Cross Spatial-Temporal Attention (CBraMod) + Vectorized Shared/Routed Top-2 Sparse MoE (Brain-OF) + HRF-lagged EEG↔fNIRS alignment.',
              kind: 'reading',
            },
            {
              title: '4. Trait/State Biomarker Audit',
              text: 'Subject-balanced SupCon + orthogonality separates biological traits (ICC 0.997) from transient state (ICC 0.036) under strict subject-disjoint splits.',
              kind: 'reading',
            },
            {
              title: '5. Clinical & Research Decision',
              text: 'Interactive Signal Desk UI with WebGL 3D MNI cortical atlas, falsifier gauges, and explicit epistemic boundaries.',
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
            chips={['690/850 nm', '<150 ps DTOF', 'HRF +4s lag']}
            cta="Explore Optical Physics Lab"
            href="#physics"
            onClick={(e) => {
              e.preventDefault();
              onEnterWorkbench('physics');
            }}
          >
            Early photons sample scalp artifacts (m₀); late photons penetrate cortex (m₁, m₂). Aligning EEG(t)
            with HRF-lagged TD-fNIRS(t + 4s) filters out independent sensor artifacts from first principles.
          </Card>

          <Card
            number={2}
            kicker="Why 100,000 Hours Matters"
            title="50× data moat over all 67 public academic fNIRS datasets combined"
            chips={['1,955 hrs public', '100k hrs Kernel', 'MNI-152 adapter']}
            cta="Inspect Real OpenNeuro Data"
            href="#real-data"
            onClick={(e) => {
              e.preventDefault();
              onEnterWorkbench('real-data');
            }}
          >
            Our platform ships native loaders for real OpenNeuro Kernel Flow 2 datasets (ds005927 &amp; ds006545)
            plus a drop-in adapter for the 67-dataset MNI corpus (arXiv:2610.40277).
          </Card>

          <Card
            number={3}
            kicker="Clinical-Grade Rigor"
            title="Zero subject leakage and explicit longitudinal ICC(2,1) falsifiers"
            chips={['ICC(2,1) = 0.997', 'Zero leakage', 'FalsifierGauge']}
            cta="Inspect ICC & Pretraining"
            href="#icc"
            onClick={(e) => {
              e.preventDefault();
              onEnterWorkbench('icc');
            }}
          >
            Every downstream benchmark enforces subject-disjoint or chronological block-disjoint splits and
            surfaces explicit scientific boundaries directly beside each headline metric.
          </Card>
        </div>
      </section>

      <section className="nf-section">
        <Card
          kicker="Unified Signal Desk OS · Multi-Project Research Ecosystem"
          title="One shared design system across your frontier science & AI platforms"
          chips={[
            'neuro-foundation-platform',
            'ai-for-sciences',
            'auralis-voice-os',
            'meridian',
            'agentic-enterprise-platform',
            '@mehtama1234/signal-desk-ui v0.3.0',
          ]}
          cta="Open Live SNIRF Inference & Scaling Lab"
          href="#inference"
          onClick={(e) => {
            e.preventDefault();
            onEnterWorkbench('inference');
          }}
        >
          Built natively on <strong>@mehtama1234/signal-desk-ui</strong> so every research workspace shares
          accessible WebGL 3D stages, synchronized chart scrubbing, explicit provenance lines, and falsifier gauges.
        </Card>
      </section>
    </div>
  );
}
