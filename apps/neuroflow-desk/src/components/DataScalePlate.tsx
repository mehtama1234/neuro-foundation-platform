import { useState } from 'react';
import { Card } from '@mehtama1234/signal-desk-ui';

type ScaleTier = 'demo' | 'public' | 'target';

const TIERS: Record<ScaleTier, { title: string; hours: string; squares: string; plain: string }> = {
  demo: {
    title: 'This Open Benchmark (OpenNeuro)',
    hours: '0.4–2.2 GB real Flow 2',
    squares: '< 0.01 of 1 square',
    plain: 'Proves the optical physics, 3D MNI coordinates, and Trait/State disentanglement work on real human scans today.',
  },
  public: {
    title: 'All 67 Public Academic fNIRS Datasets',
    hours: '1,955 hours combined',
    squares: '2 of 100 squares (espresso)',
    plain: 'Every open academic optical-brain study ever pooled (arXiv:2610.40277) fills just 2% of the foundation-model target.',
  },
  target: {
    title: 'Kernel Target Wearable Corpus',
    hours: '100,000+ hours (50× public)',
    squares: '98 unmeasured frontier squares',
    plain: 'Standardized wearable headsets running in everyday clinics unlock population-scale brain-age and therapy biomarkers.',
  },
};

/**
 * Bespoke Interactive SVG 100-Square Area Waffle Plate (1 square = 1,000 hours of brain recordings).
 * Shows the 50x data moat visually at a glance with strict one-rust-mark restraint.
 */
export function DataScalePlate() {
  const [tier, setTier] = useState<ScaleTier>('public');
  const info = TIERS[tier];

  return (
    <Card
      kicker="Bespoke Scale Plate · 1 Square = 1,000 Hours of Cortical Recordings"
      title="Why 100,000 Wearable Hours Breaks Neuroscience Out of Small-N Labs"
    >
      <div className="nf-grid-2" style={{ alignItems: 'center' }}>
        <div>
          <svg
            viewBox="0 0 360 360"
            style={{ width: '100%', maxWidth: 340, height: 'auto', display: 'block', margin: '0 auto' }}
            role="img"
            aria-label="10 by 10 waffle grid showing 2 filled squares for 1,955 public hours vs 98 open frontier squares for 100,000 target hours"
          >
            <defs>
              <pattern id="nf-waffle-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="var(--s2s-paper)" />
                <line x1="0" y1="0" x2="0" y2="6" stroke="var(--s2s-hair2)" strokeWidth="1.4" />
              </pattern>
            </defs>
            {Array.from({ length: 100 }).map((_, i) => {
              const r = Math.floor(i / 10);
              const c = i % 10;
              const x = 10 + c * 34;
              const y = 10 + r * 34;
              const isPublic = i < 2;
              const isFocal = i === 2 && tier === 'target';
              const fill = isPublic
                ? tier === 'demo' && i === 0
                  ? 'var(--s2s-rust)'
                  : 'var(--s2s-ink)'
                : isFocal
                  ? 'var(--s2s-rust)'
                  : 'url(#nf-waffle-hatch)';
              const stroke = isPublic || isFocal ? 'var(--s2s-ink)' : 'var(--s2s-hair2)';
              return (
                <rect
                  key={i}
                  x={x}
                  y={y}
                  width="28"
                  height="28"
                  rx="3"
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isPublic ? 1.4 : 1}
                  strokeDasharray={isPublic ? undefined : '3 2'}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setTier(i === 0 ? 'demo' : i < 2 ? 'public' : 'target')}
                />
              );
            })}
            {/* Tiny single-rust dot inside Square #1 representing this open demo */}
            <circle cx="24" cy="24" r="4" fill="var(--s2s-rust)" />
          </svg>
        </div>

        <div className="nf-stack" style={{ gap: 12 }}>
          <div className="nf-mode-group" style={{ flexWrap: 'wrap' }}>
            {(['demo', 'public', 'target'] as ScaleTier[]).map((k) => (
              <button
                key={k}
                type="button"
                className={`nf-theme-toggle ${tier === k ? 'active-mode' : ''}`}
                onClick={() => setTier(k)}
              >
                {k === 'demo' ? '0.4 hrs · Demo' : k === 'public' ? '1,955 hrs · All 67 Public' : '100,000 hrs · Target'}
              </button>
            ))}
          </div>

          <div className="s2s-sheet" style={{ marginTop: 0, boxShadow: 'none' }}>
            <div className="s2s-sheet-eyebrow">{info.squares}</div>
            <h3 className="s2s-sheet-title" style={{ marginBottom: 6 }}>{info.title}</h3>
            <div style={{ fontFamily: 'Georgia, serif', fontSize: '1.8rem', color: tier === 'target' ? 'var(--s2s-rust)' : 'var(--s2s-ink)', marginBottom: 8 }}>
              {info.hours}
            </div>
            <p className="nf-muted" style={{ margin: 0, lineHeight: 1.5 }}>{info.plain}</p>
          </div>
          <p className="nf-hint">
            Click any square on the left or switch tiers above. Sources: arXiv:2610.40277 (Oct 2026) &amp; OpenNeuro ds005927/ds006545.
          </p>
        </div>
      </div>
    </Card>
  );
}
