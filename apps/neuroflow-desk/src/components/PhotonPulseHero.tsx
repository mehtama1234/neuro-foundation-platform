import { useEffect, useMemo, useState } from 'react';
import { simulateDTOFLocal } from '../data/telemetry';

/**
 * Full-Width Cinema Playable Hero ("One Light Pulse, Two Depths") — Iteration 4
 * Features staggered multi-photon wavefront particles streaming through shallow scalp (ink)
 * and deep cortical tissue (single rust focus), synchronized with the analytical DTOF curve.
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
      t += 36;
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

  const corticalSharePct = Math.round(
    Math.max(4, Math.min(96, ((timePs - 150) / 1100) * 100)),
  );
  const regime =
    timePs < 450
      ? 'Early light (0–450 ps) · Bounced off skin & skull (surface noise)'
      : timePs < 820
        ? 'Middle light (450–820 ps) · Crossing skull into outer brain'
        : 'Late light (820+ ps) · Reached deep brain tissue (cortical signal)';

  // 5 staggered photon particles along shallow & deep arcs for visceral wavefront motion
  const offsets = [-140, -70, 0, 70, 140];
  const shallowPhotons = offsets.map((off, i) => {
    const p = Math.max(0, Math.min(1, (timePs + off - 40) / 520));
    return {
      x: 110 + (370 - 110) * p,
      y: 92 + Math.sin(p * Math.PI) * (22 + (i % 2) * 5),
      opacity: p > 0.02 && p < 0.98 && timePs < 900 ? 0.45 + 0.5 * (i === 2 ? 1 : 0.4) : 0.14,
      r: i === 2 ? 4.8 : 2.8,
    };
  });

  const deepPhotons = offsets.map((off, i) => {
    const p = Math.max(0, Math.min(1, (timePs + off - 150) / 1380));
    return {
      x: 110 + (370 - 110) * p,
      y: 92 + Math.sin(p * Math.PI) * (76 + (i - 2) * 4),
      opacity: p > 0.02 && p < 0.98 ? 0.45 + 0.55 * (i === 2 ? 1 : 0.45) : 0.2,
      r: i === 2 ? 6.2 : 3.2,
    };
  });

  const maxVal = Math.max(...shallow.dtof, ...deep.dtof, 1e-6);
  const toPath = (xs: number[], ys: number[], maxT: number) => {
    const pts: string[] = [];
    for (let i = 0; i < xs.length; i++) {
      if (xs[i] > maxT) break;
      const px = 34 + ((xs[i] - 40) / 2360) * 326;
      const py = 152 - (ys[i] / maxVal) * 120;
      pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const cursorX = 34 + ((Math.min(timePs, 2400) - 40) / 2360) * 326;

  return (
    <figure className="guide-figure guide-toy guide-cinema-toy" data-rust-focus="true">
      <div className="guide-toy-head">
        <div>
          <div className="guide-sheet-eyebrow">Interactive Physics · How timing light lets us see inside the brain</div>
          <div className="guide-toy-regime">{regime}</div>
        </div>
        <button
          type="button"
          className="nf-theme-toggle"
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? '[ Pause Pulse ]' : '[ ▶ Fire Light Pulse ]'}
        </button>
      </div>

      <div className="guide-toy-grid guide-cinema-grid">
        {/* Left: Wide Multi-Photon Scalp / Skull / Cortex Cutaway */}
        <svg viewBox="0 0 480 230" className="guide-iso-svg" role="img" aria-label="Interactive multi-photon cortical cutaway">
          <defs>
            <pattern id="toy-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
            </pattern>
            <pattern id="toy-rust" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--guide-rust)" strokeOpacity="0.26" strokeWidth="1.1" />
            </pattern>
          </defs>

          <rect x="28" y="92" width="424" height="24" fill="var(--guide-sand)" stroke="currentColor" strokeWidth="1.1" />
          <text x="36" y="108" className="guide-iso-sub">Scalp (skin &amp; heartbeat noise)</text>

          <rect x="28" y="116" width="424" height="26" fill="url(#toy-hatch)" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
          <text x="36" y="133" className="guide-iso-sub">Skull &amp; fluid</text>

          <rect x="28" y="142" width="424" height="72" fill="var(--guide-paper)" stroke="currentColor" strokeWidth="1.25" />
          <text x="36" y="204" className="guide-iso-label">Cerebral Cortex (oxygenated brain tissue)</text>

          <rect x="98" y="72" width="24" height="20" fill="var(--guide-ink)" rx="2" />
          <text x="110" y="64" textAnchor="middle" className="guide-iso-sub">Laser pulse (690/850 nm)</text>

          <rect x="358" y="72" width="24" height="20" fill="var(--guide-paper)" stroke="currentColor" strokeWidth="1.4" rx="2" />
          <text x="370" y="64" textAnchor="middle" className="guide-iso-sub">Light detector (30 mm)</text>

          {/* Shallow arc + multi-photon wavefront */}
          <path d="M 110 92 Q 240 132 370 92" fill="none" stroke="currentColor" strokeWidth="1.35" strokeDasharray="3 3" strokeOpacity="0.65" />
          {shallowPhotons.map((pt, i) => (
            <circle key={`s-${i}`} cx={pt.x} cy={pt.y} r={pt.r} fill="currentColor" fillOpacity={pt.opacity} />
          ))}

          {/* SINGLE RUST FOCUS: Deep cortical banana arc + multi-photon wavefront */}
          <path
            d="M 110 92 C 145 204, 335 204, 370 92 C 325 174, 155 174, 110 92 Z"
            fill="url(#toy-rust)"
            fillOpacity={0.28 + 0.72 * (corticalSharePct / 100)}
            stroke="var(--guide-rust)"
            strokeWidth="1.8"
          />
          {deepPhotons.map((pt, i) => (
            <circle key={`d-${i}`} cx={pt.x} cy={pt.y} r={pt.r} fill="var(--guide-rust)" fillOpacity={pt.opacity} />
          ))}
        </svg>

        {/* Right: Synchronized Live Arrival Histogram */}
        <svg viewBox="0 0 380 185" className="guide-iso-svg" role="img" aria-label="Live photon arrival histogram">
          <line x1="34" y1="152" x2="362" y2="152" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
          <line x1="34" y1="22" x2="34" y2="152" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
          <path d={toPath(shallow.time_ps, shallow.dtof, 2400)} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.2" strokeDasharray="2 2" />
          <path d={toPath(deep.time_ps, deep.dtof, 2400)} fill="none" stroke="var(--guide-rust)" strokeOpacity="0.22" strokeWidth="1.2" />
          <path d={toPath(shallow.time_ps, shallow.dtof, timePs)} fill="none" stroke="currentColor" strokeWidth="1.9" />
          <path d={toPath(deep.time_ps, deep.dtof, timePs)} fill="none" stroke="var(--guide-rust)" strokeWidth="2.5" />
          <line x1={cursorX} y1="20" x2={cursorX} y2="152" stroke="currentColor" strokeDasharray="3 2" strokeWidth="1.15" />
          <text x="34" y="170" className="guide-iso-sub">0 ps</text>
          <text x="198" y="170" textAnchor="middle" className="guide-iso-label">Arrival time t = {timePs} ps</text>
          <text x="360" y="170" textAnchor="end" className="guide-iso-sub">2400 ps</text>
        </svg>
      </div>

      {/* Engraved Detent Scrub Slider */}
      <div className="guide-toy-controls">
        <label className="nf-slider-row" style={{ flex: 1 }}>
          <span>
            Scrub light arrival time: <strong>{timePs} ps</strong> (trillionths of a second) · Share from deep brain:{' '}
            <strong style={{ color: 'var(--guide-rust)' }}>{corticalSharePct}%</strong>
          </span>
          <div className="guide-slider-wrap">
            <input
              type="range"
              className="guide-range"
              min={60}
              max={2350}
              step={10}
              value={timePs}
              onChange={(e) => {
                setPlaying(false);
                setTimePs(Number(e.target.value));
              }}
            />
            <div className="guide-detents">
              <span>273 ps · skin avg</span>
              <span>957 ps · deep cortex avg</span>
              <span>2350 ps · late tail</span>
            </div>
          </div>
        </label>
      </div>

      <figcaption className="guide-fig-plate">
        <span className="guide-fig-num">FIG. 1</span>
        <span>
          Short path avg = {shallow.m1_ps} ps (skin/skull) · Long path avg = {deep.m1_ps} ps (brain tissue) · Drag slider or fire pulse
        </span>
      </figcaption>
    </figure>
  );
}
