/**
 * PLATE VI — Hand-Crafted Architectural SVG Quadriptych:
 * Four Ways to Measure the Human Brain (Drawing Set Edition 52/57 style).
 * Strict warm paper (#f4ede1), sand (#ece3d3), espresso ink (#211a16), and ONE rust focal mark on Panel 4.
 */
export function FourToolsLandscapePlate() {
  return (
    <figure className="guide-plate guide-rise" style={{ marginBottom: 20 }}>
      <div className="guide-plate-canvas" style={{ padding: '18px 14px', background: 'var(--guide-paper)' }}>
        <svg
          viewBox="0 0 920 264"
          style={{ width: '100%', height: 'auto', display: 'block' }}
          role="img"
          aria-label="Hand-crafted four-panel architectural comparison of Hospital MRI, Gel EEG Cap, Surgical Implant, and Wearable Light plus Dry EEG"
        >
          {/* Panel 1: Hospital MRI Vault */}
          <g transform="translate(8, 8)">
            <rect x="0" y="0" width="214" height="246" rx="8" fill="var(--guide-sand)" stroke="var(--guide-hair-2)" strokeWidth="1.2" />
            <text x="14" y="24" fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-mute)">
              01 · HOSPITAL MRI
            </text>
            {/* Magnet gantry */}
            <rect x="44" y="48" width="126" height="114" rx="18" fill="var(--guide-paper)" stroke="var(--guide-ink)" strokeWidth="2" />
            <circle cx="107" cy="100" r="34" fill="var(--guide-sand)" stroke="var(--guide-ink)" strokeWidth="2" />
            <circle cx="107" cy="100" r="22" fill="none" stroke="var(--guide-mute)" strokeWidth="1.2" strokeDasharray="4 3" />
            {/* Patient table sliding in */}
            <rect x="78" y="114" width="58" height="10" rx="2" fill="var(--guide-ink)" />
            <rect x="88" y="124" width="38" height="38" fill="var(--guide-paper)" stroke="var(--guide-ink)" strokeWidth="1.5" />
            <line x1="20" y1="162" x2="194" y2="162" stroke="var(--guide-ink)" strokeWidth="1.4" />
            <text x="107" y="196" textAnchor="middle" fontSize="12" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-ink)">
              $3M+ Shielded Vault
            </text>
            <text x="107" y="216" textAnchor="middle" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
              45–60 min · 30-person labs
            </text>
          </g>

          {/* Panel 2: Wired Gel EEG Cap */}
          <g transform="translate(238, 8)">
            <rect x="0" y="0" width="214" height="246" rx="8" fill="var(--guide-sand)" stroke="var(--guide-hair-2)" strokeWidth="1.2" />
            <text x="14" y="24" fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-mute)">
              02 · GEL EEG CAP
            </text>
            {/* Head outline */}
            <circle cx="88" cy="106" r="34" fill="var(--guide-paper)" stroke="var(--guide-ink)" strokeWidth="2" />
            {/* Electrode dots on scalp */}
            {[
              [66, 86], [82, 76], [100, 76], [114, 88], [74, 102], [96, 98],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r="3.2" fill="var(--guide-ink)" />
                <path
                  d={`M ${cx} ${cy} Q ${cx + 38} ${cy - 18}, 168 ${88 + idx * 10}`}
                  fill="none"
                  stroke="var(--guide-mute)"
                  strokeWidth="1.1"
                />
              </g>
            ))}
            {/* Rolling amplifier cart */}
            <rect x="164" y="82" width="32" height="72" rx="4" fill="var(--guide-paper)" stroke="var(--guide-ink)" strokeWidth="1.6" />
            <line x1="170" y1="96" x2="190" y2="96" stroke="var(--guide-ink)" strokeWidth="1.2" />
            <line x1="170" y1="108" x2="190" y2="108" stroke="var(--guide-ink)" strokeWidth="1.2" />
            <line x1="20" y1="162" x2="194" y2="162" stroke="var(--guide-ink)" strokeWidth="1.4" />
            <text x="107" y="196" textAnchor="middle" fontSize="12" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-ink)">
              30–45 min Sticky Gel
            </text>
            <text x="107" y="216" textAnchor="middle" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
              Surface only · motion noise
            </text>
          </g>

          {/* Panel 3: Surgical Brain Implant */}
          <g transform="translate(468, 8)">
            <rect x="0" y="0" width="214" height="246" rx="8" fill="var(--guide-sand)" stroke="var(--guide-hair-2)" strokeWidth="1.2" />
            <text x="14" y="24" fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-mute)">
              03 · SURGICAL IMPLANT
            </text>
            {/* Operating room overhead lamp */}
            <line x1="107" y1="36" x2="107" y2="54" stroke="var(--guide-ink)" strokeWidth="2.2" />
            <path d="M 72 68 Q 107 44 142 68 Z" fill="var(--guide-paper)" stroke="var(--guide-ink)" strokeWidth="1.8" />
            <line x1="86" y1="74" x2="94" y2="98" stroke="var(--guide-mute)" strokeWidth="1.1" strokeDasharray="3 3" />
            <line x1="128" y1="74" x2="120" y2="98" stroke="var(--guide-mute)" strokeWidth="1.1" strokeDasharray="3 3" />
            {/* Open craniotomy chip silhouette */}
            <circle cx="107" cy="126" r="28" fill="var(--guide-paper)" stroke="var(--guide-ink)" strokeWidth="1.8" />
            <rect x="97" y="114" width="20" height="14" rx="2" fill="var(--guide-ink)" />
            <line x1="102" y1="128" x2="102" y2="144" stroke="var(--guide-ink)" strokeWidth="1.3" />
            <line x1="107" y1="128" x2="107" y2="146" stroke="var(--guide-ink)" strokeWidth="1.3" />
            <line x1="112" y1="128" x2="112" y2="144" stroke="var(--guide-ink)" strokeWidth="1.3" />
            <line x1="20" y1="162" x2="194" y2="162" stroke="var(--guide-ink)" strokeWidth="1.4" />
            <text x="107" y="196" textAnchor="middle" fontSize="12" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-ink)">
              $100k+ Brain Surgery
            </text>
            <text x="107" y="216" textAnchor="middle" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
              Severe paralysis only
            </text>
          </g>

          {/* Panel 4: Wearable Optical + Dry EEG (THE SINGLE RUST FOCAL MARK) */}
          <g transform="translate(698, 8)">
            <rect x="0" y="0" width="214" height="246" rx="8" fill="var(--guide-paper)" stroke="var(--guide-rust)" strokeWidth="2.2" />
            <text x="14" y="24" fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-rust)">
              04 · WEARABLE LIGHT + EEG
            </text>
            {/* Calm head profile */}
            <circle cx="107" cy="108" r="38" fill="var(--guide-sand)" stroke="var(--guide-ink)" strokeWidth="2" />
            {/* Sleek wireless headband */}
            <rect x="67" y="84" width="80" height="16" rx="6" fill="var(--guide-ink)" />
            <circle cx="84" cy="92" r="3" fill="var(--guide-paper)" />
            <circle cx="130" cy="92" r="3" fill="var(--guide-paper)" />
            {/* THE ONE RUST FOCAL MARK: deep cortical photon banana arc */}
            <path d="M 84 100 Q 107 140 130 100" fill="none" stroke="var(--guide-rust)" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 84 100 Q 107 114 130 100" fill="none" stroke="var(--guide-ink)" strokeWidth="1.2" strokeDasharray="3 3" />
            <line x1="20" y1="162" x2="194" y2="162" stroke="var(--guide-rust)" strokeWidth="1.5" />
            <text x="107" y="196" textAnchor="middle" fontSize="12" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-rust)">
              &lt;5 min · Normal Chair
            </text>
            <text x="107" y="216" textAnchor="middle" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
              2 cm cortex + dry EEG
            </text>
          </g>
        </svg>
      </div>
      <figcaption className="guide-plate-cap">
        <strong>PLATE VI · FOUR WAYS TO READ A BRAIN (HAND-CRAFTED ARCHITECTURAL PLATE)</strong>
        <span>Hospital MRI Vault · Wired Gel EEG · Surgical Implant · Wearable Light + Dry EEG (rust focus)</span>
      </figcaption>
    </figure>
  );
}
