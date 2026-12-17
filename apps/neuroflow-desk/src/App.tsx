import { useEffect, useMemo, useState } from 'react';
import { BoundaryNote, Icon, ProvenanceLine } from '@mehtama1234/signal-desk-ui';
import { CommandBar, type CommandItem } from './components/CommandBar';
import { ControlRoom } from './components/ControlRoom';
import { DecisionRoom } from './components/DecisionRoom';
import { FeedbackModal } from './components/FeedbackModal';
import { MechanismRoom } from './components/MechanismRoom';
import { ProvenanceDrawer } from './components/ProvenanceDrawer';
import { StoryRoom, type RoomId } from './components/StoryRoom';
import { PROVENANCE_REGISTRY, type ProvenanceEntry } from './data/provenance';

export type LanguageMode = 'plain' | 'technical';

export function App() {
  const [room, setRoom] = useState<RoomId>('story');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [mode, setMode] = useState<LanguageMode>('plain');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [fbOpen, setFbOpen] = useState(false);
  const [activeProv, setActiveProv] = useState<ProvenanceEntry | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === '/') {
        e.preventDefault();
        setCmdOpen(true);
      } else if (e.key === '1') {
        navigate('story');
      } else if (e.key === '2') {
        navigate('mechanism');
      } else if (e.key === '3') {
        navigate('control');
      } else if (e.key === '4') {
        navigate('decision');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navigate = (next: RoomId) => {
    setRoom(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openProvenance = (id: string) => {
    const found = PROVENANCE_REGISTRY.entries.find((e) => e.id === id) ?? null;
    setActiveProv(found);
  };

  const commandItems = useMemo<CommandItem[]>(
    () => [
      { id: 'story', kind: 'ROOM 1', title: 'The Story · Playable Photon Hero & RevealPair Wipe', sub: '60s narrative', action: () => navigate('story') },
      { id: 'mech', kind: 'ROOM 2', title: 'The Mechanism Studio · ExplodedChain3D & DataFlowTrace', sub: '3D + ablations', action: () => navigate('mechanism') },
      { id: 'ctrl', kind: 'ROOM 3', title: 'The Control Room · Flow 2 Channel Sieve & Live Stream', sub: 'WebGL + .snirf', action: () => navigate('control') },
      { id: 'dec', kind: 'ROOM 4', title: 'The Decision Desk · Clinical Trial ROI & 0-of-4 Sign-Off Gate', sub: 'ROI + Seals + Deck', action: () => navigate('decision') },
      { id: 'lang', kind: 'WORDS', title: mode === 'plain' ? 'Switch labels to Technical Codes (ICC, MNI, HRF)' : 'Switch labels back to Plain Words', sub: 'Playbook Law 1', action: () => setMode((m) => (m === 'plain' ? 'technical' : 'plain')) },
      { id: 'deck', kind: 'DECK', title: 'Open Hand-Crafted SVG Executive Deck (16:9)', sub: './deck/', action: () => window.open('./deck/', '_blank') },
      { id: 'book', kind: 'PDF', title: 'Open Print-Calibrated Whitepaper Booklet', sub: './booklet/', action: () => window.open('./booklet/', '_blank') },
      { id: 'theme', kind: 'THEME', title: theme === 'light' ? 'Switch to Dark Instrument Panel (24px grid)' : 'Switch to Warm Paper Light Mode', sub: 'Edition 52', action: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')) },
    ],
    [theme, mode],
  );

  return (
    <div className="nf-shell">
      {/* Slim single-line top bar (<= 50px, zero wrapped links) */}
      <nav className="nf-mode-bar" aria-label="NeuroFlow Signal Desk Spatial Navigation">
        <div className="nf-mode-inner">
          <div className="nf-mode-group">
            <button type="button" className="s2s-brand" onClick={() => navigate('story')}>
              <span className="s2s-brand-sq" aria-hidden="true" />
              NeuroFlow
            </button>
            <button type="button" className={`nf-mode-btn ${room === 'story' ? 'active' : ''}`} onClick={() => navigate('story')}>
              <Icon name="reading" size={14} /> 1 · Story
            </button>
            <button type="button" className={`nf-mode-btn ${room === 'mechanism' ? 'active' : ''}`} onClick={() => navigate('mechanism')}>
              <Icon name="layers" size={14} /> 2 · Mechanism
            </button>
            <button type="button" className={`nf-mode-btn ${room === 'control' ? 'active' : ''}`} onClick={() => navigate('control')}>
              <Icon name="pulse" size={14} /> 3 · Control Room
            </button>
            <button type="button" className={`nf-mode-btn ${room === 'decision' ? 'active' : ''}`} onClick={() => navigate('decision')}>
              <Icon name="scale" size={14} /> 4 · Decision Desk
            </button>
          </div>

          <div className="nf-mode-group">
            <button
              type="button"
              className={`nf-theme-toggle ${mode === 'technical' ? 'active-mode' : ''}`}
              onClick={() => setMode((m) => (m === 'plain' ? 'technical' : 'plain'))}
              title="Toggle between plain layman words and technical engineering codes"
            >
              <Icon name="sliders" size={14} /> {mode === 'plain' ? 'Plain words' : 'Technical codes'}
            </button>
            <button type="button" className="nf-theme-toggle nf-hide-phone" onClick={() => setFbOpen(true)}>
              <Icon name="send" size={14} /> Feedback
            </button>
            <button type="button" className="nf-theme-toggle nf-hide-phone" onClick={() => setCmdOpen(true)}>
              <Icon name="search" size={14} /> / Search
            </button>
            <button
              type="button"
              className="nf-theme-toggle"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            >
              <Icon name="eye" size={14} /> {theme === 'light' ? 'Dark' : 'Paper'}
            </button>
          </div>
        </div>
      </nav>

      <CommandBar open={cmdOpen} onClose={() => setCmdOpen(false)} items={commandItems} />
      <FeedbackModal open={fbOpen} room={room} mode={mode} theme={theme} onClose={() => setFbOpen(false)} />
      <ProvenanceDrawer entry={activeProv} mode={mode} onClose={() => setActiveProv(null)} />

      <main className="nf-main" id="top">
        {room === 'story' && <StoryRoom onNavigate={navigate} mode={mode} onOpenProvenance={openProvenance} />}
        {room === 'mechanism' && <MechanismRoom />}
        {room === 'control' && <ControlRoom />}
        {room === 'decision' && <DecisionRoom mode={mode} onOpenProvenance={openProvenance} />}

        <section className="nf-section" id="boundary">
          <BoundaryNote>
            <strong>Every figure shows its source.</strong> Click any metric in the Answer Sheet to inspect its
            dataset, script, formula, and honest limits. All benchmarks enforce strict subject-disjoint or
            chronological block-disjoint splits on OpenNeuro <code>ds005927</code>, <code>ds006545</code>, and{' '}
            <code>ds004514</code>.
          </BoundaryNote>
          <ProvenanceLine repo="neuro-foundation-platform" commit="v1.0" date="9 Dec 2026" rule>
            Sense-to-Silicon Edition 52 · @mehtama1234/signal-desk-ui · Single-Source Provenance Registry
          </ProvenanceLine>
        </section>
      </main>

      {/* 390px Phone Sticky Bottom Step Bar (Playbook Law 6: >= 44px tap targets) */}
      <nav className="nf-phone-dock" aria-label="Mobile room navigation">
        <button type="button" className={room === 'story' ? 'active' : ''} onClick={() => navigate('story')}>1 · Story</button>
        <button type="button" className={room === 'mechanism' ? 'active' : ''} onClick={() => navigate('mechanism')}>2 · Mech</button>
        <button type="button" className={room === 'control' ? 'active' : ''} onClick={() => navigate('control')}>3 · Live</button>
        <button type="button" className={room === 'decision' ? 'active' : ''} onClick={() => navigate('decision')}>4 · Decide</button>
      </nav>
    </div>
  );
}
