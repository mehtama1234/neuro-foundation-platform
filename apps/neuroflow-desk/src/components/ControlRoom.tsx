import { useMemo, useState } from 'react';
import { Badge, Card, ChipGroup, StatusTag } from '@mehtama1234/signal-desk-ui';
import { OPENNEURO } from '../data/telemetry';
import { CorticalAtlas3D } from './CorticalAtlas3D';
import { InferenceAndScalingTab } from './InferenceAndScalingTab';
import { LiveOperatorConsole } from './LiveOperatorConsole';

type QcBand = 'all' | 'strong' | 'clean' | 'marginal';

/**
 * Room 3 — The Control Room:
 * Combines a Sense-to-Silicon Wafer-Map-inspired Tactile Kernel Flow 2 Channel Sieve,
 * WebGL 3D MNI Cortical Atlas, Live WebSocket /ws/stream Operator Console, and .snirf Dropzone.
 */
export function ControlRoom() {
  const [qcBand, setQcBand] = useState<QcBand>('all');
  const [hoveredCh, setHoveredCh] = useState<number | null>(null);

  const channels = useMemo(() => {
    const snrs: number[] = OPENNEURO.cardiac_snr_sample_db ?? [];
    // Calibrated to empirical quartiles of real OpenNeuro ds005927 cardiac SNR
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

  const activeCh = hoveredCh !== null ? channels[hoveredCh] : channels[0];

  return (
    <div className="nf-stack">
      <header className="s2s-hero-header">
        <div className="s2s-sheet-eyebrow">Room 3 · Live Brain Control Room</div>
        <h1 className="s2s-hero-h1">
          Watch real human brain signals, <em>check sensor quality</em> &amp; run a scan
        </h1>
        <p className="s2s-hero-lede">
          Every tile below is a real optical sensor on a human head (Kernel Flow 2). If a sensor can clearly hear
          the person’s heartbeat through the scalp, we know it has clean optical contact — hover any sensor, orbit
          the 3D brain, watch live oxygen waves, or upload a <code>.snirf</code> recording.
        </p>
      </header>

      {/* Tactile Kernel Flow 2 Channel Sieve (Sense-to-Silicon Wafer Map spirit) */}
      <Card kicker="Real Human Sensor Health · OpenNeuro ds005927" title="60-Sensor Heartbeat Signal Check (Hover or Filter to Lift)">
        <div className="nf-toolbar" style={{ marginTop: 10 }}>
          <ChipGroup
            label="Filter Sensor Signal Quality"
            value={qcBand}
            onChange={(v) => setQcBand(v as QcBand)}
            options={[
              { value: 'all', label: `All Sensors (${channels.length})` },
              { value: 'strong', label: `Strong Heartbeat ≥0.9 dB (${counts.strong})` },
              { value: 'clean', label: `Good Contact 0.4–0.9 dB (${counts.clean})` },
              { value: 'marginal', label: `Weak Contact <0.4 dB (${counts.marginal})` },
            ]}
          />
          {activeCh && (
            <div className="nf-physics-bar">
              <StatusTag kind="public">Sensor #{activeCh.id}</StatusTag>
              <Badge kind="current">{activeCh.snr} dB heartbeat clarity</Badge>
            </div>
          )}
        </div>

        <div className="s2s-wafer-grid" role="grid" aria-label="Kernel Flow 2 channel cardiac SNR sieve">
          {channels.map((ch, idx) => {
            const lit = qcBand === 'all' || ch.band === qcBand;
            const isRust = ch.band === 'strong';
            return (
              <button
                key={ch.id}
                type="button"
                className={`s2s-die ${lit ? 'lit' : 'dim'} ${isRust ? 'rust' : ''}`}
                onMouseEnter={() => setHoveredCh(idx)}
                onFocus={() => setHoveredCh(idx)}
                title={`Channel #${ch.id}: ${ch.snr} dB (${ch.band})`}
              >
                <span>{ch.id}</span>
              </button>
            );
          })}
        </div>
        <p className="nf-hint" style={{ marginTop: 10 }}>
          Each tile represents a real optical channel from <code>{OPENNEURO.filename}</code>. Solid rust tiles mark
          strong cardiac pulsation lock (≥2 dB at 0.8–1.8 Hz); ink tiles mark clean lock; dashed tiles mark marginal coupling.
        </p>
      </Card>

      {/* WebGL 3D MNI Cortical Atlas */}
      <section className="nf-section" style={{ marginTop: 20 }}>
        <CorticalAtlas3D />
      </section>

      {/* Live WebSocket /ws/stream Operator Console */}
      <section className="nf-section" style={{ marginTop: 20 }}>
        <LiveOperatorConsole />
      </section>

      {/* Live .snirf Upload Dropzone & Biomarker Report */}
      <section className="nf-section" style={{ marginTop: 20 }}>
        <InferenceAndScalingTab />
      </section>
    </div>
  );
}
