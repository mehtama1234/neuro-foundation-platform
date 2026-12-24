/**
 * PLATE V — Hand-Crafted Architectural SVG Triptych:
 * The 5-Year Clinical Horizon (Drug Trials -> Specialty Clinics -> Routine Brain Checkups).
 * Connected by ONE continuous terracotta-rust optical light ribbon across all three waves.
 */
export function FiveYearHorizonPlate() {
  return (
    <figure className="guide-plate guide-rise" style={{ marginBottom: 20 }}>
      <div className="guide-plate-canvas" style={{ padding: '18px 14px', background: 'var(--guide-paper)' }}>
        <svg
          viewBox="0 0 920 236"
          style={{ width: '100%', height: 'auto', display: 'block' }}
          role="img"
          aria-label="Hand-crafted triptych showing the 5-year clinical evolution from drug trials to specialty clinics to routine 5-minute brain checkups"
        >
          {/* Three quiet archival panels */}
          <rect x="8" y="8" width="290" height="220" rx="8" fill="var(--guide-paper)" stroke="var(--guide-rust)" strokeWidth="2" />
          <rect x="315" y="8" width="290" height="220" rx="8" fill="var(--guide-sand)" stroke="var(--guide-hair-2)" strokeWidth="1.2" />
          <rect x="622" y="8" width="290" height="220" rx="8" fill="var(--guide-sand)" stroke="var(--guide-hair-2)" strokeWidth="1.2" />

          {/* Continuous single rust optical thread connecting all three horizons */}
          <path
            d="M 36 128 C 120 82, 200 162, 315 122 C 420 86, 510 156, 622 114 C 720 78, 810 132, 884 102"
            fill="none"
            stroke="var(--guide-rust)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {/* Panel 1: Years 1-2 Drug Trials */}
          <text x="26" y="34" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-rust)">
            WAVE 1 · YEARS 1–2
          </text>
          <text x="26" y="56" fontSize="15" fontFamily="Fraunces, Georgia, serif" fontWeight="600" fill="var(--guide-ink)">
            Rescuing Brain-Drug Trials
          </text>
          {/* Funnel bars */}
          <rect x="28" y="76" width="110" height="10" rx="2" fill="var(--guide-ink)" opacity="0.25" />
          <rect x="28" y="92" width="44" height="10" rx="2" fill="var(--guide-rust)" />
          <text x="148" y="85" fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
            390 unscreened
          </text>
          <text x="80" y="101" fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-rust)">
            110 enriched (−72%)
          </text>
          <text x="26" y="182" fontSize="11" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-ink)">
            Pharma &amp; CROs
          </text>
          <text x="26" y="202" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
            Saves $15M–$18M per trial
          </text>

          {/* Panel 2: Years 2-3 Specialty Clinics */}
          <text x="333" y="34" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-mute)">
            WAVE 2 · YEARS 2–3
          </text>
          <text x="333" y="56" fontSize="15" fontFamily="Fraunces, Georgia, serif" fontWeight="600" fill="var(--guide-ink)">
            Depression &amp; Memory Clinics
          </text>
          {/* Day-1 vs Week-2 mini waveform card */}
          <rect x="335" y="74" width="248" height="44" rx="5" fill="var(--guide-paper)" stroke="var(--guide-hair-2)" strokeWidth="1" />
          <path d="M 348 102 Q 388 80 428 100 T 508 94 T 570 86" fill="none" stroke="var(--guide-ink)" strokeWidth="1.8" />
          <path d="M 348 106 L 570 106" fill="none" stroke="var(--guide-mute)" strokeWidth="1" strokeDasharray="3 3" />
          <text x="333" y="182" fontSize="11" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-ink)">
            TMS, Ketamine &amp; Concussion
          </text>
          <text x="333" y="202" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
            Day-1 baseline vs. Week-2 shift
          </text>

          {/* Panel 3: Years 3-5 Routine Brain Care */}
          <text x="640" y="34" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-mute)">
            WAVE 3 · YEARS 3–5
          </text>
          <text x="640" y="56" fontSize="15" fontFamily="Fraunces, Georgia, serif" fontWeight="600" fill="var(--guide-ink)">
            Routine 5-Minute Checkups
          </text>
          {/* 3 headset nodes pooling into 100k-hr model */}
          {[666, 738, 810].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="92" r="14" fill="var(--guide-paper)" stroke="var(--guide-ink)" strokeWidth="1.4" />
              <circle cx={cx} cy="92" r="4" fill="var(--guide-ink)" />
            </g>
          ))}
          <text x="854" y="96" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-ink)">
            100k hrs
          </text>
          <text x="640" y="182" fontSize="11" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-ink)">
            Any Wearable Headset (OEMs)
          </text>
          <text x="640" y="202" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
            Standard checkup like a blood panel
          </text>
        </svg>
      </div>
      <figcaption className="guide-plate-cap">
        <strong>PLATE V · THE 5-YEAR CLINICAL HORIZON (HAND-CRAFTED ARCHITECTURAL PLATE)</strong>
        <span>Years 1–2 Drug Trials → Years 2–3 Specialty Clinics → Years 3–5 Routine 5-Minute Brain Checkups</span>
      </figcaption>
    </figure>
  );
}
