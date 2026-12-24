import type { RoomId } from './StoryRoom';

export interface WorktoolsRibbonProps {
  onNavigate: (room: RoomId) => void;
}

/**
 * Architectural 4-Tile Platform Worktools & Artifacts Dock.
 * Gives visitors 1-click navigation into every interactive room, deck, and whitepaper from the landing hero.
 */
export function WorktoolsRibbon({ onNavigate }: WorktoolsRibbonProps) {
  return (
    <section
      aria-label="Platform worktools and live artifacts"
      style={{
        marginTop: 28,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 14,
      }}
    >
      {/* 1. Live Brain Control Room (Single Rust Focal Dot) */}
      <button
        type="button"
        onClick={() => onNavigate('control')}
        style={{
          textAlign: 'left',
          padding: '16px 18px',
          background: 'var(--guide-paper)',
          border: '1px solid var(--guide-line)',
          borderTop: '2.5px solid var(--guide-rust)',
          borderRadius: 6,
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
            <circle cx="13" cy="13" r="10" fill="none" stroke="var(--guide-ink)" strokeWidth="1.4" />
            <circle cx="13" cy="13" r="4" fill="var(--guide-rust)" />
            <path d="M 3 13 H 7 M 19 13 H 23 M 13 3 V 7 M 13 19 V 23" stroke="var(--guide-ink)" strokeWidth="1.2" />
          </svg>
          <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.875rem', color: 'var(--guide-rust)', fontWeight: 700 }}>
            LIVE · 3.76 Hz
          </span>
        </div>
        <div style={{ fontWeight: 700, fontSize: '0.96rem', color: 'var(--guide-ink)' }}>
          Brain Control Room →
        </div>
        <div style={{ fontSize: '0.875rem', color: 'var(--guide-mute)', lineHeight: 1.45 }}>
          60-sensor heartbeat sieve, cortical topomap, 3D MNI atlas &amp; .snirf dropzone.
        </div>
      </button>

      {/* 2. Mechanism & Proof Lab */}
      <button
        type="button"
        onClick={() => onNavigate('mechanism')}
        style={{
          textAlign: 'left',
          padding: '16px 18px',
          background: 'var(--guide-paper)',
          border: '1px solid var(--guide-line)',
          borderTop: '2.5px solid var(--guide-ink)',
          borderRadius: 6,
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
            <rect x="3" y="5" width="7" height="16" rx="1.5" fill="var(--guide-sand)" stroke="var(--guide-ink)" strokeWidth="1.3" />
            <rect x="16" y="5" width="7" height="16" rx="1.5" fill="var(--guide-sand)" stroke="var(--guide-ink)" strokeWidth="1.3" />
            <path d="M 10 9 L 16 17 M 10 17 L 16 9" stroke="var(--guide-ink)" strokeWidth="1.3" />
          </svg>
          <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.875rem', color: 'var(--guide-mute)', fontWeight: 600 }}>
            OPENNEURO PROOF
          </span>
        </div>
        <div style={{ fontWeight: 700, fontSize: '0.96rem', color: 'var(--guide-ink)' }}>
          Mechanism &amp; Benchmarks →
        </div>
        <div style={{ fontSize: '0.875rem', color: 'var(--guide-mute)', lineHeight: 1.45 }}>
          3D exploded AI chain, Sankey funnel, cortical chord &amp; multimodal ablations.
        </div>
      </button>

      {/* 3. Clinical Trial ROI & Governance */}
      <button
        type="button"
        onClick={() => onNavigate('decision')}
        style={{
          textAlign: 'left',
          padding: '16px 18px',
          background: 'var(--guide-paper)',
          border: '1px solid var(--guide-line)',
          borderTop: '2.5px solid var(--guide-ink)',
          borderRadius: 6,
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
            <path d="M 4 20 L 10 14 L 15 16 L 22 7" fill="none" stroke="var(--guide-ink)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="4" y1="22" x2="22" y2="22" stroke="var(--guide-mute)" strokeWidth="1.2" />
            <circle cx="22" cy="7" r="2.2" fill="var(--guide-ink)" />
          </svg>
          <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.875rem', color: 'var(--guide-mute)', fontWeight: 600 }}>
            ROI · 0/4 SEALS
          </span>
        </div>
        <div style={{ fontWeight: 700, fontSize: '0.96rem', color: 'var(--guide-ink)' }}>
          Trial Calculator &amp; Toolchain →
        </div>
        <div style={{ fontSize: '0.875rem', color: 'var(--guide-mute)', lineHeight: 1.45 }}>
          Phase II/III enrichment math, sensitivity heatgrid, VzHOP fan &amp; FDA sign-off gate.
        </div>
      </button>

      {/* 4. Executive Deck & Whitepaper Booklet */}
      <a
        href="./deck/"
        style={{
          textDecoration: 'none',
          textAlign: 'left',
          padding: '16px 18px',
          background: 'var(--guide-paper)',
          border: '1px solid var(--guide-line)',
          borderTop: '2.5px solid var(--guide-ink)',
          borderRadius: 6,
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
            <rect x="3" y="5" width="20" height="14" rx="2" fill="var(--guide-sand)" stroke="var(--guide-ink)" strokeWidth="1.4" />
            <line x1="8" y1="22" x2="18" y2="22" stroke="var(--guide-ink)" strokeWidth="1.4" />
            <line x1="13" y1="19" x2="13" y2="22" stroke="var(--guide-ink)" strokeWidth="1.4" />
          </svg>
          <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.875rem', color: 'var(--guide-mute)', fontWeight: 600 }}>
            12 SLIDES · PDF
          </span>
        </div>
        <div style={{ fontWeight: 700, fontSize: '0.96rem', color: 'var(--guide-ink)' }}>
          Investor Deck &amp; Whitepaper ↗
        </div>
        <div style={{ fontSize: '0.875rem', color: 'var(--guide-mute)', lineHeight: 1.45 }}>
          Hand-crafted 12-slide SVG briefing deck &amp; 6-chapter executive whitepaper PDF.
        </div>
      </a>
    </section>
  );
}
