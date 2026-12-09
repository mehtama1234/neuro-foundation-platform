import { Button, ButtonRow, Card, StatStrip, StatusTag } from '@mehtama1234/signal-desk-ui';
import { RevealPair } from '@mehtama1234/signal-desk-ui/story';
import { DS6545, REAL_BENCH, TELEMETRY } from '../data/telemetry';
import { PhotonPulseHero } from './PhotonPulseHero';

export type RoomId = 'story' | 'mechanism' | 'control' | 'decision';

export interface StoryRoomProps {
  onNavigate: (room: RoomId) => void;
}

function UnknownMark({ sr }: { sr: string }) {
  return (
    <span className="s2s-unk-mk" aria-label={sr}>
      <span className="s2s-unk-bar" aria-hidden="true" />
      <span className="s2s-unk-word" aria-hidden="true">unknown</span>
    </span>
  );
}

export function StoryRoom({ onNavigate }: StoryRoomProps) {
  const ev = TELEMETRY.evaluation;

  return (
    <div className="nf-story">
      {/* Editorial Hero Header — zero tab chrome */}
      <header className="s2s-hero-header">
        <div className="s2s-sheet-eyebrow">NeuroFlow Platform · Shown working · Edition 52</div>
        <h1 className="s2s-hero-h1">
          Making the human cortex <em>measurable at foundation-model scale</em>
        </h1>
        <p className="s2s-hero-lede">
          Standard neuroimaging is trapped in small-$N$ heuristic labs. We built a 5-layer open platform—from
          picosecond Time-Domain fNIRS photon physics and active dry EEG to Criss-Cross Sparse MoE foundation
          models—and verified it directly on <strong>2.23 GB of real human Kernel Flow 2 recordings</strong>.
        </p>
      </header>

      {/* Signature Interactive Hero Toy + Ruled Answer Sheet */}
      <section className="s2s-answer-grid" aria-label="Playable photon physics and ruled answer sheet">
        <PhotonPulseHero />

        <aside className="s2s-sheet" aria-label="Ruled Answer Sheet">
          <div className="s2s-sheet-eyebrow">Answer sheet · What decides it</div>
          <h2 className="s2s-sheet-title">Longitudinal reliability &amp; multimodal lift</h2>

          <div className="s2s-spec-row">
            <span>Trait Subspace ICC(2,1)</span>
            <span className="s2s-spec-val">{ev.trait_subspace.icc_2_1.toFixed(3)}</span>
          </div>
          <div className="s2s-spec-row">
            <span>Real ds006545 Held-Out P75 ICC</span>
            <span className="s2s-spec-val">0.981</span>
          </div>
          <div className="s2s-spec-row">
            <span>Real ds005927 3-Class Macro-F1</span>
            <span className="s2s-spec-val">{REAL_BENCH.macro_f1}</span>
          </div>
          <div className="s2s-spec-row">
            <span>Multimodal vs. Unimodal MCI AUC</span>
            <span className="s2s-spec-val">1.000 vs 0.925</span>
          </div>
          <div className="s2s-spec-row">
            <span>FDA clinical diagnostic accuracy</span>
            <UnknownMark sr="Not measured yet: FDA clinical diagnostic accuracy" />
          </div>
          <div className="s2s-spec-row">
            <span>100,000-hour scaling ceiling</span>
            <UnknownMark sr="Not measured yet: 100,000 hour scaling ceiling" />
          </div>

          <div className="nf-cta-strip">
            <ButtonRow>
              <Button variant="primary" size="lg" onClick={() => onNavigate('control')}>
                Enter Control Room
              </Button>
              <Button variant="secondary" size="lg" onClick={() => onNavigate('mechanism')}>
                Inspect 3D Mechanism
              </Button>
            </ButtonRow>
          </div>
        </aside>
      </section>

      {/* Tactile RevealPair Curtain Wipe (from @mehtama1234/signal-desk-ui/story) */}
      <section className="nf-section">
        <div className="s2s-sec-head">
          <span className="s2s-sec-num">01</span>
          <div>
            <div className="s2s-sheet-eyebrow">Wipe to Compare · Before &amp; After Disentanglement</div>
            <h2 className="s2s-sec-title">Drag the curtain from raw noisy moments to disentangled traits</h2>
          </div>
        </div>

        <RevealPair
          title="Longitudinal reliability across visits · OpenNeuro ds006545 (1.84 GB) & multimodal benchmark"
          before={
            <div>
              <strong>Before (Raw Moments &amp; Vanilla Masked Autoencoding):</strong> Unsupervised variance is
              dominated by transient trial timing and scalp hemodynamics — synthetic baseline{' '}
              <code>ICC(2,1) = 0.030</code>, real <code>ds006545</code> raw optical moments P75{' '}
              <code>ICC(2,1) = {DS6545.p75_raw_icc_2_1}</code>.
            </div>
          }
          after={
            <div>
              <strong>After (NeuroFlow-FM v0.2 Subject-Balanced Trait/State Disentanglement):</strong> Orthogonal
              Trait/State subspaces lock biological stability at <code>ICC(2,1) = 0.997</code> (State:{' '}
              <code>0.036</code>) and lift strictly held-out real <code>ds006545</code> cross-visit P75{' '}
              <code>ICC(2,1) = 0.981</code> (median <code>0.974</code>).
            </div>
          }
          beforeTag="public"
          afterTag="reading"
          beforeTagText="Raw / v0.1 Baseline"
          afterTagText="NeuroFlow-FM v0.2"
          what={['baseline reliability', 'disentangled reliability']}
          left={['ICC 0.030 (v0.1)', 'Raw P75 ICC 0.307']}
          arrived={['Trait ICC 0.997', 'Held-out ds006545 P75 ICC 0.981']}
          reason="Subject-Balanced batches (K subjects × M sessions) eliminate sparse-positive SupCon collapse while orthogonality separates stable traits from transient task state."
          pairName="ICC reliability comparison"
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
    </div>
  );
}
