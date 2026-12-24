import { useState } from 'react';
import { Card } from '@mehtama1234/signal-desk-ui';

type ExpertId = 'router' | 'e1' | 'e2' | 'e3' | 'e4';

const EXPERTS: Record<
  ExpertId,
  {
    badge: string;
    title: string;
    weight: string;
    active: boolean;
    plain: string;
    tech: string;
  }
> = {
  router: {
    badge: 'SPARSE ROUTER · TOP-2 GATE',
    title: 'Adaptive Token Router (Picks 2 of 4 Experts per Brain Patch)',
    weight: '50% compute saved',
    active: true,
    plain: 'Instead of waking up the whole neural network for every millisecond of brain data, a lightweight traffic controller sends each 3D brain patch only to the 2 specialists that know it best.',
    tech: 'Top-2 gating over 4 FFN experts with auxiliary load-balancing loss (λ = 0.01); keeps full CPU forward pass at 42 ms (well inside the 265 ms 3.76 Hz Flow 2 SLA).',
  },
  e1: {
    badge: 'EXPERT 1 · ACTIVE (w = 0.58)',
    title: 'Optical Hemodynamics Specialist (Slow ΔHbO / ΔHbR)',
    weight: '0.58 routing weight',
    active: true,
    plain: 'Focuses on slow 0.01–0.5 Hz oxygen waves arriving from 2 cm deep in the cortex, separating genuine blood-flow shifts from slow baseline drift.',
    tech: 'Activated primarily on TD-fNIRS late-gate moment tokens (t ≈ 957 ps); drives 32-dim orthogonal Trait fingerprint invariance.',
  },
  e2: {
    badge: 'EXPERT 2 · STANDBY (w = 0.09)',
    title: 'Fast Electrical Oscillations Specialist (EEG Alpha / Beta / Gamma)',
    weight: '0.09 routing weight',
    active: false,
    plain: 'Listens for split-second electrical rhythms (8–40 Hz) when EEG electrodes are paired with optical sensors, capturing rapid mental states.',
    tech: 'Routes high-frequency temporal patches from OpenNeuro ds004514 simultaneous EEG-fNIRS recordings (0.9772 zero-shot cross-modal alignment).',
  },
  e3: {
    badge: 'EXPERT 3 · ACTIVE (w = 0.33)',
    title: 'Neurovascular Coupling Specialist (+4.5 s EEG → HbO Bridge)',
    weight: '0.33 routing weight',
    active: true,
    plain: 'Connects fast electrical bursts with the slower blood-oxygen wave that follows 4.5 seconds later — the core biological bridge between electricity and oxygen.',
    tech: 'Cross-attends spatial MNI-152 coordinates with temporal lag embeddings so missing EEG or optical channels can still be reconstructed cleanly.',
  },
  e4: {
    badge: 'EXPERT 4 · STANDBY (w = 0.00)',
    title: 'Motion & Scalp-Heartbeat Artifact Specialist',
    weight: '0.00 (clean patch)',
    active: false,
    plain: 'Wakes up automatically when someone blinks, shifts the helmet, or has a hair-blocked sensor — isolating noise before it can corrupt the brain score.',
    tech: 'Triggered when Welch cardiac SNR < 0.4 dB or short-gate (273 ps) variance spikes; routes corrupted tokens away from the Trait subspace.',
  },
};

/**
 * Bespoke Interactive SVG: NeuroFlow-FM Criss-Cross Attention + Sparse Top-2 MoE Architecture.
 * Editorial warm paper + espresso ink + single rust focal mark on the active route/expert.
 */
