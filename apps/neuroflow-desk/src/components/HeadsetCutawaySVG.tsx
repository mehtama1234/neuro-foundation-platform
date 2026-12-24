import { useState } from 'react';
import { Card } from '@mehtama1234/signal-desk-ui';

type LayerId = 'vcsel' | 'spad' | 'pipes' | 'cortex';

const LAYERS: Record<
  LayerId,
  {
    code: string;
    name: string;
    spec: string;
    metric: string;
    why: string;
  }
> = {
  vcsel: {
    code: 'L1 · EMITTER',
    name: 'Dual-Wavelength Picosecond VCSEL Lasers',
    spec: '690 nm (HbR) + 850 nm (HbO) · <150 ps pulse width · 40 MHz rep rate',
    metric: '20 mW eye-safe NIR',
    why: 'Short picosecond bursts act like optical radar: by knowing the exact trillionth of a second light leaves the helmet, we can measure how deep it traveled.',
  },
  spad: {
    code: 'L2 · DETECTOR',
    name: 'TCSPC Single-Photon Avalanche Diode (SPAD)',
    spec: 'Time-Correlated Single-Photon Counting ASIC · 3.76 Hz full-head frame rate',
    metric: '10 ps timing bins',
    why: 'Counts individual returning photons and sorts them into arrival-time histograms — separating shallow scalp noise (273 ps) from deep cortex (957 ps).',
  },
  pipes: {
    code: 'L3 · INTERFACE',
    name: 'Spring-Loaded Hair-Parting Light Pipes',
    spec: '52 modular optode tiles · 40+ source-detector pairs per tile · zero gel',
    metric: '<5 min setup time',
    why: 'Gentle mechanical springs part dark or curly hair to reach the scalp cleanly without messy EEG gel or shaving, verified live by our cardiac SNR sieve.',
  },
  cortex: {
    code: 'L4 · TISSUE',
    name: 'Cerebral Cortex Optical Banana Path',
    spec: '1.5–2.2 cm cortical penetration · 3D MNI-152 registered hemoglobin readout',
    metric: '74% cortical weight @ 960 ps',
    why: 'Late-arriving photons curve through gray matter like a glowing banana arc, returning oxygenated (HbO) and deoxygenated (HbR) blood shifts without surgery.',
  },
};

const ORDER: LayerId[] = ['vcsel', 'spad', 'pipes', 'cortex'];

/**
 * Bespoke Architectural Cross-Section SVG: Kernel Flow 2 Optode Module Cutaway.
 * Follows editorial restraint: warm paper, espresso ink, single rust focal highlight.
 */
