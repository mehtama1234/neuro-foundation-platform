import { useEffect } from 'react';
import type { ProvenanceEntry } from '../data/provenance';

export interface ProvenanceDrawerProps {
  entry: ProvenanceEntry | null;
  mode: 'plain' | 'technical';
  onClose: () => void;
}

/**
 * Sense-to-Silicon Sources & Provenance Drawer (Playbook Law 5 + DESIGN-SYSTEM.md).
 * Click any number in the Ruled Answer Sheet or tables to inspect:
 * What was tested -> Script/formula -> Evidence basis -> What this does not show.
 */
export function ProvenanceDrawer({ entry, mode, onClose }: ProvenanceDrawerProps) {
  useEffect(() => {
    if (!entry) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entry, onClose]);

  if (!entry) return null;

  return (
    <div className="s2s-drawer-backdrop" role="presentation" onClick={onClose}>
      <aside
        className="s2s-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="How we checked this number"
        data-drawer="open"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="s2s-drawer-head">
          <div>
            <div className="s2s-sheet-eyebrow">How we checked this · Provenance</div>
            <h3 className="s2s-drawer-title">
              {mode === 'plain' ? entry.plain_label : entry.technical_code}
            </h3>
          </div>
          <button
            type="button"
            className="s2s-drawer-close"
            onClick={onClose}
            aria-label="Close provenance drawer"
          >
            ✕
          </button>
        </div>

        <div className="s2s-drawer-body">
          <div className="s2s-drawer-hero">
            <span className="s2s-drawer-val">{entry.value}</span>
            <span className="s2s-drawer-basis">{entry.evidence_label}</span>
          </div>

          <div className="s2s-drawer-row">
            <span className="s2s-drawer-k">How it was made</span>
            <span className="s2s-drawer-v">{entry.evidence_basis}</span>
          </div>

          <div className="s2s-drawer-row">
            <span className="s2s-drawer-k">Plain English</span>
            <span className="s2s-drawer-v">{entry.plain_label}</span>
          </div>
          <div className="s2s-drawer-row">
            <span className="s2s-drawer-k">Technical Code</span>
            <span className="s2s-drawer-v s2s-mono">{entry.technical_code}</span>
          </div>
          <div className="s2s-drawer-row">
            <span className="s2s-drawer-k">Baseline / Context</span>
            <span className="s2s-drawer-v">{entry.baseline}</span>
          </div>
          <div className="s2s-drawer-row">
            <span className="s2s-drawer-k">Dataset</span>
            <span className="s2s-drawer-v">{entry.dataset}</span>
          </div>
          <div className="s2s-drawer-row">
            <span className="s2s-drawer-k">Formula / Method</span>
            <span className="s2s-drawer-v s2s-mono">{entry.formula}</span>
          </div>
          <div className="s2s-drawer-row">
            <span className="s2s-drawer-k">Verified Script</span>
            <span className="s2s-drawer-v s2s-mono">{entry.source_script}</span>
          </div>

          <div className="s2s-drawer-limit">
            <div className="s2s-sheet-eyebrow" style={{ marginBottom: 4 }}>
              What this does not show
            </div>
            <p>{entry.what_this_does_not_show}</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
