import { useState } from 'react';
import { Button, ButtonRow, Card } from '@mehtama1234/signal-desk-ui';

type StationId = 'lsl' | 'physics' | 'ddp' | 'prov' | 'api' | 'ui' | 'deck' | 'fda';

interface Station {
  id: StationId;
  num: string;
  short: string;
  row: 0 | 1;
  col: 0 | 1 | 2 | 3;
  name: string;
  status: 'VERIFIED' | 'READY' | 'UNRUN GATE';
  path: string;
  cmd: string;
  why: string;
  href?: string;
  hrefLabel?: string;
}

const STATIONS: Station[] = [
  {
    id: 'lsl',
    num: '01',
    short: 'LSL Bridge',
    row: 0,
    col: 0,
    name: 'Real-Time Hardware LSL Bridge & 8 s Ring Buffer',
    status: 'VERIFIED',
    path: 'src/neuroflow/streaming/lsl_bridge.py',
    cmd: 'pytest tests/test_streaming_and_api.py',
    why: 'Ingests live 3.76 Hz Kernel Flow 2 or OpenNeuro .snirf streams into a zero-copy circular buffer with <12 ms frame ingest overhead.',
  },
  {
    id: 'physics',
    num: '02',
    short: 'DTOF Physics',
    row: 0,
    col: 1,
    name: 'Photon Arrival-Time Physics & Cardiac Contact Sieve',
    status: 'VERIFIED',
    path: 'src/neuroflow/physics/dtof.py',
    cmd: 'python scripts/run_real_flow2_benchmark.py',
    why: 'Separates shallow scalp heartbeat noise (273 ps) from deep cortical oxygen shifts (957 ps) and flags hair-blocked sensors automatically.',
  },
  {
    id: 'ddp',
    num: '03',
    short: 'PyTorch DDP',
    row: 0,
    col: 2,
    name: 'NeuroFlow-FM Criss-Cross + Top-2 MoE Trainer',
    status: 'VERIFIED',
    path: 'scripts/train_distributed.py',
    cmd: 'python scripts/train_distributed.py --smoke-test',
    why: 'Trains the 405k-param multimodal foundation model on single laptops or 100k-hour H100 clusters via YAML configs (configs/scale_100k_h100.yaml).',
  },
  {
    id: 'prov',
    num: '04',
    short: 'Provenance',
    row: 0,
    col: 3,
    name: 'Single-Source Provenance & Audit Ledger',
    status: 'VERIFIED',
    path: 'dashboard/provenance_registry.json',
    cmd: 'python scripts/build_provenance_registry.py',
    why: 'Locks every metric shown in the UI, Executive Deck, and Whitepaper Booklet to one auditable JSON registry with exact caveats and formulas.',
  },
  {
    id: 'api',
    num: '05',
    short: 'FastAPI',
    row: 1,
    col: 0,
    name: 'Hardened FastAPI Runtime & Docker Stack',
    status: 'VERIFIED',
    path: 'src/neuroflow/api/server.py',
    cmd: 'docker compose up --build',
    why: 'Serves cached singleton 42 ms CPU inference, 25 MB HDF5 upload guards, rate limiting, /api/provenance, and /api/feedback (19/19 tests pass).',
  },
  {
    id: 'ui',
    num: '06',
    short: 'Signal Desk UI',
    row: 1,
    col: 1,
    name: '4-Room Interactive Signal Desk Platform',
    status: 'VERIFIED',
    path: 'apps/neuroflow-desk/',
    cmd: 'npm run build && python scripts/build_public_site.py',
    why: 'Unifies plain-English storytelling, 3D cortical visualization, live sensor QC, and trial economics on @mehtama1234/signal-desk-ui v0.5.0.',
  },
  {
    id: 'deck',
    num: '07',
    short: 'Deck & Booklet',
    row: 1,
    col: 2,
    name: 'Hand-Crafted SVG Executive Deck & Whitepaper Booklet',
    status: 'READY',
    path: 'scripts/build_neuroflow_deck.py',
    cmd: 'python scripts/build_neuroflow_deck.py && python scripts/build_neuroflow_booklet.py',
    why: 'Generates print-ready HTML/PDF executive briefings directly from the provenance registry with strict one-rust-mark editorial polish.',
    href: './deck/',
    hrefLabel: 'Open Executive Deck →',
  },
  {
    id: 'fda',
    num: '08',
    short: 'FDA / SAP Gate',
    row: 1,
    col: 3,
    name: 'Prospective Clinical Trial & FDA SaMD Sign-Off Gate',
    status: 'UNRUN GATE',
    path: 'docs/CLINICAL_PROTOCOL_SAP.md',
    cmd: 'Requires 4/4 human specialist seals (IRB, Biostat, Optical, Regulatory)',
    why: 'Honestly separated from software verification: clinical diagnostic accuracy remains dashed/unmeasured until prospective multi-site hospital enrollment.',
    href: './booklet/',
    hrefLabel: 'Open Whitepaper Booklet →',
  },
];

/**
 * Bespoke End-to-End Platform Toolchain, Worktools & Clinical Governance Map.
 * Editorial warm paper + espresso ink + single rust focal highlight + dashed unrun clinical gate.
 */
