import { Button, ButtonRow, Card, StatStrip, StatusTag } from '@mehtama1234/signal-desk-ui';
import { EvidenceKindMatrix } from '@mehtama1234/signal-desk-ui/charts';
import { RevealPair } from '@mehtama1234/signal-desk-ui/story';
import { PROVENANCE_REGISTRY } from '../data/provenance';
import { DS6545, REAL_BENCH, TELEMETRY } from '../data/telemetry';
import { PhotonPulseHero } from './PhotonPulseHero';

export type RoomId = 'story' | 'mechanism' | 'control' | 'decision';

export interface StoryRoomProps {
  onNavigate: (room: RoomId) => void;
  mode: 'plain' | 'technical';
  onOpenProvenance: (id: string) => void;
}

function UnknownMark({ sr }: { sr: string }) {
  return (
    <span className="s2s-unk-mk" aria-label={sr}>
      <span className="s2s-unk-bar" aria-hidden="true" />
      <span className="s2s-unk-word" aria-hidden="true">unknown</span>
    </span>
  );
}

export function StoryRoom({ onNavigate, mode, onOpenProvenance }: StoryRoomProps) {
  const ev = TELEMETRY.evaluation;
  const provById = (id: string) => PROVENANCE_REGISTRY.entries.find((e) => e.id === id);
  const labelFor = (id: string, fallback: string) => {
    const e = provById(id);
    if (!e) return fallback;
    return mode === 'plain' ? e.plain_label : e.technical_code;
  };

  return (
    <div className="nf-story">
      {/* Asymmetric Editorial Split Hero: Headline + WHY on left, Ruled Answer Sheet floating right at y=0 */}
      <section className="s2s-hero-split" aria-label="Headline and ruled answer sheet">
        <header className="s2s-hero-header" style={{ marginBottom: 0 }}>
          <div className="s2s-sheet-eyebrow">NeuroFlow Platform · Shown working · Edition 52</div>
          <h1 className="s2s-hero-h1">
            An ECG for the human brain — <em>without a $3M hospital scanner</em>
          </h1>
          <p className="s2s-hero-lede">
            Doctors measure your heart with an ECG and your blood with a lab test, yet depression and memory
            disorders are still treated by 8-week trial and error on paper checklists. We built an open AI platform
            for lightweight headsets that combine <strong>harmless pulses of light</strong> with{' '}
            <strong>brain-wave sensors</strong> — verified on <strong>2.23 GB of real human scans</strong> (Kernel Flow 2).
          </p>
        </header>

        <aside className="s2s-sheet s2s-rise" aria-label="Ruled Answer Sheet">
          <div className="s2s-sheet-eyebrow">
            {mode === 'plain' ? 'Answer sheet · Click any number to inspect proof' : 'Provenance ledger · Click any row for source & formula'}
          </div>
          <h2 className="s2s-sheet-title">Does the AI give stable, useful brain readings?</h2>

          <button type="button" className="s2s-spec-row s2s-spec-btn" data-src-open="trait_icc" onClick={() => onOpenProvenance('trait_icc')}>
            <span>{labelFor('trait_icc', 'Repeat-visit stability (model score, 0–1)')}</span>
            <span className="s2s-spec-val">{ev.trait_subspace.icc_2_1.toFixed(3)} ↗</span>
          </button>
          <button type="button" className="s2s-spec-row s2s-spec-btn" data-src-open="real_flow2_icc" onClick={() => onOpenProvenance('real_flow2_icc')}>
            <span>{labelFor('real_flow2_icc', 'Real human repeat-visit stability (Flow 2)')}</span>
            <span className="s2s-spec-val s2s-rust-focal">0.981 ↗</span>
          </button>
          <button type="button" className="s2s-spec-row s2s-spec-btn" data-src-open="real_task_f1" onClick={() => onOpenProvenance('real_task_f1')}>
            <span>{labelFor('real_task_f1', 'Decoding 3 real tasks (chance = 0.333)')}</span>
            <span className="s2s-spec-val">{REAL_BENCH.macro_f1} ↗</span>
          </button>
          <button type="button" className="s2s-spec-row s2s-spec-btn" data-src-open="ds004514_real_mm" onClick={() => onOpenProvenance('ds004514_real_mm')}>
            <span>{labelFor('ds004514_real_mm', 'Real paired EEG + fNIRS zero-shot alignment')}</span>
            <span className="s2s-spec-val">{provById('ds004514_real_mm')?.value ?? '—'} ↗</span>
          </button>
          <div className="s2s-spec-row">
            <span>{mode === 'plain' ? 'Hospital / FDA diagnostic approval' : 'FDA 510(k) / De Novo SaMD clearance'}</span>
            <UnknownMark sr="Not measured yet: FDA clinical diagnostic accuracy" />
          </div>
          <div className="s2s-spec-row">
            <span>{mode === 'plain' ? 'Performance at 100,000 hours of data' : 'Empirical scaling law ceiling at 10⁵ hrs'}</span>
            <UnknownMark sr="Not measured yet: 100,000 hour scaling ceiling" />
          </div>

          <div className="nf-cta-strip">
            <ButtonRow>
              <Button variant="primary" size="lg" onClick={() => onNavigate('control')}>
                See Live Brain Signals
              </Button>
              <Button variant="secondary" size="lg" onClick={() => onNavigate('mechanism')}>
                How the AI Works
              </Button>
            </ButtonRow>
          </div>
        </aside>
      </section>

      {/* Full-Width 12-Column Cinema Playable Photon Physics Instrument */}
      <section className="nf-section" style={{ marginTop: 40 }} aria-label="Playable photon physics">
        <PhotonPulseHero />
      </section>

      {/* THE WHY — Plain-English Human & Scientific Stakes */}
      <section className="nf-section">
        <div className="s2s-sec-head">
          <span className="s2s-sec-num">00</span>
          <div>
            <div className="s2s-sheet-eyebrow">Why This Matters · Medicine’s Last Unmeasured Organ</div>
            <h2 className="s2s-sec-title">Psychiatry and neurology are the only fields that rarely measure the organ they treat</h2>
          </div>
        </div>

        <figure className="s2s-plate s2s-rise">
          <div className="s2s-plate-canvas">
            <img
              className="s2s-plate-img"
              src="plates/plate_02_mri_vs_wearable.jpg"
              alt="Hand-crafted ink diptych contrasting a massive hospital MRI machine with a calm everyday person wearing a lightweight optical brain headband"
            />
          </div>
          <figcaption className="s2s-plate-cap">
            <strong>PLATE II · THE ACCESS BOTTLENECK</strong>
            <span>Left: $3M hospital MRI vault (30-person studies) · Right: Lightweight wearable headband (100,000+ hours)</span>
          </figcaption>
        </figure>

        <div className="nf-findings-grid">
          <Card
            number={1}
            kicker="The Blindfold in Brain Care"
            title="Doctors still prescribe depression &amp; memory therapies by trial and error"
          >
            Cardiologists have ECGs; oncologists have biopsies. Brain doctors mostly rely on paper questionnaires —
            waiting 8 weeks to learn whether a depression treatment worked, while over 90% of new brain-drug trials fail.
          </Card>
          <Card
            number={2}
            kicker="Why $3M MRI Scanners Can’t Scale"
            title="Neuroscience has been trapped in tiny 30-person hospital studies"
          >
            Giant MRI tubes cost millions and cannot run in everyday clinics. Wearable headsets that shine harmless
            pulses of light and read brain waves bring cortical measurement into a normal chair in minutes.
          </Card>
          <Card
            number={3}
            kicker="Why Foundation AI Changes Everything"
            title="Moving from hand-crafted lab rules to 100,000-hour brain scaling laws"
          >
            All 67 public academic light-brain datasets combined total just 1,955 hours. Scaling standardized wearable
            recordings toward 100,000+ hours unlocks objective brain-age, memory, and treatment-response biomarkers.
          </Card>
        </div>
      </section>

      {/* Tactile RevealPair Curtain Wipe */}
      <section className="nf-section">
        <div className="s2s-sec-head">
          <span className="s2s-sec-num">01</span>
          <div>
            <div className="s2s-sheet-eyebrow">Drag to Compare · Why raw brain signals usually fail</div>
            <h2 className="s2s-sec-title">Wipe from noisy raw scans to stable, repeat-visit brain scores</h2>
          </div>
        </div>

        <RevealPair
          title="Repeat-visit reliability across days · Real human Kernel Flow 2 data (1.84 GB)"
          before={
            <div>
              <strong>Before (Raw Light Readings &amp; Basic AI):</strong> If you scan the same person on Monday and
              Tuesday, heartbeat and momentary thoughts drown out their stable brain signature — raw real-world
              stability is only <code>0.307</code> (and basic AI drops to <code>0.030</code>).
            </div>
          }
          after={
            <div>
              <strong>After (NeuroFlow-FM Separating Stable Traits from Passing Mood):</strong> Our AI splits every
              scan into a stable personal baseline and a moment-to-moment state — lifting real human repeat-visit
              stability to <code>0.981</code> (and model consistency to <code>0.997</code>).
            </div>
          }
          beforeTag="public"
          afterTag="reading"
          beforeTagText="Raw / Basic AI"
          afterTagText="NeuroFlow AI"
          what={['noisy raw signal', 'stable brain score']}
          left={['Basic AI: 0.030 stability', 'Raw scan: 0.307 stability']}
          arrived={['Model trait stability: 0.997', 'Real human Flow 2: 0.981']}
          reason="Training on balanced pairs of repeat visits teaches the AI to keep a person's lasting brain health separate from momentary noise."
          pairName="repeat-visit stability comparison"
          initial={0}
        />
      </section>

      {/* Verified Proof Strip */}
      <section className="nf-section">
        <StatStrip
          label="Verified Platform Scorecard"
          items={[
            { value: '2.23 GB', label: 'Real Human Kernel Flow 2 Data', tag: <StatusTag kind="public">ds005927 + ds006545</StatusTag> },
            { value: '0.981', label: 'Real ds006545 Held-Out P75 ICC', tag: <StatusTag kind="public">1.84 GB moments</StatusTag> },
            { value: '1.000', label: 'Multimodal Unseen MCI AUC', tag: <StatusTag kind="reading">vs 0.925 EEG-only</StatusTag> },
            { value: '16 / 16', label: 'Automated Physics & Live API Tests', tag: <StatusTag kind="reading">Pytest + WebSocket</StatusTag> },
          ]}
        />
      </section>

      {/* Three Quiet Spatial Doors (BrDoors pattern) */}
      <section className="nf-section">
        <div className="s2s-sec-head">
          <span className="s2s-sec-num">02</span>
          <div>
            <div className="s2s-sheet-eyebrow">Three Rooms · Choose Your Depth</div>
            <h2 className="s2s-sec-title">Go deeper into the mechanism, live signals, or clinical economics</h2>
          </div>
        </div>

        <div className="nf-findings-grid">
          <Card
            number={1}
            kicker="For AI Researchers & Physicists"
            title="The Mechanism Studio"
            cta="Enter Mechanism Studio →"
            href="#mechanism"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('mechanism');
            }}
          >
            Pull apart the 5-layer stack in 3D (`ExplodedChain3D`), trace a real `(32, 2, 60)` Flow 2 tensor
            step-by-step (`DataFlowTrace`), and audit the 3-way multimodal ablation &amp; scaling laws.
          </Card>

          <Card
            number={2}
            kicker="For Neurotech Operators & Clinicians"
            title="The Control Room"
            cta="Enter Control Room →"
            href="#control"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('control');
            }}
          >
            Inspect the tactile Flow 2 Channel QC Sieve, orbit the WebGL 3D MNI cortical atlas, stream real
            `ds005927` ΔHbO/ΔHbR waves, or drop your own `.snirf` file for live checkpoint inference.
          </Card>

          <Card
            number={3}
            kicker="For Pharma & Strategy Leaders"
            title="The Decision Desk"
            cta="Enter Decision Desk →"
            href="#decision"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('decision');
            }}
          >
            Explore the Turning-Point Clinical Trial Instrument (exact break-even ICC &amp; AUC savings), plus
            direct access to the 10-Slide Edition 52 Deck and Print-Calibrated Whitepaper Booklet.
          </Card>
        </div>
      </section>
      {/* Signal Desk Board Component: EvidenceKindMatrix (Areas × Evidence Kinds, unranked) */}
      <section className="nf-section">
        <div className="s2s-sec-head">
          <span className="s2s-sec-num">03</span>
          <div>
            <div className="s2s-sheet-eyebrow">Signal Desk Board · Evidence Kind Matrix (Unranked)</div>
            <h2 className="s2s-sec-title">Every claim sorted by how we know it — public data, model reading, or estimate</h2>
          </div>
        </div>
        <EvidenceKindMatrix
          label="NeuroFlow evidence matrix by research area and evidence kind"
          areas={[
            { id: 'physics', name: 'Measurement Physics' },
            { id: 'real_human', name: 'Real Human Flow 2' },
            { id: 'multimodal', name: 'Multimodal AI' },
            { id: 'clinical', name: 'Clinical Trial ROI' },
          ]}
          findings={[
            {
              n: 1,
              area: 'physics',
              kind: 'public',
              title: 'Photon arrival depth gating (Ban et al. 2022)',
              figure: '276.3 vs 959.7 ps',
              note: '10 mm scalp vs 30 mm cortical mean arrival',
              href: '#top',
            },
            {
              n: 2,
              area: 'real_human',
              kind: 'public',
              title: 'OpenNeuro ds005927 & ds006545 recordings',
              figure: '2.23 GB',
              note: 'Real human Kernel Flow 2 datasets + ds004514 paired EEG+fNIRS',
              href: '#top',
            },
            {
              n: 3,
              area: 'real_human',
              kind: 'reading',
              title: 'Longitudinal multi-visit reliability lift',
              figure: '0.981 P75 ICC',
              note: 'Strictly held-out 25% chronological tail (up from 0.307 raw)',
              href: '#top',
            },
            {
              n: 4,
              area: 'multimodal',
              kind: 'reading',
              title: '3-way EEG + TD-fNIRS ablation',
              figure: '0.995 vs 0.228',
              note: 'Both sensors together beat either modality alone on every metric',
              href: '#top',
            },
            {
              n: 5,
              area: 'multimodal',
              kind: 'company',
              title: 'Kernel 100,000-hour target dataset scale',
              figure: '50× public corpus',
              note: 'Compared against 1,955 hrs across 67 public academic datasets',
              href: '#top',
            },
            {
              n: 6,
              area: 'clinical',
              kind: 'illustrative',
              title: 'Phase II/III CNS trial enrichment model',
              figure: '$18.0M (-71.8% N)',
              note: 'Modeled power savings (390 → 110 patients); prospective FDA trial unrun',
              href: '#top',
            },
          ]}
        />
      </section>
    </div>
  );
}
