import { Button, ButtonRow, Card, StatStrip, StatusTag } from '@mehtama1234/signal-desk-ui';
import { EvidenceKindMatrix } from '@mehtama1234/signal-desk-ui/charts';
import { RevealPair } from '@mehtama1234/signal-desk-ui/story';
import { PROVENANCE_REGISTRY } from '../data/provenance';
import { DS6545, MULTIMODAL_ABLATION, REAL_BENCH, TELEMETRY } from '../data/telemetry';
import { CrissCrossMoEPlate } from './CrissCrossMoEPlate';
import { DataScalePlate } from './DataScalePlate';
import { OpticalWindowPlate } from './OpticalWindowPlate';
import { PhotonPulseHero } from './PhotonPulseHero';
import { TrialTimelinePlate } from './TrialTimelinePlate';
import { WorktoolsRibbon } from './WorktoolsRibbon';
import { HATCH_DEFS, SYSTEM_FIGURE } from '../house/figures';
import '../house/figures.css';

export type RoomId = 'story' | 'mechanism' | 'control' | 'decision';

export interface StoryRoomProps {
  onNavigate: (room: RoomId) => void;
  mode: 'plain' | 'technical';
  onOpenProvenance: (id: string) => void;
}

function UnknownMark({ sr }: { sr: string }) {
  return (
    <span className="guide-unk-mk" aria-label={sr}>
      <span className="guide-unk-bar" aria-hidden="true" />
      <span className="guide-unk-word" aria-hidden="true">unknown</span>
    </span>
  );
}

