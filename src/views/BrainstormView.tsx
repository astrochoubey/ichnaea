import { useState } from 'react';
import { ArrowRight, Highlighter, Plus, Strikethrough, Trash2 } from 'lucide-react';
import { useIchnaea } from '../state/IchnaeaContext';
import { uid } from '../lib/dates';
import type { BrainstormNote, HighlightColor } from '../types/ichnaea';
import { ConfirmDialog } from '../components/ConfirmDialog';

type FilterMode = 'all' | 'highlights' | 'struck';

const HIGHLIGHT_OPTIONS: { id: HighlightColor; label: string; bg: string }[] = [
  { id: 'yellow', label: 'Butter yellow', bg: 'var(--hl-yellow)' },
  { id: 'coral', label: 'Blush coral', bg: 'var(--hl-coral)' },
  { id: 'mint', label: 'Sage mint', bg: 'var(--hl-mint)' },
  { id: 'lilac', label: 'Lilac mauve', bg: 'var(--hl-lilac)' },
];

export function BrainstormView() {
  const { yearData, updateYear, setActiveNav, notify } = useIchnaea();
  const [newIdea, setNewIdea] = useState('');
  const [activeMarker, setActiveMarker] = useState<HighlightColor>('yellow');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<BrainstormNote | null>(null);

  const addIdea = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newIdea.trim();
    if (!text) return;
    const note: BrainstormNote = {
      id: uid('bn'),
      text,
      highlight: 'none',
      strikethrough: false,
      createdAt: new Date().toISOString(),
    };
    updateYear((prev) => ({
      ...prev,
      brainstormNotes: [note, ...prev.brainstormNotes],
    }));
    setNewIdea('');
  };

  const toggleHighlight = (id: string, color: HighlightColor) => {
    updateYear((prev) => ({
      ...prev,
      brainstormNotes: prev.brainstormNotes.map((n) =>
        n.id === id ? { ...n, highlight: n.highlight === color ? 'none' : color } : n
      ),
    }));
  };

  const toggleStrike = (id: string) => {
    updateYear((prev) => ({
      ...prev,
      brainstormNotes: prev.brainstormNotes.map((n) =>
        n.id === id ? { ...n, strikethrough: !n.strikethrough } : n
      ),
    }));
  };

  const commitEdit = (id: string) => {
    const trimmed = editingText.trim();
    if (!trimmed) {
      setEditingId(null);
      return;
    }
    updateYear((prev) => ({
      ...prev,
      brainstormNotes: prev.brainstormNotes.map((n) => (n.id === id ? { ...n, text: trimmed } : n)),
    }));
    setEditingId(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    updateYear((prev) => ({
      ...prev,
      brainstormNotes: prev.brainstormNotes.filter((n) => n.id !== deleteTarget.id),
    }));
    setDeleteTarget(null);
    notify('Brainstorm note deleted.');
  };

  const filtered = yearData.brainstormNotes.filter((n) => {
    if (filter === 'highlights') return n.highlight !== 'none' && !n.strikethrough;
    if (filter === 'struck') return n.strikethrough;
    return true;
  });

  const highlightCount = yearData.brainstormNotes.filter((n) => n.highlight !== 'none' && !n.strikethrough).length;

  return (
    <div>
      <div className="denim-header" style={{ paddingTop: 20, paddingBottom: 20 }}>
        <div>
          <span className="denim-year-badge">{yearData.year} · Explore</span>
          <h1 className="denim-header-title">Yearly Brainstorming Space</h1>
          <p className="denim-header-sub">
            Brain-dump freely. Highlight ideas worth keeping, strike through the ones that no longer fit, and carry your highlights directly into Yearly Goals.
          </p>
        </div>
        <button type="button" className="denim-btn" onClick={() => setActiveNav('goals')}>
          Open Goals ({highlightCount} highlights) <ArrowRight size={14} />
        </button>
      </div>

      <div className="spread-side">
        {/* Left: Graph-paper Idea Pad */}
        <div className="page-left surface-graph" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <form onSubmit={addIdea} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              className="input"
              style={{ flex: '1 1 260px' }}
              value={newIdea}
              onChange={(e) => setNewIdea(e.target.value)}
              placeholder="Write anything you want to try, learn, achieve, or change…"
              aria-label="New brainstorm idea"
            />
            <button type="submit" className="btn-primary">
              <Plus size={15} /> Add Note
            </button>
          </form>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div className="segmented" role="tablist" aria-label="Filter brainstorm notes">
              <button type="button" role="tab" aria-selected={filter === 'all'} onClick={() => setFilter('all')}>
                All ({yearData.brainstormNotes.length})
              </button>
              <button type="button" role="tab" aria-selected={filter === 'highlights'} onClick={() => setFilter('highlights')}>
                Highlights ({highlightCount})
              </button>
              <button type="button" role="tab" aria-selected={filter === 'struck'} onClick={() => setFilter('struck')}>
                Crossed Out ({yearData.brainstormNotes.filter((n) => n.strikethrough).length})
              </button>
            </div>

            <div className="marker-toolbar" role="group" aria-label="Active highlighter color">
              <span className="muted" style={{ fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Highlighter size={13} /> Marker:
              </span>
              {HIGHLIGHT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className="swatch-dot"
                  style={{ backgroundColor: opt.bg }}
                  aria-label={`Set active marker to ${opt.label}`}
                  aria-pressed={activeMarker === opt.id}
                  onClick={() => setActiveMarker(opt.id)}
                />
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <h3 className="empty-title">
                {filter === 'all' ? 'Blank graph paper — ready when you are' : 'Nothing matches this filter'}
              </h3>
              <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                {filter === 'all'
                  ? 'Add a rough thought above. No need to organize it yet — you can highlight or strike ideas later.'
                  : 'Switch back to All to see your full brainstorm pad.'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filtered.map((note) => (
                <article
                  key={note.id}
                  className="paper-card"
                  style={{
                    padding: '12px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  {editingId === note.id ? (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        className="input"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitEdit(note.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        autoFocus
                      />
                      <button type="button" className="btn-primary" onClick={() => commitEdit(note.id)}>
                        Save
                      </button>
                    </div>
                  ) : (
                    <div
                      onDoubleClick={() => {
                        setEditingId(note.id);
                        setEditingText(note.text);
                      }}
                      title="Double-click to edit"
                      style={{ fontSize: 15, lineHeight: 1.55, cursor: 'text' }}
                    >
                      <span
                        className={`${note.highlight !== 'none' ? `hl-${note.highlight}` : ''} ${
                          note.strikethrough ? 'checked-text' : ''
                        }`}
                      >
                        {note.text}
                      </span>
                      {note.isSample && (
                        <span className="sample-pill" style={{ marginLeft: 8 }}>
                          Sample
                        </span>
                      )}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ padding: '3px 9px', fontSize: 12 }}
                        onClick={() => toggleHighlight(note.id, activeMarker)}
                      >
                        <Highlighter size={12} />
                        {note.highlight === activeMarker ? 'Unhighlight' : 'Highlight'}
                      </button>
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{
                          padding: '3px 9px',
                          fontSize: 12,
                          borderColor: note.strikethrough ? 'var(--accent-vermilion)' : undefined,
                          color: note.strikethrough ? 'var(--accent-vermilion)' : undefined,
                        }}
                        onClick={() => toggleStrike(note.id)}
                      >
                        <Strikethrough size={12} />
                        {note.strikethrough ? 'Restore' : 'Strike'}
                      </button>
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ padding: '3px 9px', fontSize: 12 }}
                        onClick={() => {
                          setEditingId(note.id);
                          setEditingText(note.text);
                        }}
                      >
                        Edit
                      </button>
                    </div>
                    <button
                      type="button"
                      className="icon-btn compact danger"
                      aria-label="Delete brainstorm note"
                      onClick={() => setDeleteTarget(note)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Right: Free-form Unstructured Writing Pad */}
        <aside className="page-right" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <div className="eyebrow">Open Margin Notes</div>
            <h2 className="serif" style={{ margin: '2px 0 0', fontSize: '1.2rem' }}>Free-form scratchpad</h2>
            <p className="muted" style={{ margin: '4px 0 0', fontSize: 13 }}>
              Write messy paragraphs here — everything autosaves as you type.
            </p>
          </div>
          <textarea
            className="textarea surface-ruled"
            style={{
              minHeight: 340,
              lineHeight: '32px',
              padding: '12px 16px',
              fontFamily: 'var(--font-display)',
              fontSize: '1.02rem',
            }}
            value={yearData.brainstormScratch}
            onChange={(e) =>
              updateYear((prev) => ({
                ...prev,
                brainstormScratch: e.target.value,
              }))
            }
            placeholder="What did last year teach you? What do you want more space for this year?"
            aria-label="Free-form brainstorm scratchpad"
          />
          <div className="butter-note" style={{ fontSize: 13 }}>
            <strong>Tip:</strong> Highlighted notes appear automatically in the side panel when you open <strong>Yearly Goals</strong>.
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete brainstorm note?"
        description={deleteTarget ? `Remove "${deleteTarget.text.slice(0, 80)}"? This cannot be undone.` : ''}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
