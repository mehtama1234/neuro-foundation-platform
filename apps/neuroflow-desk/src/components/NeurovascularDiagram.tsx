import { useMemo, useState } from 'react';
import { Card } from '@mehtama1234/signal-desk-ui';

/**
 * Bespoke Interactive SVG Visual Explainer: Neurovascular Coupling & +4.5s HRF Alignment.
 * Scrub time (0–12 s) to see how an instant EEG electrical spike drives a delayed cortical
 * oxygen wave (HbO) 4–6 seconds later — the physical basis of NeuroFlow's HRF-lagged InfoNCE.
 */
export function NeurovascularDiagram() {
  const [timeSec, setTimeSec] = useState<number>(4.5);

  const { eegPath, hboPath, hbrPath, curEeg, curHbo, curHbr } = useMemo(() => {
    const N = 120;
    const eegPts: string[] = [];
    const hboPts: string[] = [];
    const hbrPts: string[] = [];

    const evalEeg = (t: number) => {
      const burst = Math.exp(-Math.pow((t - 1.0) / 0.35, 2));
      return burst * Math.sin(t * 28.0) * 0.95 + Math.sin(t * 11.0) * 0.08;
    };
    const evalHbo = (t: number) => {
      if (t < 1.0) return 0;
      const u = t - 1.0;
      return 1.15 * Math.pow(u / 3.6, 2.6) * Math.exp(-(u - 3.6) / 1.45) - 0.22 * Math.exp(-Math.pow((u - 8.2) / 1.8, 2));
    };
    const evalHbr = (t: number) => -0.34 * evalHbo(t);

    for (let i = 0; i <= N; i++) {
      const t = (i / N) * 12.0;
      const x = 56 + (t / 12.0) * 630;
      const ye = 56 - evalEeg(t) * 28;
      const yo = 212 - evalHbo(t) * 52;
      const yr = 212 - evalHbr(t) * 52;
      eegPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${ye.toFixed(1)}`);
      hboPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yo.toFixed(1)}`);
      hbrPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yr.toFixed(1)}`);
    }

    return {
      eegPath: eegPts.join(' '),
      hboPath: hboPts.join(' '),
      hbrPath: hbrPts.join(' '),
      curEeg: evalEeg(timeSec),
      curHbo: evalHbo(timeSec),
      curHbr: evalHbr(timeSec),
    };
  }, [timeSec]);

  const scrubX = 56 + (timeSec / 12.0) * 630;
  const phaseNote =
    timeSec < 1.7
      ? 't ≈ 1.0 s · Millisecond neural firing: fast EEG spikes appear immediately while cortical blood oxygen has not moved yet.'
      : timeSec < 6.4
        ? 't ≈ 4.5–5.5 s · Peak neurovascular coupling: fresh oxygenated blood (+HbO, rust) floods the active cortex ~4.5 s after the EEG burst.'
        : 't > 6.5 s · Post-stimulus undershoot: capillary flow settles back to baseline; NeuroFlow aligns EEG(t) with fNIRS(t + 1 patch).';

  return (
    <Card
      kicker="Bespoke Physics Diagram · Why EEG &amp; Light Cancel Each Other’s Noise"
      title="Interactive Neurovascular Coupling &amp; +4.5 s HRF Alignment"
    >
      <div className="nf-nvc-wrap">
        <svg viewBox="0 0 720 264" className="nf-nvc-svg" role="img" aria-label="EEG electrical burst followed 4.5 seconds later by cortical HbO wave">
          {/* Horizontal baselines */}
          <line x1="56" y1="56" x2="686" y2="56" stroke="var(--guide-hair2)" strokeDasharray="4 4" />
          <line x1="56" y1="212" x2="686" y2="212" stroke="var(--guide-hair2)" strokeDasharray="4 4" />

          {/* Lag bridge shading between t=1.0s and t=4.6s */}
          <rect x={56 + (1.0 / 12) * 630} y="24" width={(3.6 / 12) * 630} height="218" fill="var(--guide-sand)" opacity="0.55" />
          <text
            x={56 + (2.8 / 12) * 630}
            y="102"
            textAnchor="middle"
            fontSize="11.5"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fill="var(--guide-mute)"
            fontWeight="600"
          >
            Δt ≈ 4.5 s HRF lag
          </text>

          {/* Track labels */}
          <text x="56" y="18" fontSize="11.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-ink)" fontWeight="600">
            FAST ELECTRICAL EEG (256 Hz) · NEURAL FIRING AT t = 1.0 s
          </text>
          <text x="56" y="128" fontSize="11.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-rust)" fontWeight="600">
            SLOW OPTICAL TD-fNIRS (960 ps) · CORTICAL +HbO (RUST) &amp; −HbR (DASHED)
          </text>

          {/* Waveforms */}
          <path d={eegPath} fill="none" stroke="var(--guide-ink)" strokeWidth="2.2" />
          <path d={hbrPath} fill="none" stroke="var(--guide-mute)" strokeWidth="1.8" strokeDasharray="5 4" />
          {/* SINGLE RUST FOCAL MARK: the delayed cortical HbO wave */}
          <path d={hboPath} fill="none" stroke="var(--guide-rust)" strokeWidth="3.2" strokeLinecap="round" />

          {/* Live vertical time hairline */}
          <line x1={scrubX} y1="22" x2={scrubX} y2="242" stroke="var(--guide-ink)" strokeWidth="1.6" />
          <circle cx={scrubX} cy={56 - curEeg * 28} r="4.5" fill="var(--guide-ink)" />
          <circle cx={scrubX} cy={212 - curHbo * 52} r="5.5" fill="var(--guide-rust)" />

          {/* Time axis ticks */}
          {[0, 2, 4, 6, 8, 10, 12].map((sec) => {
            const tx = 56 + (sec / 12) * 630;
            return (
              <text
                key={sec}
                x={tx}
                y="254"
                textAnchor="middle"
                fontSize="11"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fill="var(--guide-mute)"
              >
                {sec}s
              </text>
            );
          })}
        </svg>

        <label className="nf-slider-row" style={{ marginTop: 10 }}>
          <span>
            Scrub Neurovascular Timeline: <strong>t = {timeSec.toFixed(1)} s</strong> · EEG{' '}
            <code>{curEeg >= 0 ? '+' : ''}{(curEeg * 42).toFixed(1)} μV</code> · Optical{' '}
            <strong style={{ color: 'var(--guide-rust)' }}>+{(curHbo * 6.15).toFixed(2)} μM HbO</strong> ·{' '}
            <code>{(curHbr * 6.15).toFixed(2)} μM HbR</code>
          </span>
          <input
            type="range"
            className="guide-range"
            min={0}
            max={12}
            step={0.1}
            value={timeSec}
            onChange={(e) => setTimeSec(Number(e.target.value))}
          />
        </label>
        <p className="nf-hint" style={{ marginTop: 6 }}>{phaseNote}</p>
      </div>
    </Card>
  );
}