export function StoryRoom({ onNavigate, mode, onOpenProvenance }: StoryRoomProps) {
  const ev = TELEMETRY.evaluation;
  const provById = (id: string) => PROVENANCE_REGISTRY.entries.find((e) => e.id === id);
  // ds006545 numbers come from dashboard/ds006545_reliability.json (n = 2 people); the tuned
  // score comes from the provenance registry, which carries its "tuned on the same people" caveat.
  const n6545 = DS6545.n_subjects;
  const tunedP75 = provById('real_flow2_icc')?.value ?? '—';
  const eegOnlyAuc = MULTIMODAL_ABLATION.variants.find((v) => v.mode === 'eeg_only')?.mci_roc_auc;
  const basisFor = (id: string) => provById(id)?.evidence_label;
  const labelFor = (id: string, fallback: string) => {
    const e = provById(id);
    if (!e) return fallback;
    return mode === 'plain' ? e.plain_label : e.technical_code;
  };

  return (
    <div className="nf-story">
      {/* Asymmetric Editorial Split Hero: Headline + WHY on left, Ruled Answer Sheet floating right at y=0 */}
      <section className="guide-hero-split" aria-label="Headline and ruled answer sheet">
        <header className="guide-hero-header" style={{ marginBottom: 0 }}>
          <div className="guide-sheet-eyebrow">NeuroFlow Platform · Shown working · Edition 52</div>
          <h1 className="guide-hero-h1">
            An ECG for the human brain — <em>without a $3M hospital scanner</em>
          </h1>
          <p className="guide-hero-lede">
            Doctors measure your heart with an ECG and your blood with a lab test, yet depression and memory
            disorders are still treated by 8-week trial and error on paper checklists. We built an open AI platform
            for lightweight headsets that combine <strong>harmless pulses of light</strong> with{' '}
            <strong>brain-wave sensors</strong>, tested on public OpenNeuro recordings (<code>ds005927</code>,{' '}
            <code>ds006545</code>). Repeat-visit stability so far rests on <strong>{n6545} people</strong>.
          </p>
        </header>

        <aside className="guide-sheet guide-rise" aria-label="Ruled Answer Sheet">
          <div className="guide-sheet-eyebrow">
            {mode === 'plain' ? 'Answer sheet · Click any number to inspect proof' : 'Provenance ledger · Click any row for source & formula'}
          </div>
          <h2 className="guide-sheet-title">Does the AI give stable, useful brain readings?</h2>

          <button type="button" className="guide-spec-row guide-spec-btn" data-src-open="trait_icc" onClick={() => onOpenProvenance('trait_icc')}>
            <span>
              {labelFor('trait_icc', 'Repeat-visit stability (model score, 0–1)')}
              {basisFor('trait_icc') && <small> · {basisFor('trait_icc')}</small>}
            </span>
            <span className="guide-spec-val">{ev.trait_subspace.icc_2_1.toFixed(3)} ↗</span>
          </button>
          <button type="button" className="guide-spec-row guide-spec-btn" data-src-open="real_flow2_icc" onClick={() => onOpenProvenance('real_flow2_icc')}>
            <span>
              {labelFor('real_flow2_icc', 'Repeat-visit stability after tuning on the same people')}
            </span>
            <span className="guide-spec-val guide-rust-focal">{tunedP75} ↗</span>
          </button>
          <button type="button" className="guide-spec-row guide-spec-btn" data-src-open="real_task_f1" onClick={() => onOpenProvenance('real_task_f1')}>
            <span>{labelFor('real_task_f1', 'Decoding 3 real tasks (chance = 0.333)')}</span>
            <span className="guide-spec-val">{REAL_BENCH.macro_f1} ↗</span>
          </button>
          <button type="button" className="guide-spec-row guide-spec-btn" data-src-open="ds004514_real_mm" onClick={() => onOpenProvenance('ds004514_real_mm')}>
            <span>{labelFor('ds004514_real_mm', 'Real paired EEG + fNIRS zero-shot alignment')}</span>
            <span className="guide-spec-val">{provById('ds004514_real_mm')?.value ?? '—'} ↗</span>
          </button>
          <div className="guide-spec-row">
            <span>{mode === 'plain' ? 'Hospital / FDA diagnostic approval' : 'FDA 510(k) / De Novo SaMD clearance'}</span>
            <UnknownMark sr="Not measured yet: FDA clinical diagnostic accuracy" />
          </div>
          <div className="guide-spec-row">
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

      {/* House-style system drawing, generated at build time by scripts/build_house_figures.py (one rust mark: the AI layer). */}
      <section className="nf-section nf-house" data-hk-scope aria-label="Five layers, from the headset to the web browser">
        <div aria-hidden="true" dangerouslySetInnerHTML={{ __html: HATCH_DEFS }} />
        <div dangerouslySetInnerHTML={{ __html: SYSTEM_FIGURE }} />
      </section>

      {/* Architectural 4-Tile Platform Worktools & Live Artifacts Dock */}
      <WorktoolsRibbon onNavigate={onNavigate} />

      {/* Full-Width 12-Column Cinema Playable Photon Physics Instrument */}
      <section className="nf-section" style={{ marginTop: 40 }} aria-label="Playable photon physics">
        <PhotonPulseHero />
        <div style={{ marginTop: 24 }}>
          <OpticalWindowPlate />
        </div>
        <div style={{ marginTop: 24 }}>
          <CrissCrossMoEPlate />
        </div>
      </section>

      {/* THE WHY — Plain-English Human & Scientific Stakes */}
      <section className="nf-section">
        <div className="guide-sec-head">
          <span className="guide-sec-num">00</span>
          <div>
            <div className="guide-sheet-eyebrow">Why This Matters · Medicine’s Last Unmeasured Organ</div>
            <h2 className="guide-sec-title">Psychiatry and neurology are the only fields that rarely measure the organ they treat</h2>
          </div>
        </div>

        <figure className="guide-plate guide-rise">
          <div className="guide-plate-canvas">
            <img
              className="guide-plate-img"
              src="plates/plate_02_mri_vs_wearable.jpg"
              alt="Hand-crafted ink diptych contrasting a massive hospital MRI machine with a calm everyday person wearing a lightweight optical brain headband"
            />
          </div>
          <figcaption className="guide-plate-cap">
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

        <div style={{ marginTop: 24 }}>
          <DataScalePlate />
        </div>
        <div style={{ marginTop: 24 }}>
          <TrialTimelinePlate />
        </div>
      </section>

      {/* Tactile RevealPair Curtain Wipe */}
      <section className="nf-section">
        <div className="guide-sec-head">
          <span className="guide-sec-num">01</span>
          <div>
            <div className="guide-sheet-eyebrow">Drag to Compare · Why raw brain signals usually fail</div>
            <h2 className="guide-sec-title">Wipe from noisy raw scans to stable, repeat-visit brain scores</h2>
          </div>
        </div>

        <RevealPair
          title={`Repeat-visit reliability across days · ds006545 (n = ${n6545} people, ${DS6545.total_data_gb} GB)`}
          before={
            <div>
              <strong>Before (raw light readings):</strong> If you scan the same person on two visits, heartbeat and
              momentary thoughts drown out their stable brain signature — raw stability is only{' '}
              <code>{DS6545.p75_raw_icc_2_1}</code> in the upper quarter of channels (median{' '}
              <code>{DS6545.median_raw_icc_2_1}</code>).
            </div>
          }
          after={
            <div>
              <strong>After (NeuroFlow-FM separating stable traits from passing mood):</strong> Without tuning, the
              model reaches <code>{DS6545.p75_fm_icc_2_1}</code> in the upper quarter (median{' '}
              <code>{DS6545.median_fm_icc_2_1}</code>). Tuned on the same {n6545} people and scored on their held-out
              windows it reaches <code>{tunedP75}</code> — not a population result. On the synthetic cohort the
              model scores <code>{ev.trait_subspace.icc_2_1.toFixed(3)}</code>.
            </div>
          }
          beforeTag="public"
          afterTag="reading"
          beforeTagText="Raw signal"
          afterTagText="NeuroFlow AI"
          what={['noisy raw signal', 'stable brain score']}
          left={[`Raw scan, upper quarter: ${DS6545.p75_raw_icc_2_1}`, `Raw scan, median: ${DS6545.median_raw_icc_2_1}`]}
          arrived={[`Untuned model, upper quarter: ${DS6545.p75_fm_icc_2_1}`, `Tuned on the same ${n6545} people: ${tunedP75}`]}
          reason="Training on balanced pairs of repeat visits teaches the AI to keep a person's lasting brain health separate from momentary noise."
          pairName="repeat-visit stability comparison"
          initial={0}
        />
      </section>

      {/* Verified Proof Strip */}
      <section className="nf-section">
        <StatStrip
          label="Platform Scorecard"
          items={[
            { value: `${DS6545.total_data_gb} GB`, label: 'ds006545 repeat-visit recordings', tag: <StatusTag kind="public">{`n = ${n6545} people`}</StatusTag> },
            { value: tunedP75, label: `ds006545 P75 ICC, tuned on the same ${n6545} people`, tag: <StatusTag kind="public">held-out windows</StatusTag> },
            { value: ev.combined.mci_roc_auc.toFixed(3), label: 'MCI AUC · synthetic cohort', tag: <StatusTag kind="reading">{`vs ${eegOnlyAuc ?? '—'} EEG-only (synthetic)`}</StatusTag> },
            { value: '—', label: 'Automated tests · count not recorded in the data', tag: <StatusTag kind="reading">not wired</StatusTag> },
          ]}
        />
      </section>

      {/* Three Quiet Spatial Doors (BrDoors pattern) */}
      <section className="nf-section">
        <div className="guide-sec-head">
          <span className="guide-sec-num">02</span>
          <div>
            <div className="guide-sheet-eyebrow">Three Rooms · Choose Your Depth</div>
            <h2 className="guide-sec-title">Go deeper into the mechanism, live signals, or clinical economics</h2>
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
        <div className="guide-sec-head">
          <span className="guide-sec-num">03</span>
          <div>
            <div className="guide-sheet-eyebrow">Signal Desk Board · Evidence Kind Matrix (Unranked)</div>
            <h2 className="guide-sec-title">Every claim sorted by how we know it — public data, model reading, or estimate</h2>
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
