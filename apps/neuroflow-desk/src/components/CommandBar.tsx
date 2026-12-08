import { useEffect, useMemo, useRef, useState } from 'react';

export interface CommandItem {
  id: string;
  kind: string;
  title: string;
  sub: string;
  action: () => void;
}

export interface CommandBarProps {
  open: boolean;
  onClose: () => void;
  items: CommandItem[];
}

/**
 * Sense-to-Silicon Edition 52 Native `<dialog>` Command Bar:
 * Press `/` anywhere (or click `[ / Search ]`). Paper surface, 1px ink hairline,
 * zero shadow, Fraunces search line, ArrowUp/ArrowDown + Enter navigation.
 */
export function CommandBar({ open, onClose, items }: CommandBarProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (it) =>
        it.title.toLowerCase().includes(q) ||
        it.kind.toLowerCase().includes(q) ||
        it.sub.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  return (
    <dialog
      ref={dialogRef}
      className="s2s-cmd-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="s2s-cmd-box">
        <div className="s2s-cmd-head">
          <input
            ref={inputRef}
            type="text"
            className="s2s-cmd-input"
            placeholder="Jump to a view, benchmark, dataset, or doc…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && filtered[activeIdx]) {
                e.preventDefault();
                filtered[activeIdx].action();
                onClose();
              } else if (e.key === 'Escape') {
                onClose();
              }
            }}
          />
          <button type="button" className="nf-theme-toggle" onClick={onClose}>
            Esc
          </button>
        </div>

        <ul className="s2s-cmd-list" role="listbox">
          {filtered.length === 0 ? (
            <li className="s2s-cmd-empty">No matching views or artifacts.</li>
          ) : (
            filtered.map((item, idx) => (
              <li
                key={item.id}
                role="option"
                aria-selected={idx === activeIdx}
                className={`s2s-cmd-row ${idx === activeIdx ? 'active' : ''}`}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => {
                  item.action();
                  onClose();
                }}
              >
                <span className="s2s-cmd-kind">{item.kind}</span>
                <span className="s2s-cmd-title">{item.title}</span>
                <span className="s2s-cmd-sub">{item.sub}</span>
              </li>
            ))
          )}
        </ul>
      </div>
    </dialog>
  );
}
