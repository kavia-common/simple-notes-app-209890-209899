import React, { useEffect, useMemo, useState } from 'react';
import './App.css';
import './styles/theme.css';
import Header from './components/Header';
import NotesList from './components/NotesList';
import NoteEditor from './components/NoteEditor';
import EmptyState from './components/EmptyState';
import useNotes from './hooks/useNotes';

// PUBLIC_INTERFACE
function App() {
  /** Main application component for the notes app.
   * Renders the layout with a header, a sidebar notes list, and the note editor.
   * Manages theme and passes handlers from the useNotes hook.
   */
  const {
    notes,
    selectedNoteId,
    selectNote,
    createNote,
    updateNote,
    deleteNote,
    loading,
    error,
    query,
    setQuery,
    savingState,
  } = useNotes();

  const [theme, setTheme] = useState('light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const selectedNote = useMemo(
    () => notes.find(n => n.id === selectedNoteId) || null,
    [notes, selectedNoteId]
  );

  return (
    <div className="app" role="application" aria-label="Notes app">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand" aria-label="Ocean Professional Notes">
            <span className="brand-mark" aria-hidden="true" />
            <span className="title">Ocean Notes</span>
          </div>
          <Header
            theme={theme}
            onToggleTheme={() => setTheme(t => (t === 'light' ? 'dark' : 'light'))}
            query={query}
            onQuery={setQuery}
          />
        </div>
      </header>

      <main className="app-main">
        <section className="panel sidebar" aria-label="Notes list">
          <div className="sidebar-header">
            <div className="sidebar-actions">
              <button className="btn primary" onClick={createNote} aria-label="Create new note">
                + New Note
              </button>
            </div>
          </div>
          <div className="list">
            <div className="list-search">
              <input
                aria-label="Filter notes"
                className="input"
                placeholder="Filter notes..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>
            <div className="list-items" role="list" aria-busy={loading}>
              <NotesList
                notes={notes}
                selectedId={selectedNoteId}
                onSelect={selectNote}
                onDelete={deleteNote}
                loading={loading}
                error={error}
              />
            </div>
          </div>
        </section>

        <section className="panel editor" aria-label="Note editor">
          {selectedNote ? (
            <NoteEditor
              note={selectedNote}
              onChange={updateNote}
              savingState={savingState}
            />
          ) : (
            <EmptyState />
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
