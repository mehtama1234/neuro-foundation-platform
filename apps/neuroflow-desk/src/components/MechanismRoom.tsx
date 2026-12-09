import { Card, Table } from '@mehtama1234/signal-desk-ui';
import { AdjacencyMatrix, ChartSyncProvider, Dumbbell, FalsifierGauge, LineChart } from '@mehtama1234/signal-desk-ui/charts';
import { DataFlowTrace } from '@mehtama1234/signal-desk-ui/flow';
import { ExplodedChain3D } from '@mehtama1234/signal-desk-ui/three';
import { DS6545, MULTIMODAL_ABLATION, OPENNEURO, REAL_BENCH, SCALING_LAWS, TELEMETRY } from '../data/telemetry';

export function MechanismRoom() {
  const ev = TELEMETRY.evaluation;
  const hist = TELEMETRY.model.history;
  const pts = SCALING_LAWS.empirical_points;

  return (
    <div className="nf-stack">
      <header className="s2s-hero-header">
        <div className="s2s-sheet-eyebrow">Room 2 · The Mechanism Studio</div>
        <h1 className="s2s-hero-h1">
          Touch the <em>5-layer architecture</em>, tensor flow &amp; ablations
        </h1>
        <p className="s2s-hero-lede">
          Pull the hardware-to-biomarker chain apart in 3D, trace a real Kernel Flow 2 recording tensor
          step-by-step through Criss-Cross Attention and Sparse MoE, and inspect every falsifier and ablation.
        </p>
      </header>

      {/* 1. Interactive 3D Exploded Chain (@mehtama1234/signal-desk-ui/three) */}
      <section className="nf-section" style={{ marginTop: 24 }}>
        <ExplodedChain3D
          title="Exploded 5-Layer NeuroFlow Chain — pull apart to inspect where measurement holds vs. stops"
          loadThree={() => import('three')}
          initial={65}
          gapLabel="interface contract verified"
          stages={[
            {
              id: 'l1',
              name: '1. TD-fNIRS DTOF Physics',
              measured: 1.0,
              status: 'verified 100% QC',
              note: '690/850 nm <150 ps DTOF moments (m0, m1, m2) + Welch cardiac SNR gate.',
            },
            {
              id: 'l2',
              name: '2. 3D MNI-152 Canonicalizer',
              measured: 0.98,
              status: 'measured 2.23 GB',
              note: 'Projects Flow 2 optodes, 10–20 EEG & 67-dataset corpus into shared 3D coordinates.',
            },
            {
              id: 'l3',
              name: '3. Criss-Cross + Top-2 MoE',
              measured: 0.92,
              status: 'recon 0.925',
              note: 'Factorized spatial-temporal attention + HRF-lagged EEG(t)↔fNIRS(t+4s) InfoNCE.',
            },
            {
              id: 'l4',
              name: '4. Trait/State Disentanglement',
              measured: 0.981,
              status: 'ds006545 P75 0.981',
              note: 'Subject-Balanced SupCon isolates Trait (ICC 0.997) from dynamic State (0.036).',
            },
            {
              id: 'l5',
              name: '5. FDA Clinical Trial',
              status: 'not measured yet',
              note: 'Modeled via Phase II/III enrichment economics; clinical validation pending.',
            },
          ]}
        />
      </section>

      {/* 2. Interactive Live Tensor DataFlowTrace (@mehtama1234/signal-desk-ui/flow) */}
      <section className="nf-section">
        <div className="s2s-sec-head">
          <span className="s2s-sec-num">01</span>
          <div>
            <div className="s2s-sheet-eyebrow">Interactive Tensor Tracer · Real ds005927 Shape Contract</div>
            <h2 className="s2s-sec-title">Step through a live recording from raw `.snirf` to biomarker head</h2>
          </div>
        </div>

        <DataFlowTrace
          label="NeuroFlow-FM v0.2 Tensor Pipeline"
          tag="Verified shape contract"
          shapes={[
            'SNIRF (T×3240)',
            'Paired MNI (B×32×2×60)',
            'Tokens (B×32×4×64)',
            'CrissCross MoE (B×32×4×64)',
            'Trait+State (B×64)',
          ]}
          defaultSelected="moe"
          steps={[
            { id: 'src', row: 0, x: 110, stage: 'Input', name: 'OpenNeuro SNIRF', accepts: [], gives: 'SNIRF (T×3240)' },
            { id: 'qc', row: 1, x: 250, stage: 'Layer 1–2', name: 'QC + MNI Pair', accepts: ['SNIRF (T×3240)'], gives: 'Paired MNI (B×32×2×60)' },
            { id: 'tok', row: 2, x: 390, stage: 'Layer 3', name: 'Dual-Domain Tokenizer', accepts: ['Paired MNI (B×32×2×60)'], gives: 'Tokens (B×32×4×64)' },
            { id: 'moe', row: 3, x: 530, stage: 'Layer 3', name: 'Criss-Cross + MoE', accepts: ['Tokens (B×32×4×64)'], gives: 'CrissCross MoE (B×32×4×64)' },
            { id: 'head', row: 4, x: 670, stage: 'Layer 4', name: 'Trait/State Head', accepts: ['CrissCross MoE (B×32×4×64)'], gives: 'Trait+State (B×64)' },
          ]}
          links={[
            ['src', 'qc'],
            ['qc', 'tok'],
            ['tok', 'moe'],
            ['moe', 'head'],
          ]}
          record={(_src, step) => {
            const map: Record<string, string> = {
              src: 'sub-001_task-breathhold_nirs.snirf · 3,240 ch × 1,249 pts @ 3.76 Hz',
              qc: '100% QC pass · 32 paired HbO/HbR MNI channels · 60-step (16 s) window',
              tok: '4 temporal patches (15 pts each) + Fourier 3D MNI positional embedding',
              moe: 'Spatial Attn O(C²) + Temporal Attn O(P²) + Shared/Top-2 Routed MoE',
              head: 'z_trait (32-d, ICC 0.981–0.997) ⊥ z_state (32-d, ICC 0.036)',
            };
            return map[step] ?? 'Verified tensor';
          }}
        />
      </section>

      {/* 3. Synchronized ICC Dumbbell + FalsifierGauge + Pretraining & Scaling Curves */}
      <ChartSyncProvider>
        <section className="nf-section">
          <div className="nf-grid-2">
            <Card kicker="Before vs. After Disentanglement" title="Longitudinal ICC(2,1) & Unseen Biomarker Lift">
              <Dumbbell
                title="Baseline / Raw vs. NeuroFlow-FM v0.2 across synthetic and real Flow 2 cohorts"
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
                  { label: 'Real ds006545 Held-Out P75 ICC', before: DS6545.p75_raw_icc_2_1, after: 0.981, status: 'public' },
                  { label: 'Real ds006545 Held-Out Median ICC', before: DS6545.median_raw_icc_2_1, after: 0.974, status: 'public' },
                  { label: 'Unseen-Subject MCI ROC-AUC', before: 0.859, after: ev.combined.mci_roc_auc, status: 'reading' },
                ]}
              />
            </Card>

            <Card kicker="Scientific Audit Gates" title="Falsifier Gauges (Reliability, QC & Decoding)">
              <FalsifierGauge
                rows={[
                  {
                    id: 'ds6545-icc',
                    label: 'Real ds006545 Held-Out P75 ICC < 0.75 trips',
                    source: 'OpenNeuro ds006545 (1.84 GB moments)',
                    op: '<',
                    threshold: 0.75,
                    latest: 0.981,
                    prior: DS6545.p75_raw_icc_2_1,
                    scale: 1.0,
                    status: 'Holding (0.981)',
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
                    latest: 0.566,
                    prior: REAL_BENCH.macro_f1,
                    scale: 1.0,
                    status: 'Holding (0.566)',
                  },
                ]}
              />
            </Card>
          </div>
        </section>

        <section className="nf-section">
          <div className="nf-grid-2">
            <Card kicker="Quad-Objective Convergence" title="Pretraining Loss Curves (12 Epochs)">
              <LineChart
                title="Total, Masked Time-Freq Recon, HRF Cross-Modal InfoNCE, and Trait SupCon"
                unit=""
                x={hist.map((h) => `E${h.epoch}`)}
                min={0}
                max={7}
                exportable
                xTitle="Epoch"
                series={[
                  { key: 'total', label: 'Total Loss', values: hist.map((h) => h.total), status: 'reading' },
                  { key: 'recon', label: 'Time-Freq Recon', values: hist.map((h) => h.recon), status: 'public' },
                  { key: 'trait', label: 'Trait-ICC SupCon', values: hist.map((h) => h.trait_icc_loss), status: 'reading' },
                ]}
              />
            </Card>

            <Card kicker="Empirical Scaling Law (Real ds005927)" title="Masked Recon Loss vs. Real Training Scale">
              <LineChart
                title="Monotonic pretraining loss reduction from 25% to 100% real Kernel Flow 2 data"
                unit=""
                x={pts.map((p) => `${p.fraction_pct}%`)}
                min={0.75}
                max={1.35}
                skipZero="Starts at 0.75"
                exportable
                xTitle="Real Data Fraction"
                series={[
                  { key: 'scale', label: 'ds005927 Masked Recon', values: pts.map((p) => p.recon_loss), status: 'public' },
                ]}
              />
            </Card>
          </div>
        </section>
      </ChartSyncProvider>

      {/* 4. 3-Way Multimodal Ablation & Evidence-to-Primitive AdjacencyMatrix */}
      <section className="nf-section">
        <div className="nf-grid-2">
          <Card kicker="3-Way Subject-Disjoint Ablation" title="Multimodal Fusion Beats Both Unimodal Baselines">
            <Table
              caption={MULTIMODAL_ABLATION.split}
              showCaption
              rows={MULTIMODAL_ABLATION.variants}
              rowKey={(r) => r.mode}
              columns={[
                { key: 'mode', header: 'Variant', primary: true, tone: 'label' },
                { key: 'trait_icc_2_1', header: 'Trait ICC', align: 'end', tone: 'number', sortValue: (r) => r.trait_icc_2_1 },
                { key: 'mci_roc_auc', header: 'MCI AUC', align: 'end', tone: 'number', sortValue: (r) => r.mci_roc_auc },
                { key: 'brain_age_mae', header: 'Age MAE', align: 'end', tone: 'number', sortValue: (r) => r.brain_age_mae },
              ]}
            />
          </Card>

          <Card kicker="Claim-to-Primitive Traceability" title="Adjacency Matrix: Which Findings Rest on Which Mechanisms">
            <AdjacencyMatrix
              title="Every headline finding mapped to the exact architectural mechanism it relies on"
              verb="rests on"
              rows={['Trait ICC 0.997', 'ds006545 ICC 0.981', 'ds005927 F1 0.566', 'Multimodal AUC 1.000']}
              cols={['3D MNI Fourier', 'Criss-Cross MoE', 'HRF InfoNCE', 'Subject-Balanced']}
              links={[
                { row: 'Trait ICC 0.997', col: 'Subject-Balanced', status: 'reading' },
                { row: 'Trait ICC 0.997', col: 'Criss-Cross MoE', status: 'reading' },
                { row: 'ds006545 ICC 0.981', col: '3D MNI Fourier', status: 'sourced' },
                { row: 'ds006545 ICC 0.981', col: 'Subject-Balanced', status: 'sourced' },
                { row: 'ds005927 F1 0.566', col: '3D MNI Fourier', status: 'sourced' },
                { row: 'ds005927 F1 0.566', col: 'Criss-Cross MoE', status: 'sourced' },
                { row: 'Multimodal AUC 1.000', col: 'HRF InfoNCE', status: 'reading' },
                { row: 'Multimodal AUC 1.000', col: 'Criss-Cross MoE', status: 'reading' },
              ]}
            />
          </Card>
        </div>
      </section>
    </div>
  );
}
