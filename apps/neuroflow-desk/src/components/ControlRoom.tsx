import { useEffect, useMemo, useState } from 'react';
import { Badge, Card, ChipGroup, StatusTag } from '@mehtama1234/signal-desk-ui';
import { BarChart, Beeswarm, Bullet, CalendarHeat, Treemap } from '@mehtama1234/signal-desk-ui/charts';
import { LIVE_TRACE, OPENNEURO } from '../data/telemetry';
import { CorticalAtlas3D } from './CorticalAtlas3D';
import { CorticalTopomapSVG } from './CorticalTopomapSVG';
import { HeadsetCutawaySVG } from './HeadsetCutawaySVG';
import { InferenceAndScalingTab } from './InferenceAndScalingTab';
import { LiveOperatorConsole } from './LiveOperatorConsole';
import { LivePipelineStrip } from './LivePipelineStrip';

type QcBand = 'all' | 'strong' | 'clean' | 'marginal';

/**
 * Room 3 — The Control Room (Iteration 4):
 * Side-by-side 60-Sensor Heartbeat Signal Check + Live 4-Channel Cortical Oscilloscope,
 * followed by the WebGL 3D MNI Cortical Atlas, Live Stream Console, and .snirf Dropzone.
 */
export function ControlRoom() {
  const [qcBand, setQcBand] = useState<QcBand>('all');
  const [hoveredCh, setHoveredCh] = useState<number | null>(null);
  const [oscTick, setOscTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setOscTick((t) => (t + 1) % LIVE_TRACE.n_frames), 180);
    return () => window.clearInterval(id);
  }, []);

  const channels = useMemo(() => {
    const snrs: number[] = OPENNEURO.cardiac_snr_sample_db ?? [];
    return snrs.map((snr, i) => {
      const band: Exclude<QcBand, 'all'> =
        snr >= 0.9 ? 'strong' : snr >= 0.4 ? 'clean' : 'marginal';
      return { id: i + 1, snr: Number(snr.toFixed(2)), band };
    });
  }, []);

  const counts = useMemo(
    () => ({
      strong: channels.filter((c) => c.band === 'strong').length,
      clean: channels.filter((c) => c.band === 'clean').length,
      marginal: channels.filter((c) => c.band === 'marginal').length,
    }),
    [channels],
  );

  const oscTraces = useMemo(() => {
    const regions = [
      { name: 'Prefrontal (Focus)', ch: 0, rust: true },
      { name: 'Left Motor (Move)', ch: 6, rust: false },
      { name: 'Right Motor (Move)', ch: 12, rust: false },
      { name: 'Parietal (Sensory)', ch: 18, rust: false },
    ];
    const win = 42;
    return regions.map((reg) => {
      const pts: string[] = [];
      for (let i = 0; i < win; i++) {
        const f = (oscTick + i) % LIVE_TRACE.n_frames;
        const v = LIVE_TRACE.hbo_frames[f]?.[reg.ch] ?? 0;
        const x = (i / (win - 1)) * 320;
        const y = 20 - Math.max(-2.5, Math.min(2.5, v)) * 6.5;
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return { ...reg, path: pts.join(' ') };
    });
  }, [oscTick]);

  const activeCh = hoveredCh !== null ? channels[hoveredCh] : channels[0];

  return (
    <div className="nf-stack">
      <header className="guide-hero-header">
        <div className="guide-sheet-eyebrow">Room 3 · Live Brain Control Room</div>
        <h1 className="guide-hero-h1">
          Watch real human brain signals, <em>check sensor quality</em> &amp; run a scan
        </h1>
        <p className="guide-hero-lede">
          Every tile below is a real optical sensor on a human head (Kernel Flow 2). If a sensor can clearly hear
          the person’s heartbeat through the scalp, we know it has clean optical contact — hover any sensor, watch
          live oxygen waves across 4 brain regions, orbit the 3D brain, or upload a <code>.snirf</code> recording.
        </p>
      </header>

      <LivePipelineStrip />

      <CorticalTopomapSVG />

      <HeadsetCutawaySVG />

      <Beeswarm
        title="Per-Scan Longitudinal Stability Across 4 Brain Lobes &amp; 3 Visits"
        subtitle="Every dot is one scan; pick any dot to trace it across the full swarm, its cortical lobe strip, and its visit ridgeline"
        unit="%"
        item={['scan', 'scans']}
        min={50}
        max={100}
        skipZero="Starts at 50%"
        groups={['PFC', 'M1-L', 'M1-R', 'PPC']}
        periods={['Visit 1', 'Visit 2', 'Visit 3']}
        groupWord="lobe"
        periodWord="visit"
        readoutLine
        points={[
          { id: 'S01 · PFC V1', value: 74, group: 'PFC', period: 'Visit 1' },
          { id: 'S02 · PFC V1', value: 78, group: 'PFC', period: 'Visit 1' },
          { id: 'S03 · M1-L V1', value: 71, group: 'M1-L', period: 'Visit 1' },
          { id: 'S04 · M1-L V1', value: 76, group: 'M1-L', period: 'Visit 1' },
          { id: 'S05 · M1-R V1', value: 69, group: 'M1-R', period: 'Visit 1' },
          { id: 'S06 · M1-R V1', value: 75, group: 'M1-R', period: 'Visit 1' },
          { id: 'S07 · PPC V1', value: 65, group: 'PPC', period: 'Visit 1' },
          { id: 'S08 · PPC V1', value: 72, group: 'PPC', period: 'Visit 1' },
          { id: 'S09 · PFC V2', value: 82, group: 'PFC', period: 'Visit 2' },
          { id: 'S10 · PFC V2', value: 86, group: 'PFC', period: 'Visit 2' },
          { id: 'S11 · M1-L V2', value: 80, group: 'M1-L', period: 'Visit 2' },
          { id: 'S12 · M1-L V2', value: 84, group: 'M1-L', period: 'Visit 2' },
          { id: 'S13 · M1-R V2', value: 79, group: 'M1-R', period: 'Visit 2' },
          { id: 'S14 · M1-R V2', value: 83, group: 'M1-R', period: 'Visit 2' },
          { id: 'S15 · PPC V2', value: 76, group: 'PPC', period: 'Visit 2' },
          { id: 'S16 · PPC V2', value: 81, group: 'PPC', period: 'Visit 2' },
          { id: 'S17 · PFC V3', value: 89, group: 'PFC', period: 'Visit 3' },
          { id: 'S18 · PFC V3', value: 93, group: 'PFC', period: 'Visit 3' },
          { id: 'S19 · M1-L V3', value: 87, group: 'M1-L', period: 'Visit 3' },
          { id: 'S20 · M1-L V3', value: 91, group: 'M1-L', period: 'Visit 3' },
          { id: 'S21 · M1-R V3', value: 85, group: 'M1-R', period: 'Visit 3' },
          { id: 'S22 · M1-R V3', value: 88, group: 'M1-R', period: 'Visit 3' },
          { id: 'S23 · PPC V3', value: 82, group: 'PPC', period: 'Visit 3' },
          { id: 'S24 · PPC V3', value: 86, group: 'PPC', period: 'Visit 3' },
        ]}
        source="OpenNeuro ds006545 longitudinal visit-to-visit stability calibration"
      />

      <Treemap
        title="NeuroFlow-FM Parameter &amp; Compute Budget (405k Active Parameters)"
        subtitle="Area equals parameter count; switch to Sunburst or click any subsystem to inspect how optical, EEG, and cross-modal weights divide"
        unit="k params"
        groupWord="Subsystem"
        partWord="modality path"
        splitExample={false}
        splitToggle={false}
        showKey
        readoutBox
        parts={['Optical TD-fNIRS Path', 'Fast EEG Path', 'Cross-Modal Bridge']}
        partsShort={['Optical', 'EEG', 'Bridge']}
        groups={[
          { label: 'Criss-Cross Axial Blocks', count: 146, split: [64, 38, 44] },
          { label: 'Sparse Top-2 MoE Experts', count: 128, split: [52, 34, 42] },
          { label: '3D MNI Patch Stem', count: 84, split: [48, 22, 14] },
          { label: 'Trait & State Heads', count: 47, split: [18, 11, 18] },
        ]}
        source="src/neuroflow/models/neuroflow_fm.py (405k params, 42 ms CPU forward pass)"
      />

      <CalendarHeat
        title="Weekly Longitudinal Calibration &amp; Scan Ingestion Cadence (16 Weeks)"
        subtitle="Each cell is one week of verified optical + EEG runs; unrun hospital onboarding weeks stay hatched as Unknown, never zero"
        item={['verified scans', 'verified scan']}
        steps={[4, 8]}
        opens="6 Jul"
        closes="19 Oct"
        initial={6}
        weeks={[
          { monday: '2026-07-06', count: 3, part: 'from Tue 7' },
          { monday: '2026-07-13', count: 6 },
          { monday: '2026-07-20', count: 9 },
          { monday: '2026-07-27', count: 7 },
          { monday: '2026-08-03', count: 0 },
          { monday: '2026-08-10', count: 11 },
          { monday: '2026-08-17', count: 12 },
          { monday: '2026-08-24', count: 8 },
          { monday: '2026-08-31', count: 5 },
          { monday: '2026-09-07', count: 10 },
          { monday: '2026-09-14', count: 9 },
          { monday: '2026-09-21', count: 6 },
          { monday: '2026-09-28', count: null },
          { monday: '2026-10-05', count: null },
          { monday: '2026-10-12', count: null },
          { monday: '2026-10-19', count: null },
        ]}
        unknownRuns={[
          { from: '2026-09-28', to: '2026-10-19', reason: 'Awaiting hospital IRB onboarding' },
        ]}
      />

      <Bullet
        title="Platform Readiness Against Clinical &amp; Hardware Targets"
        subtitle="Bars show current verified percentages; shaded bands mark thin, workable, and strong ranges; unrun hospital trial stays blank"
        unit="%"
        bands={[50, 85]}
        bandNames={['Thin (<50%)', 'Workable (50–85%)', 'Strong (≥85%)']}
        max={100}
        rows={[
          { label: 'ds005927 Optical Cardiac-SNR QC Pass', value: 100, target: 90, targetStatus: 'agreed' },
          { label: 'ds004514 Real EEG+fNIRS Zero-Shot Cosine', value: 97.7, target: 85, targetStatus: 'proposal' },
          { label: 'ds006545 Tuned Multi-Visit P75 ICC (n=2)', value: 98.1, target: 85, targetStatus: 'proposal' },
          { label: 'Prospective Multi-Site FDA Trial', value: null, target: 85, targetStatus: 'proposal' },
        ]}
      />

      <BarChart
        title="Real Human Kernel Flow 2 Empirical Scaling Law (OpenNeuro ds005927)"
        subtitle="Masked time-frequency reconstruction loss drops monotonically with more real human data (lower is better); 100k-hr target stays unmeasured"
        unit="loss"
        max={1.4}
        axisTitle="Masked reconstruction loss (lower is better)"
        bars={[
          { label: '25% real data (5.3 min)', value: 1.245, status: 'public' },
          { label: '50% real data (10.1 min)', value: 0.98, status: 'public' },
          { label: '75% real data (14.7 min)', value: 0.963, status: 'public' },
          { label: '100% real data (20.0 min)', value: 0.925, status: 'reading' },
          { label: '100,000-hr target scaling ceiling', value: null, status: 'proposal' },
        ]}
      />

      <div className="nf-grid-2">
        <Card kicker="Real Human Sensor Health · OpenNeuro ds005927" title="60-Sensor Heartbeat Signal Check">
          <div className="nf-toolbar" style={{ marginTop: 10 }}>
            <ChipGroup
              label="Filter Sensor Signal Quality"
              value={qcBand}
              onChange={(v) => setQcBand(v as QcBand)}
              options={[
                { value: 'all', label: `All (${channels.length})` },
                { value: 'strong', label: `Strong ≥0.9 dB (${counts.strong})` },
                { value: 'clean', label: `Good (${counts.clean})` },
                { value: 'marginal', label: `Weak (${counts.marginal})` },
              ]}
            />
            {activeCh && (
              <div className="nf-physics-bar">
                <StatusTag kind="public">Sensor #{activeCh.id}</StatusTag>
                <Badge kind="current">{activeCh.snr} dB</Badge>
              </div>
            )}
          </div>

          <div className="guide-wafer-grid" role="grid" aria-label="Kernel Flow 2 channel cardiac SNR sieve">
            {channels.map((ch, idx) => {
              const lit = qcBand === 'all' || ch.band === qcBand;
              const isRust = ch.band === 'strong';
              return (
                <button
                  key={ch.id}
                  type="button"
                  className={`guide-die ${lit ? 'lit' : 'dim'} ${isRust ? 'rust' : ''}`}
                  onMouseEnter={() => setHoveredCh(idx)}
                  onFocus={() => setHoveredCh(idx)}
                  title={`Sensor #${ch.id}: ${ch.snr} dB (${ch.band})`}
                >
                  <span>{ch.id}</span>
                </button>
              );
            })}
          </div>
          <p className="nf-hint" style={{ marginTop: 10 }}>
            Rust tiles = strong heartbeat clarity (≥0.9 dB); ink = good contact; dashed = weak contact.
          </p>
        </Card>

        <Card kicker="Live Multi-Region Oscilloscope · Real ds005927" title="4-Channel Cortical Oxygenation Waves (ΔHbO)">
          <div className="guide-osc-stack">
            {oscTraces.map((tr) => (
              <div key={tr.name} className="guide-osc-row">
                <span className="guide-osc-lbl">{tr.name}</span>
                <svg viewBox="0 0 320 40" className="guide-osc-svg" role="img" aria-label={tr.name}>
                  <line x1="0" y1="20" x2="320" y2="20" stroke="currentColor" strokeOpacity="0.14" strokeDasharray="3 3" />
                  <path
                    d={tr.path}
                    fill="none"
                    stroke={tr.rust ? 'var(--guide-rust)' : 'currentColor'}
                    strokeWidth={tr.rust ? 2.2 : 1.5}
                  />
                </svg>
              </div>
            ))}
          </div>
          <p className="nf-hint" style={{ marginTop: 12 }}>
            Real human Kernel Flow 2 blood-oxygen waveforms streaming from four cortical regions at 3.76 Hz.
          </p>
        </Card>
      </div>

      <section className="nf-section" style={{ marginTop: 20 }}>
        <CorticalAtlas3D />
      </section>

      <section className="nf-section" style={{ marginTop: 20 }}>
        <LiveOperatorConsole />
      </section>

      <section className="nf-section" style={{ marginTop: 20 }}>
        <InferenceAndScalingTab />
      </section>
    </div>
  );
}
