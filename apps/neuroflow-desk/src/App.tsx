import { useEffect, useMemo, useState } from 'react';
import { BoundaryNote, ProvenanceLine } from '@mehtama1234/signal-desk-ui';
import { CommandBar, type CommandItem } from './components/CommandBar';
import { ControlRoom } from './components/ControlRoom';
import { DecisionRoom } from './components/DecisionRoom';
import { MechanismRoom } from './components/MechanismRoom';
import { StoryRoom, type RoomId } from './components/StoryRoom';

export function App() {
  const [room, setRoom] = useState<RoomId>('story');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        setCmdOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navigate = (next: RoomId) => {
    setRoom(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const commandItems = useMemo<CommandItem[]>(
    () => [
      { id: 'story', kind: 'ROOM 1', title: 'The Story · Playable Photon Hero & RevealPair Wipe', sub: '60s narrative', action: () => navigate('story') },
      { id: 'mech', kind: 'ROOM 2', title: 'The Mechanism Studio · ExplodedChain3D & DataFlowTrace', sub: '3D + ablations', action: () => navigate('mechanism') },
      { id: 'ctrl', kind: 'ROOM 3', title: 'The Control Room · Flow 2 Channel Sieve & Live Stream', sub: 'WebGL + .snirf', action: () => navigate('control') },
      { id: 'dec', kind: 'ROOM 4', title: 'The Decision Desk · Turning-Point Clinical Trial Lab', sub: 'ROI + Deck + Booklet', action: () => navigate('decision') },
      { id: 'deck', kind: 'DECK', title: 'Open Edition 52 10-Slide Executive Deck (16:9)', sub: './deck/', action: () => window.open('./deck/', '_blank') },
      { id: 'book', kind: 'PDF', title: 'Open Print-Calibrated Whitepaper Booklet', sub: './booklet/', action: () => window.open('./booklet/', '_blank') },
      { id: 'theme', kind: 'THEME', title: theme === 'light' ? 'Switch to Dark Instrument Panel (24px grid)' : 'Switch to Warm Paper Light Mode', sub: 'Edition 52', action: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')) },
    ],
    [theme],
  );

  return (
    <div className="nf-shell">
      {/* Minimal 56px Sense-to-Silicon Navigation Bar — zero tab clutter */}
      <nav className="nf-mode-bar" aria-label="NeuroFlow Signal Desk Spatial Navigation">
        <div className="nf-mode-inner">
          <div className="nf-mode-group">
            <button type="button" className="s2s-brand" onClick={() => navigate('story')}>
              <span className="s2s-brand-sq" aria-hidden="true" />
              NeuroFlow
            </button>
            <button type="button" className={`nf-mode-btn ${room === 'story' ? 'active' : ''}`} onClick={() => navigate('story')}>
              1 · Story
            </button>
            <button type="button" className={`nf-mode-btn ${room === 'mechanism' ? 'active' : ''}`} onClick={() => navigate('mechanism')}>
              2 · Mechanism
            </button>
            <button type="button" className={`nf-mode-btn ${room === 'control' ? 'active' : ''}`} onClick={() => navigate('control')}>
              3 · Control Room
            </button>
            <button type="button" className={`nf-mode-btn ${room === 'decision' ? 'active' : ''}`} onClick={() => navigate('decision')}>
              4 · Decision Desk
            </button>
          </div>

          <div className="nf-mode-group">
            <button type="button" className="nf-theme-toggle" onClick={() => setCmdOpen(true)}>
              [ / Search ]
            </button>
            <button
              type="button"
              className="nf-theme-toggle"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            >
              {theme === 'light' ? 'Dark 24px Grid' : 'Warm Paper'}
            </button>
          </div>
        </div>
      </nav>

      <CommandBar open={cmdOpen} onClose={() => setCmdOpen(false)} items={commandItems} />

      <main className="nf-main" id="top">
        {room === 'story' && <StoryRoom onNavigate={navigate} />}
        {room === 'mechanism' && <MechanismRoom />}
        {room === 'control' && <ControlRoom />}
        {room === 'decision' && <DecisionRoom />}

        <section className="nf-section" id="boundary">
          <BoundaryNote>
            <strong>Every figure shows its source.</strong> All benchmarks enforce strict subject-disjoint or
            chronological block-disjoint splits. Real human metrics come directly from OpenNeuro{' '}
            <code>ds005927</code> (394.7 MB) and <code>ds006545</code> (1.84 GB).
          </BoundaryNote>
          <ProvenanceLine repo="neuro-foundation-platform" commit="30ddaad" date="9 Dec 2026" rule>
            Sense-to-Silicon Edition 52 · @mehtama1234/signal-desk-ui v0.3.0 · 16/16 Tests Passing
          </ProvenanceLine>
        </section>
      </main>
    </div>
  );
}
