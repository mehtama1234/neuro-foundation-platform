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
    return snrs.map((snr, i) => {
      const band: Exclude<QcBand, 'all'> =
        snr >= 2.0 ? 'strong' : snr >= 0.0 ? 'clean' : 'marginal';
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
        <div className="s2s-sheet-eyebrow">Room 3 · The Control Room</div>
        <h1 className="s2s-hero-h1">
          Live Kernel Flow 2 telemetry, <em>channel QC sieve</em> &amp; `.snirf` inference
        </h1>
        <p className="s2s-hero-lede">
          Inspect real OpenNeuro <code>ds005927</code> optical channels in a tactile quality sieve, orbit the
          WebGL 3D MNI cortex, stream live ΔHbO/ΔHbR waves, or drop any `.snirf` file for instant checkpoint inference.
        </p>
      </header>

      {/* Tactile Kernel Flow 2 Channel Sieve (Sense-to-Silicon Wafer Map spirit) */}
      <Card kicker="Tactile Optical Channel Sieve · OpenNeuro ds005927" title="60-Channel Cardiac-SNR Quality Matrix (Hover or Filter to Lift)">
        <div className="nf-toolbar" style={{ marginTop: 10 }}>
          <ChipGroup
            label="Filter Cardiac SNR Band"
            value={qcBand}
            onChange={(v) => setQcBand(v as QcBand)}
            options={[
              { value: 'all', label: `All Sampled (${channels.length})` },
              { value: 'strong', label: `Strong Lock ≥2 dB (${counts.strong})` },
              { value: 'clean', label: `Clean Lock 0–2 dB (${counts.clean})` },
              { value: 'marginal', label: `Marginal <0 dB (${counts.marginal})` },
            ]}
          />
          {activeCh && (
            <div className="nf-physics-bar">
              <StatusTag kind="public">Ch #{activeCh.id}</StatusTag>
              <Badge kind="current">{activeCh.snr} dB cardiac SNR</Badge>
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
