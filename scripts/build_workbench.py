"""Compile Layer 5 self-contained Interactive Cortical Telemetry & Scaling Workbench (`dashboard/index.html`)."""

from __future__ import annotations

import json
from pathlib import Path


HTML_TEMPLATE = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>NeuroFlow Platform — Layer 5 Cortical Telemetry & Scaling Workbench</title>
<style>
  :root {
    --bg: #070b14;
    --panel: #0f172a;
    --panel-border: #1e293b;
    --text: #e2e8f0;
    --muted: #94a3b8;
    --cyan: #38bdf8;
    --emerald: #34d399;
    --violet: #a78bfa;
    --amber: #fbbf24;
    --rose: #fb7185;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: radial-gradient(circle at top right, #0f1d38 0%, var(--bg) 55%);
    color: var(--text);
    padding: 24px;
    line-height: 1.5;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    border-bottom: 1px solid var(--panel-border);
    padding-bottom: 16px;
    margin-bottom: 24px;
    flex-wrap: wrap;
    gap: 12px;
  }
  h1 { font-size: 1.6rem; font-weight: 700; letter-spacing: -0.02em; }
  .subtitle { color: var(--muted); font-size: 0.9rem; margin-top: 4px; }
  .badge {
    background: rgba(56, 189, 248, 0.14);
    border: 1px solid rgba(56, 189, 248, 0.35);
    color: var(--cyan);
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 600;
  }
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 16px;
    margin-bottom: 24px;
  }
  .kpi {
    background: var(--panel);
    border: 1px solid var(--panel-border);
    border-radius: 12px;
    padding: 16px 18px;
  }
  .kpi-label { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
  .kpi-val { font-size: 1.75rem; font-weight: 700; margin-top: 6px; }
  .kpi-sub { font-size: 0.8rem; color: var(--muted); margin-top: 4px; }
  .grid-2 {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(460px, 1fr));
    gap: 20px;
    margin-bottom: 20px;
  }
  .card {
    background: var(--panel);
    border: 1px solid var(--panel-border);
    border-radius: 14px;
    padding: 20px;
  }
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 14px;
    gap: 10px;
    flex-wrap: wrap;
  }
  .card-title { font-size: 1.02rem; font-weight: 600; }
  .controls { display: flex; gap: 6px; flex-wrap: wrap; }
  button {
    background: #1e293b;
    color: var(--text);
    border: 1px solid #334155;
    border-radius: 8px;
    padding: 5px 10px;
    font-size: 0.78rem;
    cursor: pointer;
    transition: all 0.15s;
  }
  button:hover { border-color: var(--cyan); }
  button.active { background: rgba(56, 189, 248, 0.22); border-color: var(--cyan); color: #fff; }
  canvas { width: 100%; height: 320px; display: block; border-radius: 8px; background: #090f1d; }
  .legend { display: flex; gap: 16px; margin-top: 10px; font-size: 0.8rem; color: var(--muted); flex-wrap: wrap; }
  .dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; vertical-align: middle; }
  .meta-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; margin-top: 8px; }
  .meta-table td { padding: 8px 6px; border-bottom: 1px solid #1e293b; }
  .meta-table td:first-child { color: var(--muted); }
  .meta-table td:last-child { text-align: right; font-weight: 600; }
</style>
</head>
<body>
  <header>
    <div>
      <h1>NeuroFlow Platform — Cortical Telemetry &amp; Scaling Workbench</h1>
      <div class="subtitle">First-Principles Multimodal TD-fNIRS + EEG Foundation Model (Layer 5 Interactive Inspector)</div>
    </div>
    <div class="badge" id="modelBadge">NeuroFlow-FM v0.2</div>
  </header>

  <section class="kpi-grid" id="kpiGrid"></section>

  <section class="grid-2">
    <div class="card">
      <div class="card-header">
        <div class="card-title">3D MNI Cortical Sensor &amp; Attribution Viewer (Drag to Rotate)</div>
        <div class="controls">
          <button class="active" data-mode="both">EEG + TD-fNIRS</button>
          <button data-mode="fnirs">TD-fNIRS Only</button>
          <button data-mode="eeg">EEG Only</button>
          <button data-mode="openneuro" id="btnOpenNeuro">Real Kernel Flow 2</button>
        </div>
      </div>
      <canvas id="brainCanvas" width="600" height="320"></canvas>
      <div class="legend">
        <span><i class="dot" style="background:var(--cyan)"></i>TD-fNIRS Optodes (size = spatial attention)</span>
        <span><i class="dot" style="background:var(--violet)"></i>EEG Electrodes (size = spatial attention)</span>
        <span><i class="dot" style="background:var(--emerald)"></i>Real OpenNeuro Flow 2 Channels</span>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="card-title">Quad-Objective Self-Supervised Pretraining Convergence</div>
      </div>
      <canvas id="lossCanvas" width="600" height="320"></canvas>
      <div class="legend">
        <span><i class="dot" style="background:var(--cyan)"></i>Total Loss</span>
        <span><i class="dot" style="background:var(--amber)"></i>Masked Time-Freq Recon</span>
        <span><i class="dot" style="background:var(--violet)"></i>HRF Cross-Modal InfoNCE</span>
        <span><i class="dot" style="background:var(--emerald)"></i>Trait-ICC Disentanglement</span>
      </div>
    </div>
  </section>

  <section class="grid-2">
    <div class="card">
      <div class="card-header">
        <div class="card-title">TD-fNIRS DTOF Depth Separation (10 mm Shallow vs. 30 mm Deep)</div>
      </div>
      <canvas id="dtofCanvas" width="600" height="300"></canvas>
      <div class="legend" id="dtofLegend"></div>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="card-title">Real OpenNeuro Kernel Flow 2 Recording &amp; Trait/State Disentanglement</div>
      </div>
      <table class="meta-table" id="realDataTable"></table>
    </div>
  </section>

<script>
const TELEMETRY = __TELEMETRY_JSON__;
const OPENNEURO = __OPENNEURO_JSON__;
const REAL_BENCH = __REAL_BENCH_JSON__;
const DS6545 = __DS6545_JSON__;

// 1. Populate KPI Strip
const ev = TELEMETRY.evaluation;
document.getElementById('modelBadge').textContent = `${TELEMETRY.model.version} · ${TELEMETRY.model.n_params.toLocaleString()} params`;

const kpis = [
  {
    label: 'Trait Subspace ICC(2,1)',
    val: ev.trait_subspace.icc_2_1.toFixed(3),
    sub: `Up from v0.1 baseline (${ev.v01_baseline_icc.toFixed(3)})`,
    color: 'var(--emerald)'
  },
  {
    label: 'MCI ROC-AUC (Unseen Subjects)',
    val: ev.combined.mci_roc_auc.toFixed(3),
    sub: `Trait: ${ev.trait_subspace.mci_roc_auc.toFixed(3)} · State: ${ev.state_subspace.mci_roc_auc.toFixed(3)}`,
    color: 'var(--cyan)'
  },
  {
    label: 'Brain-Age MAE (Unseen Subjects)',
    val: `${ev.combined.brain_age_mae.toFixed(2)} yrs`,
    sub: `Trait subspace: ${ev.trait_subspace.brain_age_mae.toFixed(2)} yrs`,
    color: 'var(--violet)'
  },
  {
    label: 'Real OpenNeuro Kernel Flow 2',
    val: OPENNEURO ? `${OPENNEURO.qc_pass_rate_pct}% QC` : 'Offline',
    sub: OPENNEURO ? `${OPENNEURO.dataset_id} · ${OPENNEURO.n_channels_total} ch @ ${OPENNEURO.sampling_rate_hz} Hz` : 'Run fetch_openneuro_flow2.py',
    color: 'var(--amber)'
  }
];

const kpiGrid = document.getElementById('kpiGrid');
kpis.forEach(k => {
  const el = document.createElement('div');
  el.className = 'kpi';
  el.innerHTML = `<div class="kpi-label">${k.label}</div><div class="kpi-val" style="color:${k.color}">${k.val}</div><div class="kpi-sub">${k.sub}</div>`;
  kpiGrid.appendChild(el);
});

// 2. Interactive 3D MNI Cortical Viewer
const brainCanvas = document.getElementById('brainCanvas');
const bctx = brainCanvas.getContext('2d');
let yaw = 0.55, pitch = 0.35, dragging = false, lastX = 0, lastY = 0;
let viewMode = 'both';

if (!OPENNEURO) document.getElementById('btnOpenNeuro').style.display = 'none';

document.querySelectorAll('.controls button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.controls button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    viewMode = btn.dataset.mode;
    drawBrain();
  });
});