export function ToolchainGovernancePlate() {
  const [activeId, setActiveId] = useState<StationId>('ui');
  const active = STATIONS.find((s) => s.id === activeId) ?? STATIONS[5];

  const boxX = (col: number) => 24 + col * 182;
  const boxY = (row: number) => (row === 0 ? 34 : 146);

  return (
    <Card
      kicker="End-to-End Platform Architecture · Hardware → AI → Runtime → Clinical Governance"
      title="Complete NeuroFlow Toolchain &amp; Worktools Map (Click Any Station)"
    >
      <div className="nf-mode-group" style={{ marginBottom: 14, flexWrap: 'wrap' }}>
        {STATIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`nf-theme-toggle ${s.id === activeId ? 'active-mode' : ''}`}
            onClick={() => setActiveId(s.id)}
          >
            {s.num} · {s.short}
          </button>
        ))}
      </div>

      <svg
        viewBox="0 0 760 236"
        style={{ width: '100%', height: 'auto', display: 'block' }}
        role="img"
        aria-label="Eight-station end-to-end NeuroFlow toolchain from LSL hardware bridge through PyTorch DDP and Signal Desk UI to FDA clinical gate"
      >
        {/* Row labels */}
        <text x="24" y="20" fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-mute)">
          ROW 1 · HARDWARE, PHYSICS &amp; FOUNDATION MODEL TRAINING
        </text>
        <text x="24" y="132" fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-mute)">
          ROW 2 · PRODUCTION RUNTIME, FRONTEND WORKTOOLS &amp; CLINICAL GATE
        </text>

        {/* Horizontal connectors row 0 */}
        {[0, 1, 2].map((c) => (
          <line
            key={`r0-${c}`}
            x1={boxX(c) + 152}
            y1={boxY(0) + 32}
            x2={boxX(c + 1)}
            y2={boxY(0) + 32}
            stroke="var(--guide-ink)"
            strokeWidth="1.4"
          />
        ))}

        {/* Wrap connector from 04 (row 0, col 3) down to 05 (row 1, col 0) */}
        <path
          d={`M ${boxX(3) + 76} ${boxY(0) + 64} L ${boxX(3) + 76} 112 L ${boxX(0) + 76} 112 L ${boxX(0) + 76} ${boxY(1)}`}
          fill="none"
          stroke="var(--guide-mute)"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />

        {/* Horizontal connectors row 1 */}
        {[0, 1, 2].map((c) => (
          <line
            key={`r1-${c}`}
            x1={boxX(c) + 152}
            y1={boxY(1) + 32}
            x2={boxX(c + 1)}
            y2={boxY(1) + 32}
            stroke={c === 2 ? 'var(--guide-mute)' : 'var(--guide-ink)'}
            strokeWidth="1.4"
            strokeDasharray={c === 2 ? '4 4' : undefined}
          />
        ))}

        {/* Station cards */}
        {STATIONS.map((s) => {
          const x = boxX(s.col);
          const y = boxY(s.row);
          const sel = s.id === activeId;
          const unrun = s.status === 'UNRUN GATE';
          return (
            <g key={s.id} style={{ cursor: 'pointer' }} onClick={() => setActiveId(s.id)}>
              <rect
                x={x}
                y={y}
                width="152"
                height="64"
                rx="6"
                fill={sel ? 'rgba(154,74,34,0.14)' : unrun ? 'var(--guide-paper)' : 'var(--guide-sand)'}
                stroke={sel ? 'var(--guide-rust)' : unrun ? 'var(--guide-mute)' : 'var(--guide-ink)'}
                strokeWidth={sel ? 2.3 : 1.3}
                strokeDasharray={unrun && !sel ? '5 4' : undefined}
              />
              <text
                x={x + 12}
                y={y + 20}
                fontSize="9.5"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fontWeight="700"
                fill={sel ? 'var(--guide-rust)' : 'var(--guide-mute)'}
              >
                {s.num} · {s.status}
              </text>
              <text
                x={x + 12}
                y={y + 40}
                fontSize="12"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fontWeight="700"
                fill={sel ? 'var(--guide-rust)' : 'var(--guide-ink)'}
              >
                {s.short}
              </text>
              <text
                x={x + 12}
                y={y + 54}
                fontSize="8.8"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fill="var(--guide-mute)"
              >
                {s.path.split('/').slice(-1)[0] || 'apps/neuroflow-desk'}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Active station worktool inspector */}
      <div className="nf-lat-detail" style={{ marginTop: 14 }}>
        <div>
          <span className="guide-drawer-k">
            STATION {active.num} · {active.status}
          </span>
          <div style={{ marginTop: 3, fontWeight: 700, fontSize: '0.95rem' }}>{active.name}</div>
          <div style={{ marginTop: 5, fontSize: '0.875rem', color: 'var(--guide-ink)', lineHeight: 1.5 }}>{active.why}</div>
        </div>
        <div>
          <span className="guide-drawer-k">Repo File &amp; Runnable Worktool</span>
          <div style={{ marginTop: 4, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.875rem', color: 'var(--guide-ink)' }}>
            {active.path}
          </div>
          <div
            style={{
              marginTop: 6,
              padding: '6px 9px',
              background: 'var(--guide-sand)',
              borderRadius: 4,
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: '0.875rem',
              color: 'var(--guide-ink)',
            }}
          >
            $ {active.cmd}
          </div>
          {active.href && (
            <div style={{ marginTop: 10 }}>
              <ButtonRow>
                <Button variant="secondary" size="sm" href={active.href}>
                  {active.hrefLabel}
                </Button>
              </ButtonRow>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
