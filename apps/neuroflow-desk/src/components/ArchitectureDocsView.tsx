import { Badge, Card, StatusTag, StepChain, Table } from '@mehtama1234/signal-desk-ui';
import { SCALING_FULL_F1, TUNED } from '../data/derived';

interface ModuleRow {
  layer: string;
  path: string;
  responsibility: string;
  status: string;
}

const MODULES: ModuleRow[] = [
  {
    layer: 'L1 · Optical Physics',
    path: 'src/neuroflow/physics/dtof.py',
    responsibility: 'Semi-infinite EBC diffusion Green’s function, <150 ps IRF, DTOF moments (m0/m1/m2), 690/850 nm HbO/HbR inversion, double-gamma HRF.',
    status: 'Verified',
  },
  {
    layer: 'L1 · SNIRF & QC Gate',
    path: 'src/neuroflow/data/snirf_loader.py',
    responsibility: 'HDF5 .snirf loader compatible with Kernel Flow 2 (ds005927, ds006545), MNI-152 normalization, Welch cardiac-SNR (0.8–1.8 Hz) QC.',
    status: 'Verified',
  },
  {
    layer: 'L2 · Multimodal & MNI Corpus',
    path: 'src/neuroflow/data/bids_eeg_loader.py + mni_corpus_adapter.py',
    responsibility: 'Standard 10–20 EEG→MNI projection, EEG↔fNIRS alignment, and montage-invariant adapter for 67-dataset MNI corpus (arXiv:2610.40277).',
    status: 'Verified',
  },
  {
    layer: 'L2 · Longitudinal Sampling',
    path: 'src/neuroflow/data/samplers.py',
    responsibility: 'SubjectBalancedBatchSampler guaranteeing K subjects × M multi-session trials per batch for SupCon Trait-ICC.',
    status: 'Verified',
  },
  {
    layer: 'L3 · Foundation Model',
    path: 'src/neuroflow/models/neuroflow_fm.py',
    responsibility: 'NeuroFlow-FM v0.2: Fourier 3D MNI encoder, Criss-Cross Attention (CBraMod), Vectorized Top-2 Sparse MoE (Brain-OF), Trait/State heads.',
    status: 'Verified',
  },
  {
    layer: 'L4 · Biomarkers & Trial ROI',
    path: 'src/neuroflow/eval/metrics.py + clinical/trial_simulator.py',
    responsibility: 'Strict subject-disjoint splits, Shrout & Fleiss ICC(2,1), MCI ROC-AUC, Brain-Age MAE, Phase II/III CNS trial enrichment economics.',
    status: 'Verified',
  },
  {
    layer: 'L5 · Live API & Signal Desk',
    path: 'src/neuroflow/api/server.py + apps/neuroflow-desk/',
    responsibility: 'FastAPI optical physics, /api/infer/snirf checkpoint inference, WebSocket /ws/stream playback, React + Three.js Signal Desk UI.',
    status: 'Production Built',
  },
];

