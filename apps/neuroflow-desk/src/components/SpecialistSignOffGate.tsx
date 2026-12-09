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
    <section className="s2s-signoff-card" aria-label="Human specialist clinical sign-off gate">
      <div className="s2s-signoff-head">
        <div>
          <div className="s2s-sheet-eyebrow">
            Human Accountability · Automated checks do not replace licensed specialists
          </div>
          <h2 className="s2s-sec-title" style={{ marginTop: 4 }}>
            Clinical Sign-Off Gate —{' '}
            <span className="s2s-rust-focal">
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
          style={{ color: 'var(--s2s-ink)', fontWeight: 600 }}
        >
          Clinical Protocol, SAP &amp; FDA/ANSI Review Kit →
        </a>{' '}
        or click any seal to preview the stamp state (local preview only).
      </p>

      <div className="s2s-signoff-grid">
        {specialists.map((sp) => {
          const stamped = signedIds.includes(sp.id);
          return (
            <div key={sp.id} className={`s2s-seal-tile ${stamped ? 'stamped' : ''}`}>
              <button
                type="button"
                className={`s2s-seal-btn ${stamped ? 'stamped' : ''}`}
                onClick={() => toggleStamp(sp.id)}
                aria-pressed={stamped}
                aria-label={`${sp.role}: ${stamped ? 'Preview stamped' : 'Not yet stamped'}`}
              >
                <span className="s2s-seal-inner">
                  <span className="s2s-seal-state">{stamped ? 'PREVIEW' : 'WAIT'}</span>
                  <span className="s2s-seal-sub">{stamped ? 'STAMPED' : 'OPEN'}</span>
                </span>
              </button>
              <div className="s2s-seal-copy">
                <div className="s2s-seal-role">{sp.role}</div>
                <p className="s2s-seal-desc">
                  {mode === 'plain' ? sp.plain_check : sp.technical_check}
                </p>
                <div className="s2s-seal-foot">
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
