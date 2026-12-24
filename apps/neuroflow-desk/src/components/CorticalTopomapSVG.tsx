import { useState } from 'react';
import { Card } from '@mehtama1234/signal-desk-ui';
import { LIVE_TRACE } from '../data/telemetry';

interface LobeDef {
  id: string;
  name: string;
  role: string;
  cx: number;
  cy: number;
  ch: number;
  snrDb: number;
  mni: string;
}

const LOBES: LobeDef[] = [
  { id: 'pfc', name: 'Prefrontal Cortex (PFC)', role: 'Focus, mood regulation, & executive control', cx: 180, cy: 108, ch: 0, snrDb: 1.42, mni: '(0, +55, +25) mm' },
  { id: 'ml', name: 'Left Motor Cortex (M1-L)', role: 'Right-hand finger tapping & motor control', cx: 112, cy: 182, ch: 6, snrDb: 1.18, mni: '(-45, -10, +55) mm' },
  { id: 'mr', name: 'Right Motor Cortex (M1-R)', role: 'Left-hand motor control & bilateral balance', cx: 248, cy: 182, ch: 12, snrDb: 1.11, mni: '(+45, -10, +55) mm' },
  { id: 'par', name: 'Parietal Cortex (PPC)', role: 'Sensory integration & spatial attention', cx: 180, cy: 256, ch: 18, snrDb: 0.96, mni: '(0, -60, +45) mm' },
];

/**
 * Bespoke Interactive Top-Down Anatomical Cortical Head Topomap SVG (Nose Up).
 * Click or hover any cortical lobe to inspect live ΔHbO, ΔHbR, 3D MNI coordinates, and cardiac SNR.
 */
export function CorticalTopomapSVG() {
  const [selected, setSelected] = useState<string>('pfc');
  const active = LOBES.find((l) => l.id === selected) ?? LOBES[0]!;
  const frame0 = LIVE_TRACE.hbo_frames[12] ?? [];
  const hbr0 = LIVE_TRACE.hbr_frames[12] ?? [];
  const liveHbo = (frame0[active.ch] ?? 0.42).toFixed(2);
  const liveHbr = (hbr0[active.ch] ?? -0.16).toFixed(2);

  return (
    <Card
      kicker="Bespoke Anatomical Topomap · Top-Down 10–20 + Flow 2 Cortical View (Nose Up)"
      title="Interactive Cortical Lobe Inspector (Click Any Brain Region)"
    >
      <div className="nf-grid-2" style={{ alignItems: 'center' }}>
        <svg
          viewBox="0 0 360 350"
          style={{ width: '100%', maxWidth: 330, height: 'auto', display: 'block', margin: '0 auto' }}
          role="img"
          aria-label="Top-down anatomical head topomap showing Prefrontal, Left Motor, Right Motor, and Parietal cortical hubs"
        >
          {/* Nose triangle & ears */}
          <path d="M164 36 L180 12 L196 36" fill="var(--guide-sand)" stroke="var(--guide-ink)" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="42" cy="182" rx="12" ry="26" fill="var(--guide-sand)" stroke="var(--guide-ink)" strokeWidth="1.8" />
          <ellipse cx="318" cy="182" rx="12" ry="26" fill="var(--guide-sand)" stroke="var(--guide-ink)" strokeWidth="1.8" />

          {/* Outer head & inner cortical boundary */}
          <ellipse cx="180" cy="182" rx="134" ry="146" fill="var(--guide-paper)" stroke="var(--guide-ink)" strokeWidth="2.2" />
          <ellipse cx="180" cy="182" rx="116" ry="128" fill="var(--guide-page)" stroke="var(--guide-hair2)" strokeWidth="1.4" strokeDasharray="5 4" />

          {/* Midline & central sulcus reference hairlines */}
          <line x1="180" y1="54" x2="180" y2="310" stroke="var(--guide-hair2)" strokeDasharray="3 3" />
          <line x1="64" y1="182" x2="296" y2="182" stroke="var(--guide-hair2)" strokeDasharray="3 3" />

          {/* Subtle sensor constellation ring */}
          {Array.from({ length: 16 }).map((_, i) => {
            const ang = (i / 16) * Math.PI * 2;
            const sx = 180 + Math.cos(ang) * 96;
            const sy = 182 + Math.sin(ang) * 106;
            return <circle key={i} cx={sx} cy={sy} r="3" fill="var(--guide-hair2)" />;
          })}

          {/* 4 Interactive Cortical Lobe Hubs (ONLY the selected lobe is rust!) */}
          {LOBES.map((lobe) => {
            const isSel = lobe.id === selected;
            return (
              <g
                key={lobe.id}
                style={{ cursor: 'pointer' }}
                onClick={() => setSelected(lobe.id)}
                onMouseEnter={() => setSelected(lobe.id)}
              >
                <circle
                  cx={lobe.cx}
                  cy={lobe.cy}
                  r={isSel ? 34 : 26}
                  fill={isSel ? 'var(--guide-rust)' : 'var(--guide-sand)'}
                  fillOpacity={isSel ? 0.16 : 0.7}
                  stroke={isSel ? 'var(--guide-rust)' : 'var(--guide-ink)'}
                  strokeWidth={isSel ? 2.4 : 1.5}
                />
                <circle cx={lobe.cx} cy={lobe.cy} r={isSel ? 9 : 6} fill={isSel ? 'var(--guide-rust)' : 'var(--guide-ink)'} />
                <text
                  x={lobe.cx}
                  y={lobe.cy + 46}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fill={isSel ? 'var(--guide-rust)' : 'var(--guide-ink)'}
                  fontWeight={isSel ? '700' : '600'}
                >
                  {lobe.id.toUpperCase()}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="nf-stack" style={{ gap: 12 }}>
          <div className="nf-mode-group" style={{ flexWrap: 'wrap' }}>
            {LOBES.map((l) => (
              <button
                key={l.id}
                type="button"
                className={`nf-theme-toggle ${selected === l.id ? 'active-mode' : ''}`}
                onClick={() => setSelected(l.id)}
              >
                {l.id.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="guide-sheet" style={{ marginTop: 0, boxShadow: 'none' }}>
            <div className="guide-sheet-eyebrow">3D MNI-152 Coordinate · {active.mni}</div>
            <h3 className="guide-sheet-title" style={{ marginBottom: 6 }}>{active.name}</h3>
            <p className="nf-muted" style={{ marginBottom: 12 }}>{active.role}</p>
            <div className="guide-spec-row">
              <span>Live Oxy-Hemoglobin (ΔHbO)</span>
              <span className="guide-spec-val guide-rust-focal">{Number(liveHbo) >= 0 ? '+' : ''}{liveHbo} μM</span>
            </div>
            <div className="guide-spec-row">
              <span>Live Deoxy-Hemoglobin (ΔHbR)</span>
              <span className="guide-spec-val">{liveHbr} μM</span>
            </div>
            <div className="guide-spec-row">
              <span>Scalp Heartbeat Contact SNR</span>
              <span className="guide-spec-val">{active.snrDb.toFixed(2)} dB (PASS)</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