export function HeadsetCutawaySVG() {
  const [active, setActive] = useState<LayerId>('spad');
  const layer = LAYERS[active];

  const is = (id: LayerId) => active === id;

  return (
    <Card
      kicker="Bespoke Hardware Cutaway · Inside One Kernel Flow 2 Optode Tile"
      title="How a 4-Layer Wearable Module Reads Deep Brain Oxygen Without Surgery"
    >
      <div className="nf-mode-group" style={{ marginBottom: 14, flexWrap: 'wrap' }}>
        {ORDER.map((id, i) => (
          <button
            key={id}
            type="button"
            className={`nf-theme-toggle ${is(id) ? 'active-mode' : ''}`}
            onClick={() => setActive(id)}
          >
            L{i + 1} · {id === 'vcsel' ? 'Lasers' : id === 'spad' ? 'SPAD ASIC' : id === 'pipes' ? 'Light Pipes' : 'Cortex Path'}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 1.15fr) minmax(260px, 1fr)', gap: 20, alignItems: 'center' }}>
        <svg
          viewBox="0 0 460 320"
          style={{ width: '100%', height: 'auto', display: 'block' }}
          role="img"
          aria-label="Four-layer optical hardware cutaway of a Kernel Flow 2 optode module over scalp, skull, and cortex"
        >
          {/* Outer module housing frame */}
          <rect x="64" y="16" width="260" height="148" rx="10" fill="var(--guide-paper)" stroke="var(--guide-ink)" strokeWidth="1.5" />

          {/* L1: VCSEL Laser Emitter Board */}
          <g style={{ cursor: 'pointer' }} onClick={() => setActive('vcsel')}>
            <rect
              x="80"
              y="30"
              width="228"
              height="44"
              rx="5"
              fill={is('vcsel') ? 'rgba(154,74,34,0.14)' : 'var(--guide-sand)'}
              stroke={is('vcsel') ? 'var(--guide-rust)' : 'var(--guide-ink)'}
              strokeWidth={is('vcsel') ? 2.2 : 1.1}
            />
            <circle cx="116" cy="52" r="7" fill={is('vcsel') ? 'var(--guide-rust)' : 'var(--guide-ink)'} />
            <circle cx="142" cy="52" r="7" fill="none" stroke={is('vcsel') ? 'var(--guide-rust)' : 'var(--guide-ink)'} strokeWidth="2" />
            <text x="164" y="48" fontSize="11" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill={is('vcsel') ? 'var(--guide-rust)' : 'var(--guide-ink)'}>
              L1 · VCSEL LASERS
            </text>
            <text x="164" y="63" fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
              690 nm + 850 nm · &lt;150 ps
            </text>
          </g>

          {/* L2: TCSPC SPAD Detector ASIC */}
          <g style={{ cursor: 'pointer' }} onClick={() => setActive('spad')}>
            <rect
              x="80"
              y="88"
              width="228"
              height="48"
              rx="5"
              fill={is('spad') ? 'rgba(154,74,34,0.14)' : 'var(--guide-sand)'}
              stroke={is('spad') ? 'var(--guide-rust)' : 'var(--guide-ink)'}
              strokeWidth={is('spad') ? 2.2 : 1.1}
            />
            {/* Mini photon histogram bars inside ASIC */}
            {[6, 12, 22, 18, 10, 5].map((h, idx) => (
              <rect
                key={idx}
                x={98 + idx * 9}
                y={124 - h}
                width="6"
                height={h}
                rx="1"
                fill={is('spad') ? 'var(--guide-rust)' : 'var(--guide-ink)'}
                opacity={0.45 + idx * 0.08}
              />
            ))}
            <text x="164" y="108" fontSize="11" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill={is('spad') ? 'var(--guide-rust)' : 'var(--guide-ink)'}>
              L2 · TCSPC SPAD ASIC
            </text>
            <text x="164" y="123" fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
              10 ps photon arrival bins
            </text>
          </g>

          {/* L3: Spring-Loaded Hair-Parting Light Pipes */}
          <g style={{ cursor: 'pointer' }} onClick={() => setActive('pipes')}>
            {[116, 194, 272].map((cx) => (
              <g key={cx}>
                <rect
                  x={cx - 8}
                  y="148"
                  width="16"
                  height="42"
                  rx="3"
                  fill={is('pipes') ? 'rgba(154,74,34,0.18)' : 'var(--guide-sand)'}
                  stroke={is('pipes') ? 'var(--guide-rust)' : 'var(--guide-ink)'}
                  strokeWidth={is('pipes') ? 2.2 : 1.2}
                />
                {/* Spring zig-zag */}
                <path
                  d={`M ${cx - 5} 156 L ${cx + 5} 162 L ${cx - 5} 168 L ${cx + 5} 174 L ${cx - 5} 180`}
                  fill="none"
                  stroke={is('pipes') ? 'var(--guide-rust)' : 'var(--guide-mute)'}
                  strokeWidth="1.2"
                />
              </g>
            ))}
            <text x="336" y="173" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill={is('pipes') ? 'var(--guide-rust)' : 'var(--guide-mute)'}>
              L3 · LIGHT PIPES
            </text>
          </g>

          {/* Tissue layers: Scalp, Skull, Cerebral Cortex */}
          <rect x="34" y="190" width="320" height="22" fill="var(--guide-sand)" stroke="var(--guide-ink)" strokeWidth="1" />
          <text x="42" y="205" fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
            SCALP (273 ps shallow noise)
          </text>

          <rect x="34" y="212" width="320" height="22" fill="var(--guide-paper)" stroke="var(--guide-ink)" strokeWidth="1" />
          <text x="42" y="227" fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
            SKULL &amp; CSF (transparent window)
          </text>

          {/* L4: Cerebral Cortex + Banana Photon Arc */}
          <g style={{ cursor: 'pointer' }} onClick={() => setActive('cortex')}>
            <rect
              x="34"
              y="234"
              width="320"
              height="70"
              rx="4"
              fill={is('cortex') ? 'rgba(154,74,34,0.09)' : 'var(--guide-paper)'}
              stroke={is('cortex') ? 'var(--guide-rust)' : 'var(--guide-ink)'}
              strokeWidth={is('cortex') ? 2 : 1.2}
            />
            {/* Optical banana arc from emitter pipe (116) down into cortex and up to detector pipe (272) */}
            <path
              d="M 116 190 Q 194 316 272 190"
              fill="none"
              stroke={is('cortex') ? 'var(--guide-rust)' : 'var(--guide-ink)'}
              strokeWidth={is('cortex') ? 3.2 : 2}
              strokeDasharray={is('cortex') ? undefined : '5 4'}
            />
            <path
              d="M 116 190 Q 194 282 272 190"
              fill="none"
              stroke={is('cortex') ? 'var(--guide-rust)' : 'var(--guide-mute)'}
              strokeWidth="1.2"
              opacity="0.65"
            />
            <text x="42" y="294" fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill={is('cortex') ? 'var(--guide-rust)' : 'var(--guide-ink)'}>
              L4 · CEREBRAL CORTEX (957 ps deep arc)
            </text>
          </g>

          {/* Right-side callout labels for L1 & L2 */}
          <text x="336" y="55" fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill={is('vcsel') ? 'var(--guide-rust)' : 'var(--guide-mute)'} fontWeight={is('vcsel') ? '700' : '500'}>
            ← 2 lasers
          </text>
          <text x="336" y="116" fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill={is('spad') ? 'var(--guide-rust)' : 'var(--guide-mute)'} fontWeight={is('spad') ? '700' : '500'}>
            ← Timing chip
          </text>
          <text x="362" y="268" fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill={is('cortex') ? 'var(--guide-rust)' : 'var(--guide-mute)'} fontWeight={is('cortex') ? '700' : '500'}>
            ~2 cm depth
          </text>
        </svg>

        {/* Right-hand clean ruled readout card */}
        <div
          style={{
            border: '1px solid var(--guide-line)',
            borderTop: '2.5px solid var(--guide-ink)',
            borderRadius: 6,
            padding: '18px 20px',
            background: 'var(--guide-paper)',
          }}
        >
          <div style={{ fontSize: '0.875rem', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', color: 'var(--guide-mute)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
            {layer.code}
          </div>
          <h4 style={{ margin: '6px 0 8px', fontSize: '1.12rem', fontWeight: 700, color: 'var(--guide-ink)' }}>
            {layer.name}
          </h4>
          <div style={{ fontSize: '0.875rem', color: 'var(--guide-mute)', marginBottom: 14 }}>
            {layer.spec}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid var(--guide-line)', borderBottom: '1px solid var(--guide-line)', padding: '10px 0', marginBottom: 12 }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--guide-mute)' }}>Key Hardware Parameter</span>
            <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontWeight: 700, fontSize: '0.95rem', color: 'var(--guide-rust)' }}>
              {layer.metric}
            </span>
          </div>

          <div style={{ fontSize: '0.88rem', lineHeight: 1.5, color: 'var(--guide-ink)' }}>
            {layer.why}
          </div>
        </div>
      </div>
    </Card>
  );
}
