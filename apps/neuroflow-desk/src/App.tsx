import { useEffect, useMemo, useState } from 'react';
import {
  Badge,
  BoundaryNote,
  Card,
  FindingCard,
  Header,
  KeyFigure,
  OpeningBand,
  ProvenanceLine,
  StatStrip,
  StatusTag,
  Table,
  Tabs,
} from '@mehtama1234/signal-desk-ui';
import {
  ChartSyncProvider,
  Dumbbell,
  FalsifierGauge,
  LineChart,
} from '@mehtama1234/signal-desk-ui/charts';
import { ArchitectureDocsView } from './components/ArchitectureDocsView';
import { ClinicalTrialTab } from './components/ClinicalTrialTab';
import { CommandBar, type CommandItem } from './components/CommandBar';
import { CorticalAtlas3D } from './components/CorticalAtlas3D';
import { InferenceAndScalingTab } from './components/InferenceAndScalingTab';
import { LandingPage } from './components/LandingPage';
import { LiveOperatorConsole } from './components/LiveOperatorConsole';
import {
  DS6545,
  OPENNEURO,
  REAL_BENCH,
  TELEMETRY,
  simulateDTOFLocal,
  type LiveDTOFResult,
} from './data/telemetry';

interface RecordingRow {
  id: string;
  dataset: string;
  filename: string;
  task: string;
  channels: number;
  timepoints: number;
  sizeMb: number;
}

