import React from 'react';

/**
 * PUBLIC_INTERFACE
 * NotesList
 * Renders a list of notes with selection and per-item delete button.
 */
export default function NotesList({ notes, selectedId, onSelect, onDelete, loading, error }) {
  if (error) {
    return <div role="alert" style={{ padding: 14, color: 'var(--error)' }}>Error: {error}</div>;
  }
  if (loading && notes.length === 0) {
    return <div style={{ padding: 14 }}>Loading notes…</div>;
  }
  if (!loading && notes.length === 0) {
    return <div style={{ padding: 14, color: 'var(--muted)' }}>No notes yet. Create a new note to get started.</div>;
  }

  return (
    <>
      {notes.map((n) => (
        <div
          key={n.id}
          role="listitem"
          className={`note-item ${selectedId === n.id ? 'active' : ''}`}
          onClick={() => onSelect?.(n.id)}
          onKeyDown={(e) => { if (e.key === 'Enter') onSelect?.(n.id); }}
          tabIndex={0}
          aria-selected={selectedId === n.id}
        >
          <div>
            <div className="note-title">{n.title || 'Untitled'}</div>
            <div className="note-snippet">{(n.content || '').slice(0, 120) || 'No content yet.'}</div>
            <div className="note-meta">{formatDate(n.updated_at || n.created_at)}</div>
          </div>
          <div className="note-actions" onClick={(e) => e.stopPropagation()}>
            <button
              className="btn danger"
              aria-label={`Delete note ${n.title || n.id}`}
              onClick={() => onDelete?.(n.id)}
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </>
  );
}

function formatDate(d) {
  try {
    const dt = new Date(d);
    return `Updated ${dt.toLocaleString()}`;
  } catch {
    return '';
  }
}
