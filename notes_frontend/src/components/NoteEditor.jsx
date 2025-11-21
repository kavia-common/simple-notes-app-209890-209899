import React, { useEffect, useState } from 'react';

/**
 * PUBLIC_INTERFACE
 * NoteEditor
 * Renders title and content inputs with debounced autosave via onChange callback.
 */
export default function NoteEditor({ note, onChange, savingState }) {
  const [title, setTitle] = useState(note.title || '');
  const [content, setContent] = useState(note.content || '');

  useEffect(() => {
    setTitle(note.title || '');
    setContent(note.content || '');
  }, [note.id]); // When switching notes, sync local state

  useEffect(() => {
    // Keep local state in sync when external updates happen for the selected note
    setTitle(note.title || '');
    setContent(note.content || '');
  }, [note.title, note.content]);

  const saveTitle = (value) => {
    setTitle(value);
    onChange?.(note.id, { title: value });
  };

  const saveContent = (value) => {
    setContent(value);
    onChange?.(note.id, { content: value });
  };

  return (
    <>
      <div className="editor-header">
        <input
          className="editor-title"
          aria-label="Note title"
          placeholder="Untitled"
          value={title}
          onChange={(e) => saveTitle(e.target.value)}
        />
        <span className="badge" aria-live="polite">
          {savingState === 'saving' && 'Saving…'}
          {savingState === 'saved' && 'Saved'}
          {savingState === 'error' && 'Error'}
          {savingState === 'idle' && 'Idle'}
        </span>
      </div>
      <div className="editor-body">
        <textarea
          className="editor-textarea"
          aria-label="Note content"
          placeholder="Write your note here…"
          value={content}
          onChange={(e) => saveContent(e.target.value)}
        />
      </div>
      <div className="editor-footer">
        <div>Tip: Autosaves. Press <kbd>Ctrl</kbd> + <kbd>K</kbd> to focus search.</div>
        <div style={{ color: 'var(--muted)' }}>{note.id?.slice(0, 8)}</div>
      </div>
    </>
  );
}
