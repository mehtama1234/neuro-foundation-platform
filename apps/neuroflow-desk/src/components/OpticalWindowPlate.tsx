import { useState } from 'react';
import { Card } from '@mehtama1234/signal-desk-ui';

type ProbeNm = 690 | 805 | 850;

const PROBES: Record<ProbeNm, { title: string; role: string; note: string }> = {
  690: {
    title: '690 nm · Deoxy-Hemoglobin (HbR) Laser',
    role: 'Absorbed ~5× more strongly by deoxygenated blood than oxygenated blood',
    note: 'When a brain region fires and fresh oxygen flushes out HbR, 690 nm absorption drops sharply — anchoring the first half of the 2×2 matrix inversion.',
  },
  805: {
    title: '805 nm · Isosbestic Crossover Point',
    role: 'HbO and HbR absorb light equally (~0.80 cm⁻¹/mM)',
    note: 'Tracks total blood volume independent of oxygenation. Straddling 690 nm below and 850 nm above this crossover maximizes signal-to-noise separation.',
  },
  850: {
    title: '850 nm · Oxy-Hemoglobin (HbO) Laser',
    role: 'Dominated by oxygenated hemoglobin inside the near-infrared optical window',
    note: 'Skin, skull, and water stay nearly transparent here, letting late-arriving 960 ps photons probe ~2 cm into cerebral cortex without surgery.',
  },
};

/**
 * Bespoke Interactive SVG: The 650–950 nm Near-Infrared Optical Window & Hemoglobin Absorption Spectra.
 * Explains WHY Kernel Flow 2 pairs 690 nm + 850 nm lasers to read brain oxygen through intact skull.
 */
export function OpticalWindowPlate() {
  const [nm, setNm] = useState<ProbeNm>(850);
  const info = PROBES[nm];

  const xOf = (w: number) => 58 + ((w - 650) / 300) * 628;
  // Analytical smooth molar extinction curves (illustrative log-scale shape across 650-950 nm)
  const hboPts: string[] = [];
  const hbrPts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const w = 650 + (i / 60) * 300;
    const x = xOf(w);
    // HbO rises smoothly from 650 -> 900 nm
    const hbo = 0.25 + 0.95 * Math.pow((w - 640) / 310, 1.35);
    // HbR starts high at 650, peaks near 758 nm, dips past 805 nm
    const hbr = 1.55 * Math.exp(-(w - 650) / 115) + 0.36 * Math.exp(-Math.pow((w - 758) / 26, 2)) + 0.42;
    const yo = 206 - hbo * 96;
    const yr = 206 - hbr * 86;
    hboPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yo.toFixed(1)}`);
    hbrPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yr.toFixed(1)}`);
  }

  return (
    <Card
      kicker="Bespoke Optical Physics · Why Two Near-Infrared Laser Colors See Through Skull"
      title="The 650–900 nm Biological Optical Window (690 nm &amp; 850 nm Probes)"
    >
      <div className="nf-mode-group" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
        {([690, 805, 850] as ProbeNm[]).map((w) => (
          <button
            key={w}
            type="button"
            className={`nf-theme-toggle ${nm === w ? 'active-mode' : ''}`}
            onClick={() => setNm(w)}
          >
            {w} nm {w === 690 ? '· HbR laser' : w === 805 ? '· Crossover' : '· HbO laser'}
          </button>
        ))}
      </div>

      <svg
        viewBox="0 0 720 242"
        style={{ width: '100%', height: 'auto', display: 'block' }}
        role="img"
        aria-label="Near-infrared optical window showing HbO and HbR absorption spectra at 690 nm and 850 nm"
      >
        {/* Shaded biological optical window (650 - 900 nm) */}
        <rect x={xOf(650)} y="26" width={xOf(900) - xOf(650)} height="180" fill="var(--guide-sand)" opacity="0.5" />
        <text
          x={(xOf(650) + xOf(900)) / 2}
          y="42"
          textAnchor="middle"
          fontSize="11"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fill="var(--guide-mute)"
          fontWeight="600"
        >
          BIOLOGICAL OPTICAL WINDOW (SKIN &amp; WATER NEARLY TRANSPARENT)
        </text>

        {/* Axes */}
        <line x1="58" y1="206" x2="686" y2="206" stroke="var(--guide-ink)" strokeWidth="1.4" />
        <line x1="58" y1="26" x2="58" y2="206" stroke="var(--guide-ink)" strokeWidth="1.4" />

        {/* Vertical laser markers */}
        {([690, 805, 850] as ProbeNm[]).map((w) => {
          const px = xOf(w);
          const active = w === nm;
          return (
            <g key={w} style={{ cursor: 'pointer' }} onClick={() => setNm(w)}>
              <line
                x1={px}
                y1="70"
                x2={px}
                y2="206"
                stroke={active ? 'var(--guide-rust)' : 'var(--guide-mute)'}
                strokeWidth={active ? 2.4 : 1.3}
                strokeDasharray={active ? undefined : '4 4'}
              />
              <text
                x={px}
                y="62"
                textAnchor="middle"
                fontSize="11.5"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fill={active ? 'var(--guide-rust)' : 'var(--guide-mute)'}
                fontWeight="700"
              >
                {w} nm
              </text>
            </g>
          );
        })}

        {/* Curves: HbR dashed espresso, HbO single rust focal mark */}
        <path d={hbrPts.join(' ')} fill="none" stroke="var(--guide-ink)" strokeWidth="2.4" strokeDasharray="6 4" />
        <path d={hboPts.join(' ')} fill="none" stroke="var(--guide-rust)" strokeWidth="3.2" strokeLinecap="round" />

        {/* Curve labels */}
        <text x={xOf(712)} y="82" fontSize="11.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-ink)" fontWeight="600">
          HbR (deoxy, dashed)
        </text>
        <text x={xOf(864)} y="100" fontSize="11.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-rust)" fontWeight="600">
          HbO (oxy, rust)
        </text>

        {/* Wavelength ticks */}
        {[650, 700, 750, 800, 850, 900, 950].map((w) => (
          <text
            key={w}
            x={xOf(w)}
            y="224"
            textAnchor="middle"
            fontSize="11"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fill="var(--guide-mute)"
          >
            {w} nm
          </text>
        ))}
      </svg>

      <div className="nf-lat-detail" style={{ marginTop: 10 }}>
        <div>
          <span className="guide-drawer-k">{info.title}</span>
          <div style={{ marginTop: 3, fontWeight: 600, fontSize: '0.88rem' }}>{info.role}</div>
        </div>
        <div>
          <span className="guide-drawer-k">Why this wavelength matters</span>
          <div style={{ marginTop: 3, fontSize: '0.88rem', color: 'var(--guide-mute)' }}>{info.note}</div>
        </div>
      </div>
    </Card>
  );
}