export function CrissCrossMoEPlate() {
  const [selected, setSelected] = useState<ExpertId>('e1');
  const info = EXPERTS[selected];

  const is = (id: ExpertId) => selected === id;

  return (
    <Card
      kicker="Bespoke AI Architecture · How NeuroFlow-FM Runs in 42 ms on a Laptop CPU"
      title="Criss-Cross 3D Attention &amp; Sparse Mixture-of-Experts (Top-2 Routing)"
    >
      <div className="nf-mode-group" style={{ marginBottom: 14, flexWrap: 'wrap' }}>
        {(['router', 'e1', 'e2', 'e3', 'e4'] as ExpertId[]).map((id) => (
          <button
            key={id}
            type="button"
            className={`nf-theme-toggle ${is(id) ? 'active-mode' : ''}`}
            onClick={() => setSelected(id)}
          >
            {id === 'router'
              ? 'Top-2 Router'
              : id === 'e1'
                ? 'E1 · Optical HbO'
                : id === 'e2'
                  ? 'E2 · Fast EEG'
                  : id === 'e3'
                    ? 'E3 · Coupling'
                    : 'E4 · Artifacts'}
          </button>
        ))}
      </div>

      <svg
        viewBox="0 0 760 248"
        style={{ width: '100%', height: 'auto', display: 'block' }}
        role="img"
        aria-label="NeuroFlow-FM Criss-Cross 3D Attention and Top-2 Sparse Mixture of Experts diagram"
      >
        {/* Stage 1: 3D MNI Patch Tokens */}
        <rect x="16" y="42" width="136" height="164" rx="8" fill="var(--guide-sand)" stroke="var(--guide-ink)" strokeWidth="1.3" />
        <text x="84" y="66" textAnchor="middle" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-ink)">
          3D MNI TOKENS
        </text>
        <text x="84" y="82" textAnchor="middle" fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
          60 nodes × time
        </text>
        {/* Token grid */}
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3].map((c) => (
            <rect
              key={`${r}-${c}`}
              x={38 + c * 24}
              y={96 + r * 22}
              width="18"
              height="14"
              rx="2.5"
              fill={r === 1 && c === 2 ? 'var(--guide-rust)' : 'var(--guide-paper)'}
              stroke="var(--guide-ink)"
              strokeWidth="0.9"
            />
          )),
        )}
        <text x="84" y="196" textAnchor="middle" fontSize="9" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
          Spatial × Temporal
        </text>

        {/* Connector 1 -> 2 */}
        <line x1="152" y1="124" x2="188" y2="124" stroke="var(--guide-ink)" strokeWidth="1.5" />

        {/* Stage 2: Criss-Cross Attention */}
        <rect x="188" y="54" width="132" height="140" rx="8" fill="var(--guide-paper)" stroke="var(--guide-ink)" strokeWidth="1.4" />
        <text x="254" y="78" textAnchor="middle" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-ink)">
          CRISS-CROSS
        </text>
        <text x="254" y="93" textAnchor="middle" fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
          Axial Attention
        </text>
        {/* Cross diagram */}
        <line x1="214" y1="136" x2="294" y2="136" stroke="var(--guide-ink)" strokeWidth="1.8" />
        <line x1="254" y1="106" x2="254" y2="166" stroke="var(--guide-ink)" strokeWidth="1.8" strokeDasharray="4 3" />
        <circle cx="254" cy="136" r="5.5" fill="var(--guide-ink)" />
        <text x="254" y="182" textAnchor="middle" fontSize="9" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
          Time ↔ Space axes
        </text>

        {/* Connector 2 -> 3 */}
        <line x1="320" y1="124" x2="356" y2="124" stroke="var(--guide-ink)" strokeWidth="1.5" />

        {/* Stage 3: Sparse Top-2 Router */}
        <g style={{ cursor: 'pointer' }} onClick={() => setSelected('router')}>
          <polygon
            points="400,74 446,124 400,174 354,124"
            fill={is('router') ? 'rgba(154,74,34,0.14)' : 'var(--guide-sand)'}
            stroke={is('router') ? 'var(--guide-rust)' : 'var(--guide-ink)'}
            strokeWidth={is('router') ? 2.3 : 1.4}
          />
          <text x="400" y="120" textAnchor="middle" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill={is('router') ? 'var(--guide-rust)' : 'var(--guide-ink)'}>
            TOP-2
          </text>
          <text x="400" y="135" textAnchor="middle" fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
            ROUTER
          </text>
        </g>

        {/* Stage 4: 4 Specialist Experts */}
        {[
          { id: 'e1' as ExpertId, y: 20, label: 'E1 · Optical HbO', w: '0.58', lit: true },
          { id: 'e2' as ExpertId, y: 76, label: 'E2 · Fast EEG', w: '0.09', lit: false },
          { id: 'e3' as ExpertId, y: 132, label: 'E3 · Coupling', w: '0.33', lit: true },
          { id: 'e4' as ExpertId, y: 188, label: 'E4 · Artifacts', w: '0.00', lit: false },
        ].map((ex) => {
          const sel = is(ex.id);
          const cy = ex.y + 22;
          return (
            <g key={ex.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(ex.id)}>
              {/* Route curve from router (446, 124) -> expert (506, cy) */}
              <path
                d={`M 446 124 C 474 124, 476 ${cy}, 506 ${cy}`}
                fill="none"
                stroke={sel ? 'var(--guide-rust)' : ex.lit ? 'var(--guide-ink)' : 'var(--guide-mute)'}
                strokeWidth={sel ? 2.6 : ex.lit ? 1.8 : 1}
                strokeDasharray={ex.lit ? undefined : '4 4'}
                opacity={ex.lit || sel ? 1 : 0.45}
              />
              {/* Expert box */}
              <rect
                x="506"
                y={ex.y}
                width="148"
                height="44"
                rx="6"
                fill={sel ? 'rgba(154,74,34,0.14)' : ex.lit ? 'var(--guide-paper)' : 'var(--guide-sand)'}
                stroke={sel ? 'var(--guide-rust)' : ex.lit ? 'var(--guide-ink)' : 'var(--guide-mute)'}
                strokeWidth={sel ? 2.2 : ex.lit ? 1.3 : 1}
                strokeDasharray={ex.lit || sel ? undefined : '4 3'}
              />
              <text x="518" y={ex.y + 19} fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill={sel ? 'var(--guide-rust)' : 'var(--guide-ink)'}>
                {ex.label}
              </text>
              <text x="518" y={ex.y + 34} fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
                gate w = {ex.w} {ex.lit ? '· ACTIVE' : '· idle'}
              </text>
              {/* Route curve to output (690, 124) */}
              <path
                d={`M 654 ${cy} C 674 ${cy}, 674 124, 690 124`}
                fill="none"
                stroke={sel ? 'var(--guide-rust)' : ex.lit ? 'var(--guide-ink)' : 'var(--guide-mute)'}
                strokeWidth={sel ? 2.2 : ex.lit ? 1.5 : 0.9}
                strokeDasharray={ex.lit ? undefined : '4 4'}
                opacity={ex.lit || sel ? 1 : 0.35}
              />
            </g>
          );
        })}

        {/* Stage 5: Dual Orthogonal Outputs */}
        <rect x="690" y="78" width="58" height="92" rx="6" fill="var(--guide-ink)" />
        <text x="719" y="114" textAnchor="middle" fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-paper)">
          TRAIT
        </text>
        <text x="719" y="128" textAnchor="middle" fontSize="9" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-sand)">
          32d
        </text>
        <line x1="700" y1="136" x2="738" y2="136" stroke="var(--guide-mute)" strokeWidth="0.9" />
        <text x="719" y="152" textAnchor="middle" fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-sand)">
          STATE
        </text>
      </svg>

      <div className="nf-lat-detail" style={{ marginTop: 12 }}>
        <div>
          <span className="guide-drawer-k">{info.badge}</span>
          <div style={{ marginTop: 3, fontWeight: 700, fontSize: '0.92rem' }}>{info.title}</div>
          <div style={{ marginTop: 4, fontSize: '0.875rem', color: 'var(--guide-ink)' }}>{info.plain}</div>
        </div>
        <div>
          <span className="guide-drawer-k">Engineering Detail · {info.weight}</span>
          <div style={{ marginTop: 4, fontSize: '0.875rem', color: 'var(--guide-mute)' }}>{info.tech}</div>
        </div>
      </div>
    </Card>
  );
}
