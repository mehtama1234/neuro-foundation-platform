/**
 * FIG. 1 — Drawing Set Edition 52 Isometric Drawing:
 * 30° isometric cutaway of a wearable TD-fNIRS + EEG cortical module.
 * Strict color discipline: 1.25px ink edges, hatched ground shadow,
 * and ONE single rust focus mark (--guide-rust) on the deep cortical photon banana path (m1/m2).
 */
export function IsoCorticalFigure() {
  return (
    <figure className="guide-figure" data-rust-focus="true">
      <svg
        viewBox="0 0 680 340"
        className="guide-iso-svg"
        role="img"
        aria-label="Figure 1: Isometric cutaway of wearable TD-fNIRS and EEG module showing shallow scalp photon path in ink and deep cortical photon banana path in rust"
      >
        <defs>
          <pattern id="guide-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.1" />
          </pattern>
          <pattern id="guide-rust-wash" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
            <line x1="0" y1="0" x2="0" y2="7" stroke="var(--guide-rust)" strokeOpacity="0.28" strokeWidth="1.2" />
          </pattern>
        </defs>

        {/* Ground plane hatched shadow */}
        <polygon points="150,275 340,325 530,275 340,225" fill="url(#guide-hatch)" />

        {/* Layer 3: Cerebral Cortex Slab (bottom isometric plate) */}
        <polygon
          points="155,220 340,270 525,220 340,170"
          fill="var(--guide-paper)"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <polygon
          points="155,220 340,270 340,292 155,242"
          fill="var(--guide-sand)"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <polygon
          points="340,270 525,220 525,242 340,292"
          fill="var(--guide-paper)"
          stroke="currentColor"
          strokeWidth="1.25"
        />

        {/* Layer 2: Skull & CSF Plate (middle translucent isometric slab) */}
        <polygon
          points="170,176 340,222 510,176 340,130"
          fill="var(--guide-paper)"
          fillOpacity="0.88"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeDasharray="4 3"
        />

        {/* Layer 1: Scalp Surface Plate (top isometric slab) */}
        <polygon
          points="180,138 340,182 500,138 340,94"
          fill="var(--guide-paper)"
          stroke="currentColor"
          strokeWidth="1.25"
        />

        {/* Wearable Hexagonal TD-fNIRS + Dry EEG Module on Scalp */}
        <polygon
          points="245,124 275,112 315,122 315,138 285,150 245,140"
          fill="var(--guide-sand)"
          stroke="currentColor"
          strokeWidth="1.35"
        />
        <circle cx="280" cy="130" r="4.5" fill="currentColor" />
        {/* Detector module 30 mm away */}
        <polygon
          points="372,126 402,114 440,124 440,140 410,152 372,142"
          fill="var(--guide-sand)"
          stroke="currentColor"
          strokeWidth="1.35"
        />
        <circle cx="406" cy="132" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />

        {/* Shallow Scalp Photon Path (m0 — ink dashed, NOT rust) */}
        <path
          d="M 280 134 Q 343 166 406 136"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeDasharray="3 3"
          strokeOpacity="0.72"
        />

        {/* SINGLE RUST FOCUS MARK: Deep Cortical Photon Banana Path (m1 / m2) */}
        <path
          d="M 280 134 C 292 225, 394 225, 406 136 C 384 202, 302 202, 280 134 Z"
          fill="url(#guide-rust-wash)"
          stroke="var(--guide-rust)"
          strokeWidth="2.0"
        />
        <circle cx="343" cy="204" r="4.5" fill="var(--guide-rust)" />

        {/* Non-crossing leader callouts */}
        {/* 1. Laser + EEG Emitter */}
        <line x1="255" y1="118" x2="110" y2="72" stroke="currentColor" strokeWidth="1" />
        <text x="16" y="64" className="guide-iso-label">1 · Gain-switched laser (&lt;150 ps)</text>
        <text x="16" y="80" className="guide-iso-sub">690 / 850 nm + active dry EEG</text>

        {/* 2. Shallow m0 arc */}
        <line x1="343" y1="152" x2="495" y2="76" stroke="currentColor" strokeWidth="1" />
        <text x="502" y="72" className="guide-iso-label">2 · Shallow scalp path (m₀)</text>
        <text x="502" y="88" className="guide-iso-sub">Mayer waves &amp; cardiac SNR QC</text>

        {/* 3. Deep Cortical Banana Path (linked to rust dot) */}
        <line x1="348" y1="204" x2="500" y2="178" stroke="var(--guide-rust)" strokeWidth="1.25" />
        <text x="506" y="174" className="guide-iso-label">3 · Deep cortical path (m₁, m₂)</text>
        <text x="506" y="190" className="guide-iso-sub">HRF-coupled ΔHbO / ΔHbR (+4 s)</text>

        {/* 4. Cortex layer */}
        <line x1="175" y1="238" x2="110" y2="255" stroke="currentColor" strokeWidth="1" />
        <text x="16" y="252" className="guide-iso-label">4 · MNI-152 Cortex</text>
        <text x="16" y="268" className="guide-iso-sub">Trait ICC 0.997 · State 0.036</text>
      </svg>
      <figcaption className="guide-fig-plate">
        <span className="guide-fig-num">FIG. 1</span>
        <span>Isometric cutaway · Not to scale · Single rust mark isolates deep cortical photon sensitivity (m₁, m₂)</span>
      </figcaption>
    </figure>
  );
}
