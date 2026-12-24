import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BoundaryNote, Icon, ProvenanceLine } from '@mehtama1234/signal-desk-ui';
import { CommandBar, type CommandItem } from './components/CommandBar';
import { ControlRoom } from './components/ControlRoom';
import { DecisionRoom } from './components/DecisionRoom';
import { FeedbackModal } from './components/FeedbackModal';
import { FieldGuideRoom } from './components/FieldGuideRoom';
import { MechanismRoom } from './components/MechanismRoom';
import { ProvenanceDrawer } from './components/ProvenanceDrawer';
import { StoryRoom, type RoomId } from './components/StoryRoom';
import { PROVENANCE_REGISTRY, type ProvenanceEntry } from './data/provenance';
import { BINDERS } from './guide/bind';
import * as api from './guide/api';
import { VIEWS, VIEW_ORDER, type ViewId } from './guide/views';

export type LanguageMode = 'plain' | 'technical';

type ExtendedRoomId = RoomId | 'guide';

const ROOMS: { id: ExtendedRoomId; label: string }[] = [
  { id: 'story', label: 'Story room' },
  { id: 'guide', label: 'Field guide' },
  { id: 'mechanism', label: 'Mechanism room' },
  { id: 'control', label: 'Control room' },
  { id: 'decision', label: 'Decision desk' },
];
const ROOM_IDS = ROOMS.map((r) => r.id) as string[];
type Route = ViewId | ExtendedRoomId;

const PRIMARY: [Route, string][] = [
  ['story', 'Story'],
  ['guide', 'Field guide'],
  ['mechanism', 'Mechanism'],
  ['control', 'Control'],
  ['decision', 'Decision'],
  ['deck', 'Deck'],
];
const MORE: [ViewId, string][] = [
  ['home', 'Overview (Guide)'],
  ['how', 'How it works'],
  ['evidence', 'Evidence'],
  ['calculator', 'Calculator'],
  ['console', 'Console'],
  ['signals', 'Signals'],
  ['answer', 'Answer sheet'],
  ['docs', 'Docs'],
  ['whitepaper', 'Whitepaper'],
  ['offer', 'Offer recordings'],
  ['about', 'About'],
];

const DESCRIPTION_FALLBACK = 'A brain reading from a wearable light and EEG headset, sized for drug trials.';

function parseHash(): Route {
  const h = (window.location.hash || '#story').slice(1) || 'story';
  if ((VIEW_ORDER as string[]).includes(h) || ROOM_IDS.includes(h)) return h as Route;
  return 'notfound';
}

/** One Guide screen: static drawing + copy, with behaviour and live data attached by its binder. */
function View({ id }: { id: ViewId }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    const bind = BINDERS[id];
    if (!el || !bind) return;
    return bind(el);
  }, [id]);
  return <section ref={ref} className="view" id={`v-${id}`} dangerouslySetInnerHTML={{ __html: VIEWS[id].html }} />;
}

function useApiHealth() {
  const [state, setState] = useState<'checking' | 'online' | 'offline'>('checking');
  const [version, setVersion] = useState('');
  useEffect(() => {
    const ac = new AbortController();
    api
      .health(ac.signal)
      .then((h) => {
        setVersion(h.version);
        setState('online');
      })
      .catch((e) => {
        if (!api.isAbort(e)) setState('offline');
      });
    return () => ac.abort();
  }, []);
  return { state, version };
}