brainCanvas.addEventListener('mousedown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
window.addEventListener('mouseup', () => dragging = false);
window.addEventListener('mousemove', e => {
  if (!dragging) return;
  yaw += (e.clientX - lastX) * 0.008;
  pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - lastY) * 0.008));
  lastX = e.clientX; lastY = e.clientY;
  drawBrain();
});

function project3D(x, y, z, w, h, scale = 1.65) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = x * cy - y * sy;
  const y1 = x * sy + y * cy;
  const y2 = y1 * cp - z * sp;
  const z2 = y1 * sp + z * cp;
  const persp = 360 / (360 - y2);
  return { sx: w / 2 + x1 * scale * persp, sy: h / 2 - z2 * scale * persp, depth: y2 };
}

function drawBrain() {
  const w = brainCanvas.width, h = brainCanvas.height;
  bctx.clearRect(0, 0, w, h);

  // Subtle cortical wireframe ellipsoid
  bctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  bctx.lineWidth = 1;
  for (let lat = -40; lat <= 70; lat += 25) {
    bctx.beginPath();
    for (let a = 0; a <= 64; a++) {
      const th = (a / 64) * Math.PI * 2;
      const r = Math.sqrt(Math.max(0, 1 - Math.pow((lat - 10) / 80, 2))) * 76;
      const p = project3D(r * Math.cos(th), r * 1.1 * Math.sin(th) - 10, lat, w, h);
      if (a === 0) bctx.moveTo(p.sx, p.sy); else bctx.lineTo(p.sx, p.sy);
    }
    bctx.stroke();
  }

  const pts = [];
  const cm = TELEMETRY.cortical_map;
  if (viewMode === 'both' || viewMode === 'fnirs') {
    const maxA = Math.max(...cm.fnirs_attribution, 1e-6);
    cm.fnirs_coords_mm.forEach((c, i) => {
      pts.push({ c, color: '#38bdf8', r: 4 + 6 * (cm.fnirs_attribution[i] / maxA) });
    });
  }
  if (viewMode === 'both' || viewMode === 'eeg') {
    const maxA = Math.max(...cm.eeg_attribution, 1e-6);
    cm.eeg_coords_mm.forEach((c, i) => {
      pts.push({ c, color: '#a78bfa', r: 4 + 6 * (cm.eeg_attribution[i] / maxA) });
    });
  }
  if (viewMode === 'openneuro' && OPENNEURO && OPENNEURO.coords_sample_mni) {
    const coords = OPENNEURO.coords_sample_mni;
    const maxAbs = Math.max(...coords.flat().map(Math.abs), 1e-6);
    const mult = maxAbs < 2.0 ? 75.0 / maxAbs : 1.0; // auto-scale meters -> mm if needed
    coords.forEach((c, i) => {
      const snr = OPENNEURO.cardiac_snr_sample_db[i] ?? 0;
      const r = Math.max(3.5, Math.min(9, 4 + snr * 0.2));
      pts.push({ c: [c[0] * mult, c[1] * mult, c[2] * mult], color: '#34d399', r });
    });
  }

  const projected = pts.map(p => ({ ...p, proj: project3D(p.c[0], p.c[1], p.c[2], w, h) }));
  projected.sort((a, b) => a.proj.depth - b.proj.depth);
  projected.forEach(p => {
    const alpha = 0.45 + 0.55 * Math.max(0, Math.min(1, (p.proj.depth + 90) / 180));
    bctx.beginPath();
    bctx.arc(p.proj.sx, p.proj.sy, p.r, 0, Math.PI * 2);
    bctx.fillStyle = p.color;
    bctx.globalAlpha = alpha;
    bctx.fill();
    bctx.globalAlpha = 1;
  });
}
drawBrain();