export function App() {
  const [viewMode, setViewMode] = useState<'landing' | 'workbench' | 'architecture'>('landing');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('atlas');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        setCmdOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const [rhoMm, setRhoMm] = useState(30);
  const [muA, setMuA] = useState(0.012);
  const [muSPrime, setMuSPrime] = useState(1.0);
  const [liveDtof, setLiveDtof] = useState<LiveDTOFResult>(() => simulateDTOFLocal(30, 0.012, 1.0));
  const [apiOnline, setApiOnline] = useState(false);

  const openWorkbenchTab = (tab = 'atlas') => {
    setActiveTab(tab);
    setViewMode('workbench');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Try live FastAPI optical physics endpoint; gracefully fall back to client analytical engine
  useEffect(() => {
    let cancelled = false;
    const local = simulateDTOFLocal(rhoMm, muA, muSPrime);
    setLiveDtof(local);

    fetch('/api/physics/dtof', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rho_mm: rhoMm, mu_a: muA, mu_s_prime: muSPrime, irf_fwhm_ps: 130.0 }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('offline'))))
      .then((data) => {
        if (!cancelled && Array.isArray(data.time_ps)) {
          setApiOnline(true);
          setLiveDtof({ ...data, source: 'api' });
        }
      })
      .catch(() => {
        if (!cancelled) setApiOnline(false);
      });

    return () => {
      cancelled = true;
    };
  }, [rhoMm, muA, muSPrime]);

  const ev = TELEMETRY.evaluation;
  const hist = TELEMETRY.model.history;

  const recordingRows = useMemo<RecordingRow[]>(() => {
    const rows: RecordingRow[] = [];
    REAL_BENCH.files.forEach((f, i) => {
      rows.push({
        id: `5927-${i}`,
        dataset: 'ds005927',
        filename: f.filename,
        task: f.task,
        channels: f.n_channels_raw,
        timepoints: f.n_timepoints,
        sizeMb: f.task === 'fingertapping' ? 203.3 : f.task === 'auditory' ? 100.9 : 90.5,
      });
    });
    DS6545.recordings.forEach((r, i) => {
      rows.push({
        id: `6545-${i}`,
        dataset: 'ds006545',
        filename: r.filename,
        task: `audio (${r.session})`,
        channels: r.n_channels,
        timepoints: r.n_timepoints,
        sizeMb: r.size_mb,
      });
    });
    return rows;
  }, []);

  const shallowRef = useMemo(() => simulateDTOFLocal(10, muA, muSPrime), [muA, muSPrime]);

  const commandItems = useMemo<CommandItem[]>(
    () => [
      { id: 'landing', kind: 'VIEW', title: 'Executive Landing Page (FIG. 1 + Answer Sheet)', sub: 'Edition 52', action: () => setViewMode('landing') },
      { id: 'arch', kind: 'DOCS', title: 'Architecture, Evidence Ladder & Toolchain Evolution OS', sub: '5-layer spec', action: () => setViewMode('architecture') },
      { id: 't1', kind: 'TAB 1', title: '3D MNI Cortical Atlas & Findings', sub: 'WebGL Scene3D', action: () => openWorkbenchTab('atlas') },
      { id: 't2', kind: 'TAB 2', title: 'Trait/State ICC (0.997) & Pretraining', sub: 'Dumbbell + FalsifierGauge', action: () => openWorkbenchTab('icc') },
      { id: 't3', kind: 'TAB 3', title: 'Interactive Optical DTOF Physics Lab', sub: '10–45 mm sliders', action: () => openWorkbenchTab('physics') },
      { id: 't4', kind: 'TAB 4', title: 'Real Human Kernel Flow 2 Data (2.23 GB)', sub: 'ds005927 & ds006545', action: () => openWorkbenchTab('real-data') },
      { id: 't5', kind: 'TAB 5', title: 'Live .snirf Inference & Empirical Scaling Laws', sub: 'Dropzone + JSON report', action: () => openWorkbenchTab('inference') },
      { id: 't6', kind: 'TAB 6', title: 'Live Operator Console & 3-Way Multimodal Ablation', sub: 'WebSocket /ws/stream', action: () => openWorkbenchTab('operator') },
      { id: 't7', kind: 'TAB 7', title: 'Clinical Trial Enrichment & Precision Psychiatry Lab', sub: 'Phase II/III ROI', action: () => openWorkbenchTab('clinical') },
      { id: 'theme', kind: 'THEME', title: theme === 'light' ? 'Switch to Dark Instrument Panel (24px grid)' : 'Switch to Warm Paper Light Mode', sub: 'Edition 52', action: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')) },
    ],
    [theme],
  );

  return (
    <div className="nf-shell">
      <Header
        name="NeuroFlow Signal Desk"
        homeHref="#top"
        links={[
          { label: 'Overview', href: '#overview', current: viewMode === 'landing' },
          { label: 'Cortical Atlas', href: '#atlas', current: viewMode === 'workbench' && activeTab === 'atlas' },
          { label: 'Trait/State ICC', href: '#icc', current: viewMode === 'workbench' && activeTab === 'icc' },
          { label: 'Optical Physics Lab', href: '#physics', current: viewMode === 'workbench' && activeTab === 'physics' },
          { label: 'Real Flow 2 Data', href: '#real-data', current: viewMode === 'workbench' && activeTab === 'real-data' },
        ]}
      />

      <div className="nf-mode-bar">
        <div className="nf-mode-inner">
          <div className="nf-mode-group">
            <button
              type="button"
              className={`nf-mode-btn ${viewMode === 'landing' ? 'active' : ''}`}
              onClick={() => setViewMode('landing')}
            >
              Executive Landing Page
            </button>
            <button
              type="button"
              className={`nf-mode-btn ${viewMode === 'workbench' ? 'active' : ''}`}
              onClick={() => setViewMode('workbench')}
            >
              Live Signal Desk Workbench (7 Views)
            </button>
            <button
              type="button"
              className={`nf-mode-btn ${viewMode === 'architecture' ? 'active' : ''}`}
              onClick={() => setViewMode('architecture')}
            >
              Architecture &amp; Technical Docs
            </button>
          </div>
          <div className="nf-mode-group">
            <button type="button" className="nf-theme-toggle" onClick={() => setCmdOpen(true)}>
              [ / Search ]
            </button>
            <button
              type="button"
              className="nf-theme-toggle"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            >
              {theme === 'light' ? 'Instrument Dark (24px grid)' : 'Warm Paper Light'}
            </button>
          </div>
        </div>
      </div>

      <CommandBar open={cmdOpen} onClose={() => setCmdOpen(false)} items={commandItems} />

      <main className="nf-main" id="top">
        {viewMode === 'landing' ? (
          <LandingPage onEnterWorkbench={openWorkbenchTab} />
        ) : viewMode === 'architecture' ? (
          <ArchitectureDocsView />
        ) : (
          <>
        <OpeningBand
          kicker="Neurotechnology · TD-fNIRS + EEG Foundation Model Platform (v0.2)"
          title={
            <>
              Subject-balanced Trait/State disentanglement raises longitudinal brain reliability to{' '}
              <em>0.997 ICC(2,1)</em> while validating on 2.23 GB of real Kernel Flow 2 recordings
            </>
          }
          dek="End-to-end 5-layer stack spanning picosecond photon DTOF physics, OpenNeuro SNIRF ingestion (ds005927 & ds006545), 3D MNI Criss-Cross + Sparse MoE pretraining, and strict subject-disjoint biomarker evaluation."
          value="0.997"
          condition="Trait Subspace ICC(2,1) across multi-session visits (up from 0.030 baseline)"
          tag={<StatusTag kind="reading">Measured · v0.2 Benchmark</StatusTag>}
          scale={{ value: 99.7, max: 100, unit: '%', label: 'Trait Subspace ICC(2,1) reliability' }}
          scaleNote="Drawn to scale (0 to 1.00 ICC). State subspace intentionally drops to 0.036 ICC to isolate transient task dynamics."
          doesNotEstablish={[
            'Synthetic multimodal EEG+TD-fNIRS MCI AUC (1.000) does not establish FDA clinical diagnostic accuracy.',
            'Zero-shot ds006545 longitudinal ICC (0.656 75th pct) is measured on 2 real subjects × 2 visits; larger cohorts are needed for population norms.',
          ]}
          readFirstHref="#boundary"
        />

        <section className="nf-section">
          <StatStrip
            items={[
              {
                value: ev.trait_subspace.icc_2_1.toFixed(3),
                label: 'Trait Subspace ICC(2,1)',
                tag: <StatusTag kind="reading">Up from 0.030</StatusTag>,
              },
              {
                value: ev.combined.mci_roc_auc.toFixed(3),
                label: 'Unseen-Subject MCI ROC-AUC',
                tag: <StatusTag kind="reading">Subject-disjoint</StatusTag>,
              },
              {
                value: `${REAL_BENCH.accuracy_pct}%`,
                label: 'Real Flow 2 3-Class Decoding',
                tag: <StatusTag kind="public">ds005927 · F1 {REAL_BENCH.macro_f1}</StatusTag>,
              },
              {
                value: DS6545.p75_fm_icc_2_1.toFixed(3),
                label: 'Real Flow 2 Cross-Visit ICC (P75)',
                tag: <StatusTag kind="public">ds006545 · 1.84 GB</StatusTag>,
              },
            ]}
          />
        </section>

        <section className="nf-section">
          <Tabs
            label="NeuroFlow Signal Desk Views"
            value={activeTab}
            onChange={setActiveTab}
            tabs={[
              {
                id: 'atlas',
                label: '1. 3D Cortical Atlas & Findings',
                content: (
                  <div className="nf-tab-body">
                    <CorticalAtlas3D />
                    <div className="nf-findings-grid">
                      <FindingCard
                        area="Longitudinal Reliability"
                        number={1}
                        figure="0.997"
                        measures="Trait Subspace ICC(2,1) with Subject-Balanced Batching"
                        scale={{ value: 99.7, max: 100, unit: '%' }}
                        title="Subject-balanced batches resolve sparse-positive SupCon collapse"
                        tag={<StatusTag kind="reading">NeuroFlow-FM v0.2</StatusTag>}
                        href="#icc"
                        source="scripts/run_end_to_end_demo.py · commit 788f059"
                        date="2026-12-07"
                        doesNotEstablish="Generalization to multi-month aging drift without longitudinal fine-tuning."
                      />
                      <FindingCard
                        area="Real Human Kernel Flow 2"
                        number={2}
                        figure="0.656"
                        measures="75th-percentile zero-shot cross-visit ICC(2,1) on raw Time-Domain Moments"
                        scale={{ value: 65.6, max: 100, unit: '%' }}
                        title="3D-MNI NeuroFlow-FM embeddings double real-human reliability over raw moments (0.307)"
                        tag={<StatusTag kind="public">OpenNeuro ds006545</StatusTag>}
                        href="#real-data"
                        source="1.84 GB real Flow 2 .snirf (5,400–8,340 ch)"
                        date="2026-12-07"
                        doesNotEstablish="Full population reliability across 50+ subjects."
                      />
                      <FindingCard
                        area="Real Human Task Decoding"
                        number={3}
                        figure="0.513"
                        measures="Macro-F1 on held-out chronological blocks (breathhold, fingertapping, auditory)"
                        scale={{ value: 51.3, max: 100, unit: '%' }}
                        title="Frozen self-supervised TD-fNIRS backbone decodes 3 real tasks above 33.3% chance"
                        tag={<StatusTag kind="public">OpenNeuro ds005927</StatusTag>}
                        href="#real-data"
                        source="394.7 MB real Flow 2 .snirf · 75/25 chronological split"
                        date="2026-12-07"
                        doesNotEstablish="Cross-subject transfer on ds005927 (only 2 subjects present in dataset)."
                      />
                    </div>
                  </div>
                ),
              },
              {
                id: 'icc',
                label: '2. Trait/State ICC & Pretraining',
                content: (
                  <ChartSyncProvider>
                    <div className="nf-tab-body nf-stack">
                      <div className="nf-grid-2">
                        <Card kicker="Before vs. After Breakthrough" title="Longitudinal ICC(2,1) Disentanglement">
                          <Dumbbell
                            title="Reliability jump from v0.1 baseline to v0.2 Subject-Balanced & Real Flow 2"
                            unit=""
                            better="higher"
                            beforeLabel="Baseline / Raw"
                            afterLabel="NeuroFlow-FM v0.2"
                            min={0}
                            max={1}
                            ticks={[0, 0.25, 0.5, 0.75, 1.0]}
                            allowSort
                            textToggle
                            rows={[
                              { label: 'Trait Subspace ICC(2,1)', before: 0.03, after: ev.trait_subspace.icc_2_1, status: 'reading' },
                              { label: 'Real ds006545 P75 ICC(2,1)', before: DS6545.p75_raw_icc_2_1, after: DS6545.p75_fm_icc_2_1, status: 'public' },
                              { label: 'Real ds006545 Median ICC(2,1)', before: DS6545.median_raw_icc_2_1, after: DS6545.median_fm_icc_2_1, status: 'public' },
                              { label: 'Unseen-Subject MCI AUC', before: 0.859, after: ev.combined.mci_roc_auc, status: 'reading' },
                            ]}
                          />
                        </Card>

                        <Card kicker="Scientific Audit Gates" title="Falsifier Gauges (Leakage, QC & Reliability)">
                          <FalsifierGauge
                            rows={[
                              {
                                id: 'trait-icc',
                                label: 'Trait Subspace ICC(2,1) < 0.75 trips',
                                source: 'Subject-Balanced v0.2 · 24 subjects × 2 sessions',
                                op: '<',
                                threshold: 0.75,
                                latest: ev.trait_subspace.icc_2_1,
                                prior: 0.03,
                                scale: 1.0,
                                status: 'Holding (0.997)',
                              },
                              {
                                id: 'qc-pass',
                                label: 'Real Flow 2 Optical QC < 80% trips',
                                source: 'OpenNeuro ds005927 breathhold .snirf',
                                op: '<',
                                threshold: 80,
                                latest: OPENNEURO.qc_pass_rate_pct,
                                scale: 100,
                                unit: '%',
                                status: 'Holding (100%)',
                              },
                              {
                                id: 'real-f1',
                                label: 'Real 3-Class Macro-F1 < 0.35 trips',
                                source: 'OpenNeuro ds005927 held-out 25% tail',
                                op: '<',
                                threshold: 0.35,
                                latest: REAL_BENCH.macro_f1,
                                scale: 1.0,
                                status: 'Holding (0.513)',
                              },
                            ]}
                          />
                        </Card>
                      </div>

                      <Card kicker="Quad-Objective Convergence" title="NeuroFlow-FM v0.2 Pretraining Curves (12 Epochs)">
                        <LineChart
                          title="Total, Masked Time-Freq Recon, HRF Cross-Modal InfoNCE, and Trait SupCon Loss"
                          unit=""
                          x={hist.map((h) => `E${h.epoch}`)}
                          xLong={hist.map((h) => `Epoch ${h.epoch}`)}
                          min={0}
                          max={7}
                          exportable
                          xTitle="Epoch"
                          doesNotShow="Validation loss on unseen subjects (evaluated separately via frozen linear probes)."
                          series={[
                            { key: 'total', label: 'Total Loss', values: hist.map((h) => h.total), status: 'reading' },
                            { key: 'recon', label: 'Time-Freq Recon', values: hist.map((h) => h.recon), status: 'public' },
                            { key: 'xmodal', label: 'HRF Cross-Modal', values: hist.map((h) => h.hrf_xmodal), status: 'reading' },
                            { key: 'trait', label: 'Trait-ICC SupCon', values: hist.map((h) => h.trait_icc_loss), status: 'public' },
                          ]}
                        />
                      </Card>
                    </div>
                  </ChartSyncProvider>
                ),
              },
              {
                id: 'physics',
                label: '3. Interactive Optical DTOF Physics Lab',
                content: (
                  <div className="nf-tab-body nf-stack">
                    <div className="nf-physics-bar">
                      <Badge kind={apiOnline ? 'current' : 'hold'}>
                        {apiOnline ? 'Live FastAPI Physics Engine Connected' : 'Serverless Analytical Physics Mode'}
                      </Badge>
                      <span className="nf-muted">
                        Adjust source-detector separation ρ and tissue optics to inspect photon time-of-flight depth separation.
                      </span>
                    </div>

                    <div className="nf-grid-2">
                      <Card kicker="Optical Parameters" title="TD-fNIRS Diffusion Simulator Controls">
                        <div className="nf-sliders">
                          <label className="nf-slider-row">
                            <span>Source-Detector Separation ρ: <strong>{rhoMm} mm</strong></span>
                            <input
                              type="range"
                              min={10}
                              max={45}
                              step={1}
                              value={rhoMm}
                              onChange={(e) => setRhoMm(Number(e.target.value))}
                            />
                          </label>
                          <label className="nf-slider-row">
                            <span>Tissue Absorption μₐ: <strong>{muA.toFixed(3)} mm⁻¹</strong></span>
                            <input
                              type="range"
                              min={0.005}
                              max={0.03}
                              step={0.001}
                              value={muA}
                              onChange={(e) => setMuA(Number(e.target.value))}
                            />
                          </label>
                          <label className="nf-slider-row">
                            <span>Reduced Scattering μₛ′: <strong>{muSPrime.toFixed(2)} mm⁻¹</strong></span>
                            <input
                              type="range"
                              min={0.5}
                              max={1.8}
                              step={0.05}
                              value={muSPrime}
                              onChange={(e) => setMuSPrime(Number(e.target.value))}
                            />
                          </label>
                        </div>

                        <div className="nf-kpi-inline">
                          <KeyFigure
                            size="sm"
                            value={`${liveDtof.m1_ps} ps`}
                            tag={<StatusTag kind="reading">Mean ToF m₁</StatusTag>}
                          >
                            Mean photon arrival time at ρ = {rhoMm} mm (vs. {shallowRef.m1_ps} ps at 10 mm shallow).
                          </KeyFigure>
                          <KeyFigure
                            size="sm"
                            value={`${liveDtof.std_ps} ps`}
                            tag={<StatusTag kind="reading">√m₂ Spread</StatusTag>}
                          >
                            Temporal dispersion (higher variance = deeper cortical sampling).
                          </KeyFigure>
                        </div>
                      </Card>

                      <Card kicker="Photon Distribution of Time of Flight" title={`DTOF Curve: 10 mm Shallow vs. ${rhoMm} mm Deep`}>
                        <LineChart
                          title="Normalized photon arrival density vs. picosecond time of flight"
                          unit="×10⁻³ ps⁻¹"
                          x={liveDtof.time_ps.map((t) => `${t}ps`)}
                          xLabelEvery={8}
                          exportable
                          xTitle="Time of Flight (ps)"
                          doesNotShow="Instrument Response Function (IRF) ringing tail beyond 3.5 ns."
                          series={[
                            {
                              key: 'deep',
                              label: `${rhoMm} mm Deep (m₁=${liveDtof.m1_ps} ps)`,
                              values: liveDtof.dtof.map((v) => Number((v * 1000).toFixed(3))),
                              status: 'reading',
                            },
                            {
                              key: 'shallow',
                              label: `10 mm Shallow (m₁=${shallowRef.m1_ps} ps)`,
                              values: shallowRef.dtof.map((v) => Number((v * 1000).toFixed(3))),
                              status: 'public',
                            },
                          ]}
                        />
                      </Card>
                    </div>
                  </div>
                ),
              },
              {
                id: 'real-data',
                label: '4. Real Kernel Flow 2 Data & Portfolio OS',
                content: (
                  <div className="nf-tab-body nf-stack">
                    <Card kicker="OpenNeuro Public S3 Corpus" title="2.23 GB of Real Human Kernel Flow 2 Recordings Ingested">
                      <Table<RecordingRow>
                        caption="Downloaded and verified OpenNeuro Kernel Flow 2 .snirf recordings"
                        showCaption
                        rows={recordingRows}
                        rowKey={(r) => r.id}
                        columns={[
                          { key: 'dataset', header: 'Dataset', primary: true, tone: 'label' },
                          { key: 'filename', header: 'SNIRF Recording', tone: 'body' },
                          { key: 'task', header: 'Task / Visit', tone: 'label' },
                          { key: 'channels', header: 'Raw Channels', align: 'end', tone: 'number', sortValue: (r) => r.channels },
                          { key: 'timepoints', header: 'Timepoints', align: 'end', tone: 'number', sortValue: (r) => r.timepoints },
                          { key: 'sizeMb', header: 'Size (MB)', align: 'end', tone: 'number', sortValue: (r) => r.sizeMb },
                        ]}
                      />
                    </Card>

                    <Card kicker="Real Human Pretraining Curve" title="OpenNeuro ds005927 Masked Time-Freq Recon Loss (15 Epochs)">
                      <LineChart
                        title="Self-supervised pretraining directly on real human Kernel Flow 2 HbO/HbR windows"
                        unit=""
                        x={REAL_BENCH.pretrain_history.map((p) => `E${p.epoch}`)}
                        min={0.5}
                        max={1.6}
                        skipZero="Starts at 0.50"
                        exportable
                        xTitle="Epoch"
                        series={[
                          {
                            key: 'real-recon',
                            label: 'ds005927 Masked Recon',
                            values: REAL_BENCH.pretrain_history.map((p) => p.recon_loss),
                            status: 'public',
                          },
                        ]}
                      />
                    </Card>
                  </div>
                ),
              },
              {
                id: 'inference',
                label: '5. Live SNIRF Inference & Scaling Laws',
                content: <InferenceAndScalingTab />,
              },
              {
                id: 'operator',
                label: '6. Live Operator Console & Ablation',
                content: <LiveOperatorConsole />,
              },
              {
                id: 'clinical',
                label: '7. Clinical Trial Enrichment Lab',
                content: <ClinicalTrialTab />,
              },
            ]}
          />
        </section>
          </>
        )}

        <section className="nf-section" id="boundary">
          <BoundaryNote>
            <strong>Scientific Boundary &amp; Provenance:</strong> All benchmarks enforce strict subject-disjoint or
            chronological block-disjoint splits. Synthetic simultaneous EEG+TD-fNIRS experiments validate the
            mathematical Trait/State disentanglement and HRF alignment mechanics; real human metrics come directly from
            OpenNeuro <code>ds005927</code> (394.7 MB) and <code>ds006545</code> (1.84 GB).
          </BoundaryNote>
          <ProvenanceLine
            repo="neuro-foundation-platform"
            commit="788f059"
            date="7 Dec 2026"
            rule
          >
            UI: @mehtama1234/signal-desk-ui v0.3.0 · OpenNeuro ds005927 &amp; ds006545 · 8/8 Pytest Passing
          </ProvenanceLine>
        </section>
      </main>
    </div>
  );
}
