import { useEffect, useMemo, useState } from 'react';
import { simulateDTOFLocal } from '../data/telemetry';

/**
 * Playable Hero Instrument ("One Photon Pulse, Two Depths")
 * Inspired by Sense-to-Silicon's "One sum, two ways" & Bartosz Ciechanowski's physics explainers.
 * Users fire or scrub a 150 ps NIR laser pulse (t = 50 -> 2400 ps) and watch early photons
 * scatter shallowly in scalp (ink, m0) while late photons penetrate cortex (single rust mark, m1/m2).
 */
export function PhotonPulseHero() {
  const [timePs, setTimePs] = useState(960);
  const [playing, setPlaying] = useState(false);

  const shallow = useMemo(() => simulateDTOFLocal(10, 0.012, 1.0), []);
  const deep = useMemo(() => simulateDTOFLocal(30, 0.012, 1.0), []);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let t = 60;
    const step = () => {
      t += 38;
      if (t >= 2400) {
        setTimePs(960);
        setPlaying(false);
        return;
      }
      setTimePs(t);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  // Progress along shallow (peaks ~276 ps) and deep cortical banana path (peaks ~960 ps)
  const shallowProgress = Math.max(0, Math.min(1, (timePs - 40) / 520));
  const deepProgress = Math.max(0, Math.min(1, (timePs - 160) / 1400));
  const corticalSharePct = Math.round(
    Math.max(4, Math.min(96, ((timePs - 150) / 1100) * 100)),
  );
  const regime =
    timePs < 450
      ? 'Early light (0–450 ps) · Bounced off skin & skull (noise)'
      : timePs < 820
        ? 'Middle light (450–820 ps) · Crossing skull into outer brain'
        : 'Late light (820+ ps) · Reached deep brain tissue (signal)';

  // Interpolate photon pulse dot along shallow quadratic & dead-center of deep cortical banana arc
  const sx = 120 + (300 - 120) * shallowProgress;
  const sy = 96 + Math.sin(shallowProgress * Math.PI) * 26;
  const dx = 120 + (300 - 120) * deepProgress;
  const dy = 96 + Math.sin(deepProgress * Math.PI) * 78;

  // Build DTOF SVG paths
  const maxVal = Math.max(...shallow.dtof, ...deep.dtof, 1e-6);
  const toPath = (xs: number[], ys: number[], maxT: number) => {
    const pts: string[] = [];
    for (let i = 0; i < xs.length; i++) {
      if (xs[i] > maxT) break;
      const px = 28 + ((xs[i] - 40) / 2360) * 244;
      const py = 124 - (ys[i] / maxVal) * 98;
      pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const cursorX = 28 + ((Math.min(timePs, 2400) - 40) / 2360) * 244;

  return (
    <figure className="s2s-figure s2s-toy" data-rust-focus="true">
      <div className="s2s-toy-head">
        <div>
          <div className="s2s-sheet-eyebrow">Interactive Physics · How timing light lets us see inside the brain</div>
          <div className="s2s-toy-regime">{regime}</div>
        </div>
        <button
          type="button"
          className="nf-theme-toggle"
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? '[ Pause ]' : '[ ▶ Fire Light Pulse ]'}
        </button>
      </div>

      <div className="s2s-toy-grid">
        {/* Left: Isometric Scalp / Skull / Cortex Photon Path Cutaway */}
        <svg viewBox="0 0 420 235" className="s2s-iso-svg" role="img" aria-label="Interactive photon cutaway">
          <defs>
            <pattern id="toy-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
            </pattern>
            <pattern id="toy-rust" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--s2s-rust)" strokeOpacity="0.28" strokeWidth="1.1" />
            </pattern>
          </defs>

          {/* Layers: Scalp, Skull, Cortex */}
          <rect x="34" y="96" width="352" height="24" fill="var(--s2s-sand)" stroke="currentColor" strokeWidth="1.1" />
          <text x="42" y="112" className="s2s-iso-sub">Scalp (m₀ noise)</text>

          <rect x="34" y="120" width="352" height="26" fill="url(#toy-hatch)" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
          <text x="42" y="137" className="s2s-iso-sub">Skull &amp; CSF</text>

          <rect x="34" y="146" width="352" height="68" fill="var(--s2s-paper)" stroke="currentColor" strokeWidth="1.25" />
          <text x="42" y="204" className="s2s-iso-label">Cerebral Cortex (MNI-152)</text>

          {/* Emitter & Detector */}
          <rect x="108" y="76" width="24" height="20" fill="var(--s2s-ink)" rx="2" />
          <text x="120" y="68" textAnchor="middle" className="s2s-iso-sub">Laser (690/850nm)</text>

          <rect x="288" y="76" width="24" height="20" fill="var(--s2s-paper)" stroke="currentColor" strokeWidth="1.4" rx="2" />
          <text x="300" y="68" textAnchor="middle" className="s2s-iso-sub">SPAD/TDC (30 mm)</text>

          {/* Shallow path (ink dashed) */}
          <path d="M 120 96 Q 210 132 300 96" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 3" strokeOpacity="0.7" />
          <circle cx={sx} cy={sy} r="4.5" fill="currentColor" fillOpacity={timePs < 750 ? 0.95 : 0.25} />

          {/* SINGLE RUST MARK: Deep cortical banana path */}
          <path
            d="M 120 96 C 145 205, 275 205, 300 96 C 268 178, 152 178, 120 96 Z"
            fill="url(#toy-rust)"
            fillOpacity={0.25 + 0.75 * (corticalSharePct / 100)}
            stroke="var(--s2s-rust)"
            strokeWidth="1.8"
          />
          <circle cx={dx} cy={dy} r="6" fill="var(--s2s-rust)" />
        </svg>

        {/* Right: Synchronized Live DTOF Arrival Histogram */}
        <svg viewBox="0 0 290 160" className="s2s-iso-svg" role="img" aria-label="Live photon arrival histogram">
          <line x1="28" y1="124" x2="274" y2="124" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
          <line x1="28" y1="20" x2="28" y2="124" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
          {/* Ghost full curves */}
          <path d={toPath(shallow.time_ps, shallow.dtof, 2400)} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.2" strokeDasharray="2 2" />
          <path d={toPath(deep.time_ps, deep.dtof, 2400)} fill="none" stroke="var(--s2s-rust)" strokeOpacity="0.22" strokeWidth="1.2" />
          {/* Drawn up to current t */}
          <path d={toPath(shallow.time_ps, shallow.dtof, timePs)} fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d={toPath(deep.time_ps, deep.dtof, timePs)} fill="none" stroke="var(--s2s-rust)" strokeWidth="2.4" />
          {/* Vertical time hairline */}
          <line x1={cursorX} y1="18" x2={cursorX} y2="124" stroke="currentColor" strokeDasharray="3 2" strokeWidth="1.1" />
          <text x="28" y="142" className="s2s-iso-sub">0 ps</text>
          <text x="140" y="142" textAnchor="middle" className="s2s-iso-sub">Arrival time t = {timePs} ps</text>
          <text x="272" y="142" textAnchor="end" className="s2s-iso-sub">2400 ps</text>
        </svg>
      </div>

      {/* Tactile Scrub Slider + Tabular Readouts */}
      <div className="s2s-toy-controls">
        <label className="nf-slider-row" style={{ flex: 1 }}>
          <span>
            Scrub light arrival time: <strong>{timePs} ps</strong> (trillionths of a second) · Share from deep brain:{' '}
            <strong style={{ color: 'var(--s2s-rust)' }}>{corticalSharePct}%</strong>
          </span>
          <input
            type="range"
            min={60}
            max={2350}
            step={10}
            value={timePs}
            onChange={(e) => {
              setPlaying(false);
              setTimePs(Number(e.target.value));
            }}
          />
        </label>
      </div>

      <figcaption className="s2s-fig-plate">
        <span className="s2s-fig-num">FIG. 1</span>
        <span>
          Short path avg = {shallow.m1_ps} ps (skin/skull) · Long path avg = {deep.m1_ps} ps (brain tissue) · Drag slider or fire pulse
        </span>
      </figcaption>
    </figure>
  );
}
