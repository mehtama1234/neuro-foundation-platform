import { useEffect } from 'react';
import type { ProvenanceEntry } from '../data/provenance';

export interface ProvenanceDrawerProps {
  entry: ProvenanceEntry | null;
  mode: 'plain' | 'technical';
  onClose: () => void;
}

/**
 * Drawing Set Sources & Provenance Drawer (Playbook Law 5 + DESIGN-SYSTEM.md).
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
    <div className="guide-drawer-backdrop" role="presentation" onClick={onClose}>
      <aside
        className="guide-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="How we checked this number"
        data-drawer="open"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="guide-drawer-head">
          <div>
            <div className="guide-sheet-eyebrow">How we checked this · Provenance</div>
            <h3 className="guide-drawer-title">
              {mode === 'plain' ? entry.plain_label : entry.technical_code}
            </h3>
          </div>
          <button
            type="button"
            className="guide-drawer-close"
            onClick={onClose}
            aria-label="Close provenance drawer"
          >
            ✕
          </button>
        </div>

        <div className="guide-drawer-body">
          <div className="guide-drawer-hero">
            <span className="guide-drawer-val">{entry.value}</span>
            <span className="guide-drawer-basis">{entry.evidence_label}</span>
          </div>

          <div className="guide-drawer-row">
            <span className="guide-drawer-k">How it was made</span>
            <span className="guide-drawer-v">{entry.evidence_basis}</span>
          </div>

          <div className="guide-drawer-row">
            <span className="guide-drawer-k">Plain English</span>
            <span className="guide-drawer-v">{entry.plain_label}</span>
          </div>
          <div className="guide-drawer-row">
            <span className="guide-drawer-k">Technical Code</span>
            <span className="guide-drawer-v guide-mono">{entry.technical_code}</span>
          </div>
          <div className="guide-drawer-row">
            <span className="guide-drawer-k">Baseline / Context</span>
            <span className="guide-drawer-v">{entry.baseline}</span>
          </div>
          <div className="guide-drawer-row">
            <span className="guide-drawer-k">Dataset</span>
            <span className="guide-drawer-v">{entry.dataset}</span>
          </div>
          <div className="guide-drawer-row">
            <span className="guide-drawer-k">Formula / Method</span>
            <span className="guide-drawer-v guide-mono">{entry.formula}</span>
          </div>
          <div className="guide-drawer-row">
            <span className="guide-drawer-k">Verified Script</span>
            <span className="guide-drawer-v guide-mono">{entry.source_script}</span>
          </div>

          <div className="guide-drawer-limit">
            <div className="guide-sheet-eyebrow" style={{ marginBottom: 4 }}>
              What this does not show
            </div>
            <p>{entry.what_this_does_not_show}</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
