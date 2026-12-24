import { useState } from 'react';
import type { LanguageMode } from '../App';
import type { RoomId } from './StoryRoom';

export interface FeedbackModalProps {
  open: boolean;
  room: RoomId;
  mode: LanguageMode;
  theme: 'light' | 'dark';
  onClose: () => void;
}

const API_BASE =
  ((import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_API_URL || '').replace(
    /\/$/,
    '',
  );

export function FeedbackModal({ open, room, mode, theme, onClose }: FeedbackModalProps) {
  const [category, setCategory] = useState<'clarity' | 'bug' | 'clinical' | 'idea'>('clarity');
  const [rating, setRating] = useState<number>(5);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'fallback'>('idle');

  if (!open) return null;

  const buildGitHubUrl = () => {
    const title = encodeURIComponent(`[User Test · ${room}] ${category.toUpperCase()}: ${note.slice(0, 56) || 'Feedback'}`);
    const body = encodeURIComponent(
      `### User Testing Feedback\n` +
        `- **Room:** \`${room}\`\n` +
        `- **Language Mode:** \`${mode}\`\n` +
        `- **Theme:** \`${theme}\`\n` +
        `- **Clarity Rating:** ${rating} / 5\n` +
        `- **Category:** ${category}\n\n` +
        `### Notes\n${note || '(no additional notes)'}\n`,
    );
    return `https://github.com/mehtama1234/neuro-foundation-platform/issues/new?title=${title}&body=${body}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch(`${API_BASE}/api/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room, language_mode: mode, theme, category, clarity_rating: rating, note }),
      });
      if (res.ok) {
        setStatus('sent');
        setNote('');
        return;
      }
      setStatus('fallback');
    } catch {
      setStatus('fallback');
    }
  };

  return (
    <div className="guide-drawer-backdrop" role="presentation" onClick={onClose}>
      <aside
        className="guide-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="User testing feedback"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="guide-drawer-head">
          <div>
            <div className="guide-sheet-eyebrow">User Testing · Room: {room} · Mode: {mode}</div>
            <h3 className="guide-drawer-title">Report confusion, bugs, or ideas</h3>
          </div>
          <button type="button" className="guide-drawer-close" onClick={onClose} aria-label="Close feedback">
            ✕
          </button>
        </div>

        <form className="guide-drawer-body" onSubmit={handleSubmit} style={{ marginTop: 16 }}>
          <div className="guide-drawer-row">
            <span className="guide-drawer-k">How clear is this screen? (1 = confusing, 5 = instant aha)</span>
            <div className="nf-mode-group" style={{ marginTop: 6 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`nf-theme-toggle ${rating === n ? 'active-mode' : ''}`}
                  onClick={() => setRating(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="guide-drawer-row">
            <span className="guide-drawer-k">Category</span>
            <div className="nf-mode-group" style={{ marginTop: 6, flexWrap: 'wrap' }}>
              {(
                [
                  ['clarity', 'Confusing wording'],
                  ['bug', 'Bug'],
                  ['clinical', 'Clinical / Science'],
                  ['idea', 'Feature idea'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`nf-theme-toggle ${category === id ? 'active-mode' : ''}`}
                  onClick={() => setCategory(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="guide-drawer-row">
            <label htmlFor="nf-fb-note" className="guide-drawer-k">
              What worked or felt unclear?
            </label>
            <textarea
              id="nf-fb-note"
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., I wasn't sure what ICC meant until I clicked the number..."
              style={{
                marginTop: 6,
                width: '100%',
                padding: 10,
                borderRadius: 4,
                border: '1px solid var(--guide-hair2)',
                background: 'var(--guide-page)',
                color: 'var(--guide-ink)',
                fontFamily: 'inherit',
                fontSize: '0.92rem',
              }}
            />
          </div>

          <div className="nf-mode-group" style={{ marginTop: 16, flexWrap: 'wrap' }}>
            <button type="submit" className="nf-theme-toggle active-mode" disabled={status === 'sending'}>
              {status === 'sending' ? 'Saving...' : 'Submit to API'}
            </button>
            <a
              href={buildGitHubUrl()}
              target="_blank"
              rel="noreferrer"
              className="nf-theme-toggle"
              style={{ textDecoration: 'none' }}
            >
              Open Pre-Filled GitHub Issue ↗
            </a>
          </div>

          {status === 'sent' && (
            <div className="guide-drawer-limit" style={{ marginTop: 14 }}>
              <strong>Saved.</strong> Your feedback was recorded to the NeuroFlow user-testing log.
            </div>
          )}
          {status === 'fallback' && (
            <div className="guide-drawer-limit" style={{ marginTop: 14 }}>
              <strong>Static GitHub Pages mode:</strong> Live backend isn’t attached to this static host yet — click{' '}
              <strong>Open Pre-Filled GitHub Issue ↗</strong> above to log your note in 1 click.
            </div>
          )}
        </form>
      </aside>
    </div>
  );
}
