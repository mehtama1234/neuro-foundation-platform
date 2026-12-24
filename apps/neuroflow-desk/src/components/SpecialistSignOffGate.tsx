import { useState } from 'react';
import { PROVENANCE_REGISTRY } from '../data/provenance';

export interface SpecialistSignOffGateProps {
  mode: 'plain' | 'technical';
}

/**
 * Playbook Laws 2 & 5 — Multi-SME Human Sign-Off Gate with Circular Architectural Stamp Seals.
 * Explicitly separates automated computer checks from real-world human clinical accountability.
 */
export function SpecialistSignOffGate({ mode }: SpecialistSignOffGateProps) {
  const [signedIds, setSignedIds] = useState<string[]>([]);
  const specialists = PROVENANCE_REGISTRY.specialists;

  const toggleStamp = (id: string) => {
    setSignedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <section className="guide-signoff-card" aria-label="Human specialist clinical sign-off gate">
      <div className="guide-signoff-head">
        <div>
          <div className="guide-sheet-eyebrow">
            Human Accountability · Automated checks do not replace licensed specialists
          </div>
          <h2 className="guide-sec-title" style={{ marginTop: 4 }}>
            Clinical Sign-Off Gate —{' '}
            <span className="guide-rust-focal">
              {signedIds.length} of {specialists.length} specialists signed
            </span>
          </h2>
        </div>
        {signedIds.length > 0 && (
          <button type="button" className="nf-theme-toggle" onClick={() => setSignedIds([])}>
            Reset Preview Stamps
          </button>
        )}
      </div>

      <p className="nf-muted" style={{ marginBottom: 16 }}>
        All 19 automated software, streaming, &amp; physics checks pass, but hospital use requires sign-off from four
        independent disciplines. Review the{' '}
        <a
          href="https://github.com/mehtama1234/neuro-foundation-platform/blob/master/docs/CLINICAL_PROTOCOL_SAP.md"
          target="_blank"
          rel="noreferrer"
          style={{ color: 'var(--guide-ink)', fontWeight: 600 }}
        >
          Clinical Protocol, SAP &amp; FDA/ANSI Review Kit →
        </a>{' '}
        or click any seal to preview the stamp state (local preview only).
      </p>

      <div className="guide-signoff-grid">
        {specialists.map((sp) => {
          const stamped = signedIds.includes(sp.id);
          return (
            <div key={sp.id} className={`guide-seal-tile ${stamped ? 'stamped' : ''}`}>
              <button
                type="button"
                className={`guide-seal-btn ${stamped ? 'stamped' : ''}`}
                onClick={() => toggleStamp(sp.id)}
                aria-pressed={stamped}
                aria-label={`${sp.role}: ${stamped ? 'Preview stamped' : 'Not yet stamped'}`}
              >
                <span className="guide-seal-inner">
                  <span className="guide-seal-state">{stamped ? 'PREVIEW' : 'WAIT'}</span>
                  <span className="guide-seal-sub">{stamped ? 'STAMPED' : 'OPEN'}</span>
                </span>
              </button>
              <div className="guide-seal-copy">
                <div className="guide-seal-role">{sp.role}</div>
                <p className="guide-seal-desc">
                  {mode === 'plain' ? sp.plain_check : sp.technical_check}
                </p>
                <div className="guide-seal-foot">
                  {stamped ? 'Local preview stamp · not a legal signature' : 'Not yet stamped · waiting on specialist'}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