// 3. Helper for clean 2D line plots
function drawLineChart(canvasId, xVals, seriesList, xLabel, yLabel) {
  const cv = document.getElementById(canvasId);
  const ctx = cv.getContext('2d');
  const w = cv.width, h = cv.height;
  const pad = { l: 50, r: 20, t: 20, b: 36 };
  ctx.clearRect(0, 0, w, h);

  const allY = seriesList.flatMap(s => s.y);
  const yMin = Math.min(...allY), yMax = Math.max(...allY);
  const xMin = Math.min(...xVals), xMax = Math.max(...xVals);

  const tx = x => pad.l + ((x - xMin) / (xMax - xMin || 1)) * (w - pad.l - pad.r);
  const ty = y => h - pad.b - ((y - yMin) / (yMax - yMin || 1)) * (h - pad.t - pad.b);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (i / 4) * (h - pad.t - pad.b);
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
    const val = yMax - (i / 4) * (yMax - yMin);
    ctx.fillStyle = '#94a3b8'; ctx.font = '11px sans-serif';
    ctx.fillText(val.toFixed(2), 6, y + 4);
  }

  seriesList.forEach(s => {
    ctx.beginPath();
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2.4;
    s.y.forEach((yv, i) => {
      const px = tx(xVals[i]), py = ty(yv);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke();
  });

  ctx.fillStyle = '#94a3b8'; ctx.font = '11px sans-serif';
  ctx.fillText(xLabel, w / 2 - 30, h - 8);
}

const hist = TELEMETRY.model.history;
drawLineChart('lossCanvas', hist.map(r => r.epoch), [
  { y: hist.map(r => r.total), color: '#38bdf8' },
  { y: hist.map(r => r.recon), color: '#fbbf24' },
  { y: hist.map(r => r.hrf_xmodal), color: '#a78bfa' },
  { y: hist.map(r => r.trait_icc_loss), color: '#34d399' }
], 'Pretraining Epoch', 'Loss');

const ph = TELEMETRY.physics;
drawLineChart('dtofCanvas', ph.time_ps, [
  { y: ph.dtof_10mm, color: '#fbbf24' },
  { y: ph.dtof_30mm, color: '#38bdf8' }
], 'Photon Time of Flight (ps)', 'Density');

document.getElementById('dtofLegend').innerHTML =
  `<span><i class="dot" style="background:var(--amber)"></i>10 mm Shallow (m1 = ${ph.m1_10mm_ps} ps)</span>` +
  `<span><i class="dot" style="background:var(--cyan)"></i>30 mm Deep Cortical (m1 = ${ph.m1_30mm_ps} ps)</span>` +
  `<span>690/850 nm Inversion: ΔHbO = +${ph.hbo_uM} μM, ΔHbR = ${ph.hbr_uM} μM</span>`;

// 4. Populate Real OpenNeuro & Disentanglement Summary Table
const rows = [
  ['Trait Subspace ICC(2,1) vs. State Subspace ICC(2,1)', `${ev.trait_subspace.icc_2_1.toFixed(3)}  vs.  ${ev.state_subspace.icc_2_1.toFixed(3)}`],
  ['Trait vs. v0.1 Baseline ICC(2,1) Improvement', `+${(ev.trait_subspace.icc_2_1 - ev.v01_baseline_icc).toFixed(3)}`],
  ['Subject-Disjoint MCI Linear-Probe ROC-AUC', ev.combined.mci_roc_auc.toFixed(3)],
  ['Subject-Disjoint Brain-Age MAE', `${ev.combined.brain_age_mae.toFixed(2)} years`],
];
if (OPENNEURO) {
  rows.push(
    ['OpenNeuro Real Dataset', `${OPENNEURO.dataset_id} (${OPENNEURO.filename})`],
    ['Real Recording Dimensions', `${OPENNEURO.n_channels_total} channels × ${OPENNEURO.n_timepoints} timepoints (${OPENNEURO.duration_sec}s @ ${OPENNEURO.sampling_rate_hz} Hz)`],
    ['Real Optical Wavelengths', `${OPENNEURO.unique_wavelengths_nm.join(' nm, ')} nm`],
    ['Real Physics QC Pass Rate & Cardiac SNR', `${OPENNEURO.qc_pass_rate_pct}% pass · ${OPENNEURO.median_cardiac_snr_db} dB median`]
  );
}
if (REAL_BENCH) {
  rows.push(
    ['Real Flow 2 (`ds005927`) Pretraining (15 ep)', `Recon ${REAL_BENCH.pretrain_history[0].recon_loss} → ${REAL_BENCH.pretrain_history[REAL_BENCH.pretrain_history.length - 1].recon_loss}`],
    ['Real Human 3-Class Task Decoding (Held-out 25%)', `${REAL_BENCH.accuracy_pct}% Acc · ${REAL_BENCH.macro_f1} Macro-F1 (chance: 33.3%)`],
    ['Real Human Tasks Evaluated', REAL_BENCH.tasks.join(' · ')]
  );
}
if (DS6545) {
  rows.push(
    ['Real Longitudinal Flow 2 (`ds006545`, 1.84 GB)', `${DS6545.n_subjects} subjects × ${DS6545.visits_per_subject} visits (Time-Domain Moments)`],
    ['Real Flow 2 Cross-Visit ICC(2,1) (75th pct)', `NeuroFlow-FM ${DS6545.p75_fm_icc_2_1} vs. Raw Optical ${DS6545.p75_raw_icc_2_1}`]
  );
}
const tbl = document.getElementById('realDataTable');
rows.forEach(([k, v]) => {
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${k}</td><td>${v}</td>`;
  tbl.appendChild(tr);
});
</script>
</body>
</html>
"""


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    dash_dir = root / "dashboard"
    telem_path = dash_dir / "telemetry.json"
    openneuro_path = dash_dir / "openneuro_real_summary.json"
    real_bench_path = dash_dir / "real_flow2_benchmark.json"
    ds6545_path = dash_dir / "ds006545_reliability.json"

    if not telem_path.exists():
        raise FileNotFoundError(f"Run scripts/run_end_to_end_demo.py first to generate {telem_path}")

    telem = json.loads(telem_path.read_text(encoding="utf-8"))
    openneuro = json.loads(openneuro_path.read_text(encoding="utf-8")) if openneuro_path.exists() else None
    real_bench = json.loads(real_bench_path.read_text(encoding="utf-8")) if real_bench_path.exists() else None
    ds6545 = json.loads(ds6545_path.read_text(encoding="utf-8")) if ds6545_path.exists() else None

    html = (
        HTML_TEMPLATE.replace("__TELEMETRY_JSON__", json.dumps(telem))
        .replace("__OPENNEURO_JSON__", json.dumps(openneuro))
        .replace("__REAL_BENCH_JSON__", json.dumps(real_bench))
        .replace("__DS6545_JSON__", json.dumps(ds6545))
    )
    out_html = dash_dir / "index.html"
    out_html.write_text(html, encoding="utf-8")
    print(f"Built Layer 5 Interactive Cortical Telemetry Workbench -> {out_html}")


if __name__ == "__main__":
    main()