export function App() {
  const [route, setRoute] = useState<Route>(parseHash);
  const [lastRoom, setLastRoom] = useState<RoomId>('story');
  // Follow the reader's light or dark setting until they pick one with the theme switch.
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  );
  const [mode, setMode] = useState<LanguageMode>('plain');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [fbOpen, setFbOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [activeProv, setActiveProv] = useState<ProvenanceEntry | null>(null);
  const moreBtn = useRef<HTMLButtonElement>(null);
  const moreList = useRef<HTMLUListElement>(null);
  const firstRender = useRef(true);
  const health = useApiHealth();

  const navigate = useCallback((next: Route) => {
    if (window.location.hash !== `#${next}`) window.location.hash = next;
    else setRoute(next);
  }, []);

  useEffect(() => {
    // The kit's own theme names, so signal-desk-ui's light and dark tokens drive every colour.
    document.documentElement.dataset.theme = theme === 'dark' ? 'research-dark' : 'research-light';
  }, [theme]);

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Title, description, scroll and focus on every route change.
  useEffect(() => {
    const isRoom = ROOM_IDS.includes(route);
    if (isRoom && route !== 'guide') setLastRoom(route as RoomId);
    const room = ROOMS.find((r) => r.id === route);
    const title = isRoom ? `${room!.label} · NeuroFlow` : VIEWS[route as ViewId].title;
    const desc = isRoom ? DESCRIPTION_FALLBACK : VIEWS[route as ViewId].desc;
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', desc);
    setMenuOpen(false);
    setMoreOpen(false);
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    requestAnimationFrame(() => (document.querySelector('#main h1') as HTMLElement | null)?.focus({ preventScroll: true }));
  }, [route]);

  // Keyboard: "/" opens search, 1–4 open the original rooms, Esc closes the More menu.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === 'Escape' && moreOpen) {
        moreBtn.current?.focus();
        setMoreOpen(false);
        return;
      }
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (route === 'deck') return; // the deck owns arrow, F and Esc keys
      if (e.key === '/') {
        e.preventDefault();
        setCmdOpen(true);
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
        navigate(ROOMS[+e.key - 1].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moreOpen, route, navigate]);

  useEffect(() => {
    if (!moreOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('.more')) setMoreOpen(false);
    };
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, [moreOpen]);

  const onMoreKey = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const items = Array.from(moreList.current?.querySelectorAll<HTMLElement>('a,button') ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(i + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(i - 1 + items.length) % items.length]?.focus();
    }
  };

  const openProvenance = (id: string) => {
    setActiveProv(PROVENANCE_REGISTRY.entries.find((e) => e.id === id) ?? null);
  };

  const commandItems = useMemo<CommandItem[]>(
    () => [
      ...ROOMS.map((r, i) => ({ id: r.id, kind: `ROOM ${i + 1}`, title: r.label, sub: `key ${i + 1}`, action: () => navigate(r.id) })),
      { id: 'v-deck', kind: 'DECK', title: 'Interactive Deck', sub: VIEWS.deck.desc, action: () => navigate('deck') },
      ...MORE.map(([id, label]) => ({ id: `v-${id}`, kind: 'PAGE', title: label, sub: VIEWS[id].desc, action: () => navigate(id) })),
      { id: 'lang', kind: 'WORDS', title: mode === 'plain' ? 'Switch room labels to technical codes (ICC, MNI, HRF)' : 'Switch room labels back to plain words', sub: 'Rooms only', action: () => setMode((m) => (m === 'plain' ? 'technical' : 'plain')) },
      { id: 'fb', kind: 'FEEDBACK', title: 'Send feedback', sub: 'POST /api/feedback', action: () => setFbOpen(true) },
      { id: 'theme', kind: 'THEME', title: theme === 'light' ? 'Switch to dark' : 'Switch to paper light', sub: 'Theme', action: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')) },
    ],
    [theme, mode, navigate],
  );

  const isRoom = ROOM_IDS.includes(route);
  const moreCurrent = MORE.some(([id]) => id === route);

  return (
    <div className="s2v-app">
      <a
        className="s2v-skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          ((document.querySelector('#main h1') as HTMLElement | null) ?? document.getElementById('main'))?.focus();
        }}
      >
        Skip to content
      </a>
      <div className="s2v s2v-contents">
      <header className="site">
        <div className="wrap">
          <a className="brand" href="#story">
            <i aria-hidden="true" />
            NeuroFlow
          </a>
          <button
            type="button"
            className="btn small menu"
            aria-expanded={menuOpen}
            aria-controls="navList"
            onClick={() => setMenuOpen((o) => !o)}
          >
            Menu
          </button>
          <nav aria-label="Main">
            <ul className={`nav ${menuOpen ? 'open' : ''}`} id="navList">
              {PRIMARY.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} aria-current={route === id ? 'page' : undefined}>
                    {label}
                  </a>
                </li>
              ))}
              <li className="more">
                <button
                  ref={moreBtn}
                  type="button"
                  className={`morebtn ${moreCurrent ? 'cur' : ''}`}
                  aria-expanded={moreOpen}
                  aria-controls="moreList"
                  onClick={() => {
                    setMoreOpen((o) => !o);
                    if (!moreOpen) requestAnimationFrame(() => moreList.current?.querySelector<HTMLElement>('a')?.focus());
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setMoreOpen(true);
                      requestAnimationFrame(() => moreList.current?.querySelector<HTMLElement>('a')?.focus());
                    }
                  }}
                >
                  More
                </button>
                <ul className="sub" id="moreList" ref={moreList} hidden={!moreOpen} onKeyDown={onMoreKey}>
                  <li className="sub-sep mono" aria-hidden="true">
                    Artifacts
                  </li>
                  <li>
                    <a href="./deck/">12-Slide Investor &amp; Product Deck ↗</a>
                  </li>
                  <li>
                    <a href="./architecture-deck/">8-Slide Architecture &amp; System Design Deck ↗</a>
                  </li>
                  <li>
                    <a href="./booklet/">6-Chapter Executive Whitepaper ↗</a>
                  </li>
                  <li className="sub-sep mono" aria-hidden="true">
                    Reference Views
                  </li>
                  {MORE.map(([id, label]) => (
                    <li key={id}>
                      <a href={`#${id}`} aria-current={route === id ? 'page' : undefined}>
                        {label}
                      </a>
                    </li>
                  ))}
                  <li className="sub-sep mono" aria-hidden="true">
                    Tools
                  </li>
                  <li>
                    <button type="button" className="sub-btn" onClick={() => setFbOpen(true)}>
                      <Icon name="send" size={14} /> Send feedback
                    </button>
                  </li>
                  <li>
                    <button type="button" className="sub-btn" onClick={() => setCmdOpen(true)}>
                      <Icon name="search" size={14} /> Search <span className="mono">(/)</span>
                    </button>
                  </li>
                  <li>
                    <button type="button" className="sub-btn" onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}>
                      <Icon name="eye" size={14} /> {theme === 'light' ? 'Dark theme' : 'Paper theme'}
                    </button>
                  </li>
                </ul>
              </li>
            </ul>
          </nav>
        </div>
      </header>
      </div>

      <CommandBar open={cmdOpen} onClose={() => setCmdOpen(false)} items={commandItems} />
      <FeedbackModal open={fbOpen} room={lastRoom} mode={mode} theme={theme} onClose={() => setFbOpen(false)} />
      <ProvenanceDrawer entry={activeProv} mode={mode} onClose={() => setActiveProv(null)} />

      <main id="main" tabIndex={-1} className={isRoom ? 'rooms-main' : 's2v'}>
        {isRoom ? (
          <div className="nf-main rooms-wrap">
            <div className="s2v rooms-bar">
              <div className="wrap">
                <h1 tabIndex={-1} className="rooms-title">
                  {ROOMS.find((r) => r.id === route)!.label}
                </h1>
                <button
                  type="button"
                  className="tog mono"
                  aria-pressed={mode === 'technical'}
                  onClick={() => setMode((m) => (m === 'plain' ? 'technical' : 'plain'))}
                >
                  [ Labels: <b>{mode === 'plain' ? 'plain words' : 'technical codes'}</b> ]
                </button>
              </div>
            </div>
            {route === 'story' && <StoryRoom onNavigate={navigate} mode={mode} onOpenProvenance={openProvenance} />}
            {route === 'guide' && <FieldGuideRoom onNavigate={navigate} />}
            {route === 'mechanism' && <MechanismRoom />}
            {route === 'control' && <ControlRoom />}
            {route === 'decision' && <DecisionRoom mode={mode} onOpenProvenance={openProvenance} />}
            <section className="nf-section" id="boundary">
              <BoundaryNote>
                <strong>Every figure shows its source.</strong> Click any metric in the Answer Sheet to inspect its dataset,
                script, formula, and honest limits.
              </BoundaryNote>
              <ProvenanceLine repo="neuro-foundation-platform" commit="v1.1.0" date="12 Dec 2026" rule>
                Drawing Set · Single-Source Provenance Registry
              </ProvenanceLine>
            </section>
          </div>
        ) : (
          <View key={route} id={route as ViewId} />
        )}
      </main>

      <div className="s2v s2v-contents">
      <footer>
        <div className="wrap">
          <span>NeuroFlow · v1.1.0 · public OpenNeuro data only · not shown on patients</span>
          <span className="mono api-health" role="status">
            {health.state === 'checking' && 'API · checking…'}
            {health.state === 'online' && `API online · ${health.version}`}
            {health.state === 'offline' && 'API offline · live numbers show as —'}
          </span>
        </div>
      </footer>
      </div>
    </div>
  );
}