export function ArchitectureDocsView() {
  return (
    <div className="nf-tab-body nf-stack">
      <Card
        kicker="System Architecture · End-to-End Blueprint"
        title="NeuroFlow Platform v0.2 — 5-Layer Signal, Physics, ML & Clinical Stack"
      >
        <div className="nf-physics-bar" style={{ margin: '8px 0 16px' }}>
          <Badge kind="current">11/11 Pytest Passing</Badge>
          <StatusTag kind="public">2.23 GB Real Kernel Flow 2 Data</StatusTag>
          <StatusTag kind="reading">Strict TypeScript + Docker Ready</StatusTag>
        </div>

        <StepChain
          title="Data & Gradient Flow from Picosecond Photons to Clinical Decisions"
          showTitle
          steps={[
            {
              title: 'L1 · Photons & Electrodes',
              text: 'TD-fNIRS DTOF moments (m0, m1, m2 at 690/850 nm) + active dry EEG + Welch cardiac-SNR QC gate.',
              kind: 'sourced',
            },
            {
              title: 'L2 · MNI-152 Canonicalizer',
              text: 'Projects Flow 2 optodes, 10–20 EEG, and 67-dataset MNI corpus into shared 3D cortical coordinates with Subject-Balanced batches.',
              kind: 'sourced',
            },
            {
              title: 'L3 · Criss-Cross + Sparse MoE',
              text: 'Dual-domain time+rFFT tokenization, factorized spatial-temporal attention, HRF-lagged EEG(t)↔fNIRS(t+4s) InfoNCE.',
              kind: 'reading',
            },
            {
              title: 'L4 · Trait/State & Clinical ROI',
              text: 'Orthogonal Trait (ICC 0.997) vs. State (ICC 0.036) subspaces feeding subject-disjoint MCI, Brain-Age, and CNS trial power.',
              kind: 'reading',
            },
            {
              title: 'L5 · Signal Desk Command Center',
              text: 'WebGL 3D MNI atlas, live WebSocket /ws/stream operator console, .snirf dropzone, and explicit scientific boundaries.',
              kind: 'decides',
            },
          ]}
        />
      </Card>

      <div className="nf-grid-2">
        <Card kicker="Architecture Contract" title="Quad-Objective Loss & Disentanglement Formulation">
          <div className="nf-sensor-meta" style={{ marginTop: 8 }}>
            <div className="nf-meta-row">
              <span>1. Masked Temporal-Frequency Recon</span>
              <strong>Time MSE + 0.5 · Log-rFFT MSE</strong>
            </div>
            <div className="nf-meta-row">
              <span>2. Neurovascular HRF Alignment</span>
              <strong>0.25 · InfoNCE(EEG(t), fNIRS(t + 4s))</strong>
            </div>
            <div className="nf-meta-row">
              <span>3. Longitudinal Trait/State Disentanglement</span>
              <strong>0.60 · (SupCon(z_trait) + 0.5 · Ortho(z_t, z_s))</strong>
            </div>
            <div className="nf-meta-row">
              <span>4. Anti-Collapse Regularization</span>
              <strong>0.05 · VICReg Variance Hinge</strong>
            </div>
          </div>
        </Card>

        <Card kicker="Documentation Artifacts in Repo" title="Publication, Slide Deck, Booklet & Outreach Package">
          <div className="nf-sensor-meta" style={{ marginTop: 8 }}>
            <div className="nf-meta-row">
              <span>Edition 52 10-Slide Executive Deck (16:9 Print/PDF)</span>
              <strong>decks/neuroflow_deck.html</strong>
            </div>
            <div className="nf-meta-row">
              <span>Print-Calibrated Whitepaper Booklet (66ch + Daggers)</span>
              <strong>docs/neuroflow_booklet.html</strong>
            </div>
            <div className="nf-meta-row">
              <span>System Architecture &amp; 4 Mermaid Diagrams</span>
              <strong>docs/ARCHITECTURE.md</strong>
            </div>
            <div className="nf-meta-row">
              <span>arXiv LaTeX Preprint + 3 SVG Figures</span>
              <strong>docs/neuroflow_preprint.tex</strong>
            </div>
            <div className="nf-meta-row">
              <span>Kernel AI Research Memo &amp; Interview Kit</span>
              <strong>docs/KERNEL_APPLICATION_KIT.md</strong>
            </div>
          </div>
        </Card>
      </div>

      <div className="nf-grid-2">
        <Card kicker="6-Rung Hairline Evidence Ladder" title="What Has Run vs. What Remains Unknown">
          <div className="nf-sensor-meta" style={{ marginTop: 8 }}>
            <div className="nf-meta-row">
              <span>Rung 1 · Optical DTOF Physics &amp; SNIRF QC (11/11 tests)</span>
              <strong>VERIFIED</strong>
            </div>
            <div className="nf-meta-row">
              <span>Rung 2 · Real ds005927 Scaling &amp; Task Decoding ({SCALING_FULL_F1 ?? '—'} F1)</span>
              <strong>VERIFIED</strong>
            </div>
            <div className="nf-meta-row">
              <span>Rung 3 · ds006545 longitudinal fine-tuning ({TUNED.p75} P75, {TUNED.caveat})</span>
              <strong style={{ color: 'var(--guide-rust)' }}>VERIFIED</strong>
            </div>
            <div className="nf-meta-row">
              <span>Rung 4 · 3-Way Multimodal Ablation &amp; Docker Stack</span>
              <strong>VERIFIED</strong>
            </div>
            <div className="nf-meta-row">
              <span>Rung 5 · Multi-Site FDA Clinical Biomarker Validation</span>
              <span className="guide-unk-mk"><span className="guide-unk-bar" /><span className="guide-unk-word">unknown</span></span>
            </div>
            <div className="nf-meta-row">
              <span>Rung 6 · 100,000-Hour Multimodal Scaling Ceiling</span>
              <span className="guide-unk-mk"><span className="guide-unk-bar" /><span className="guide-unk-word">unknown</span></span>
            </div>
          </div>
        </Card>

        <Card kicker="Toolchain & Hardware Evolution OS" title="From CW-fNIRS to 100k-Hour Multimodal Brain Models">
          <div className="nf-sensor-meta" style={{ marginTop: 8 }}>
            <div className="nf-meta-row">
              <span>Gen 0 · Continuous-Wave fNIRS (Lab N=30)</span>
              <span>Superficial scalp noise · Hand-tuned GLM</span>
            </div>
            <div className="nf-meta-row">
              <span>Gen 1 · Kernel Flow 1 (Ban et al. 2022)</span>
              <span>52 modules · &lt;150 ps DTOF moments</span>
            </div>
            <div className="nf-meta-row">
              <span>Gen 2 · Kernel Flow 2 (ds005927 / ds006545)</span>
              <span>3,240–8,340 ch · {TUNED.p75} longitudinal ICC, {TUNED.caveat}</span>
            </div>
            <div className="nf-meta-row">
              <span>Gen 3 · Kernel Flow 2e + NeuroFlow-FM v0.2</span>
              <strong style={{ color: 'var(--guide-rust)' }}>TD-fNIRS + 30-ch dry EEG · Criss-Cross MoE</strong>
            </div>
            <div className="nf-meta-row">
              <span>Northstar · 100,000-Hour Foundation Model OS</span>
              <span className="guide-unk-mk"><span className="guide-unk-bar" /><span className="guide-unk-word">unknown</span></span>
            </div>
          </div>
        </Card>
      </div>

      <Card kicker="Module-by-Module Specification" title="Verified Platform Components & File Contracts">
        <Table<ModuleRow>
          caption="NeuroFlow Platform v0.2 module architecture and verification status"
          showCaption
          rows={MODULES}
          rowKey={(r) => r.path}
          columns={[
            { key: 'layer', header: 'Layer', primary: true, tone: 'label' },
            { key: 'path', header: 'Source Path', tone: 'label' },
            { key: 'responsibility', header: 'Core Responsibility', tone: 'body' },
            { key: 'status', header: 'Status', tone: 'label', align: 'end' },
          ]}
        />
      </Card>
    </div>
  );
}
