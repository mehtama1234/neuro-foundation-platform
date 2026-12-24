import { useState } from 'react';
import { Badge, Card, Icon } from '@mehtama1234/signal-desk-ui';

interface StageDef {
  id: string;
  label: string;
  ms: number;
  trigger: string;
  detail: string;
  focal?: boolean;
}

const STAGES: StageDef[] = [
  {
    id: 'ingest',
    label: 'LSL / SNIRF Ingest',
    ms: 12,
    trigger: 'Frame arrives @ 3.76 Hz',
    detail: 'Pulls raw 60-channel optical intensity / DTOF moments from LSLHardwareInlet or SnirfHardwareEmulator.',
  },
  {
    id: 'ring',
    label: '8s Ring Buffer',
    ms: 6,
    trigger: 'Window filled (32 frames)',
    detail: 'Lock-free OnlineOpticalRingBuffer appends the frame and exposes chronological (T × C) snapshots.',
  },
  {
    id: 'qc',
    label: 'Welch Cardiac QC',
    ms: 18,
    trigger: '0.8–1.8 Hz SNR ≥ 3 dB',
    detail: 'Verifies scalp optical contact by checking for the subject’s natural cardiac pulse on every channel.',
  },
  {
    id: 'mni',
    label: '3D MNI Patch',
    ms: 9,
    trigger: 'Coords normalized [-1, 1]',
    detail: 'Pairs HbO/HbR channels onto canonical 3D MNI-152 coordinates so any cap shares one spatial frame.',
  },
  {
    id: 'model',
    label: 'NeuroFlow-FM CPU',
    ms: 42,
    trigger: 'Top-2 MoE forward pass',
    detail: 'Cached singleton 405k-param Criss-Cross + Sparse MoE encoder extracts orthogonal Trait & State vectors.',
    focal: true,
  },
  {
    id: 'emit',
    label: 'Biomarker Emit',
    ms: 4,
    trigger: 'WebSocket JSON broadcast',
    detail: 'Streams live Trait stability, attention weights, and QC flags over /ws/stream to the Signal Desk.',
  },
];

const SLA_MS = 265; // 1000 ms / 3.76 Hz Kernel Flow 2 native frame period
const TOTAL_MS = STAGES.reduce((acc, s) => acc + s.ms, 0);

/**
 * Room 3 Real-Time Streaming State Strip & 265 ms Frame Budget Bar.
 * Follows drawing-set one-rust-mark discipline: only the focal AI compute stage (42 ms) uses rust.
 */
export function LivePipelineStrip() {
  const [activeIdx, setActiveIdx] = useState<number>(4);
  const active = STAGES[activeIdx]!;

  return (
    <Card
      kicker="Real-Time LSL / SNIRF Hardware Bridge · Online Frame Budget"
      title="Interactive Streaming State Machine & 265 ms Frame SLA"
    >
      {/* Horizontal State Progression Strip */}
      <ol className="nf-sms-list" aria-label="Real-time streaming pipeline stages">
        {STAGES.map((st, idx) => {
          const isActive = idx === activeIdx;
          const isVisited = idx < activeIdx;
          return (
            <li key={st.id} className="nf-sms-item">
              <button
                type="button"
                className={`nf-sms-btn ${isActive ? 'is-active' : isVisited ? 'is-visited' : ''}`}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => setActiveIdx(idx)}
              >
                {isVisited ? (
                  <Icon name="check" size={13} />
                ) : (
                  <span className="nf-sms-dot" aria-hidden="true" />
                )}
                <span>{st.label}</span>
                <span className="nf-sms-ms">{st.ms}ms</span>
              </button>
              {idx < STAGES.length - 1 && <span className="nf-sms-sep" aria-hidden="true">→</span>}
            </li>
          );
        })}
      </ol>

      {/* Stacked Millisecond Latency Budget Bar vs 265 ms SLA Ceiling */}
      <div className="nf-lat-wrap">
        <div className="nf-lat-meta">
          <span>
            End-to-end online frame budget: <strong>{TOTAL_MS} ms</strong> (within {SLA_MS} ms SLA ·{' '}
            {SLA_MS - TOTAL_MS} ms headroom @ 3.76 Hz)
          </span>
          <Badge kind="current">
            {active.label}: {active.ms} ms
          </Badge>
        </div>

        <svg viewBox="0 0 720 68" className="nf-lat-svg" role="img" aria-label="Stacked millisecond latency budget bar">
          {/* Background scale track */}
          <rect x="0" y="18" width="720" height="28" rx="4" fill="var(--guide-sand)" />
          {(() => {
            let cursor = 0;
            const scale = 720 / 300; // 0 -> 300 ms scale
            return STAGES.map((st, idx) => {
              const x = cursor * scale;
              const w = Math.max(4, st.ms * scale - 2);
              cursor += st.ms;
              const fill = st.focal
                ? 'var(--guide-rust)'
                : idx === activeIdx
                  ? 'var(--guide-ink)'
                  : idx % 2 === 0
                    ? '#4a3f37'
                    : '#7b6d60';
              return (
                <g key={st.id} style={{ cursor: 'pointer' }} onClick={() => setActiveIdx(idx)}>
                  <rect
                    x={x}
                    y="18"
                    width={w}
                    height="28"
                    rx="3"
                    fill={fill}
                    opacity={idx === activeIdx ? 1 : 0.78}
                    stroke={idx === activeIdx ? 'var(--guide-ink)' : 'none'}
                    strokeWidth={idx === activeIdx ? 2 : 0}
                  />
                  {w > 34 && (
                    <text
                      x={x + w / 2}
                      y="36"
                      textAnchor="middle"
                      fontSize="11"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      fill="#fbf7f0"
                      fontWeight="600"
                    >
                      {st.ms}ms
                    </text>
                  )}
                </g>
              );
            });
          })()}

          {/* 265 ms SLA Ceiling Dashed Line */}
          <line
            x1={(SLA_MS / 300) * 720}
            y1="8"
            x2={(SLA_MS / 300) * 720}
            y2="56"
            stroke="var(--guide-ink)"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
          <text
            x={(SLA_MS / 300) * 720 - 6}
            y="13"
            textAnchor="end"
            fontSize="11"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fill="var(--guide-ink)"
            fontWeight="600"
          >
            SLA 265 ms (3.76 Hz)
          </text>
          <text x="0" y="62" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
            0 ms
          </text>
          <text x={(TOTAL_MS / 300) * 720} y="62" textAnchor="middle" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-ink)" fontWeight="600">
            {TOTAL_MS} ms total
          </text>
          <text x="720" y="62" textAnchor="end" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
            300 ms
          </text>
        </svg>

        <div className="nf-lat-detail">
          <div>
            <span className="guide-drawer-k">Transition trigger</span>
            <div className="guide-mono" style={{ marginTop: 2 }}>{active.trigger}</div>
          </div>
          <div>
            <span className="guide-drawer-k">What happens at this stage</span>
            <div style={{ marginTop: 2, fontSize: '0.9rem' }}>{active.detail}</div>
          </div>
        </div>
      </div>
    </Card>
  );
}
