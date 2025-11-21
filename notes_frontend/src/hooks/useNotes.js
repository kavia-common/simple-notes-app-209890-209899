import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createNote as apiCreate, deleteNote as apiDelete, listNotes as apiList, updateNote as apiUpdate, subscribeNotes } from '../services/notesApi';

// PUBLIC_INTERFACE
export default function useNotes() {
  /** Manage notes state including CRUD actions, selection, search, and realtime sync. */
  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingState, setSavingState] = useState('idle'); // idle | saving | saved | error
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const debounceTimer = useRef(null);

  const refresh = useCallback(async (q = '') => {
    setLoading(true);
    setError('');
    try {
      const data = await apiList(q);
      setNotes(data);
      // Keep selection valid
      if (data.length > 0 && !data.find(n => n.id === selectedNoteId)) {
        setSelectedNoteId(data[0].id);
      }
      if (data.length === 0) {
        setSelectedNoteId(null);
      }
    } catch (e) {
      setError(e.message || 'Failed to load notes');
    } finally {
      setLoading(false);
    }
  }, [selectedNoteId]);

  useEffect(() => {
    refresh(query);
  }, [refresh, query]);

  // Realtime subscription
  useEffect(() => {
    const unsub = subscribeNotes((payload) => {
      const { eventType, new: newRow, old: oldRow } = payload;
      setNotes((prev) => {
        if (eventType === 'INSERT') {
          // Prepend new notes
          return [normalize(newRow), ...prev];
        }
        if (eventType === 'UPDATE') {
          return prev.map(n => (n.id === newRow.id ? normalize(newRow) : n));
        }
        if (eventType === 'DELETE') {
          return prev.filter(n => n.id !== oldRow.id);
        }
        return prev;
      });
    });
    return () => unsub?.();
  }, []);

  const selectNote = useCallback((id) => {
    setSelectedNoteId(id);
  }, []);

  const createNote = useCallback(async () => {
    setSavingState('saving');
    try {
      const created = await apiCreate();
      setNotes((prev) => [created, ...prev]);
      setSelectedNoteId(created.id);
      setSavingState('saved');
      setTimeout(() => setSavingState('idle'), 600);
    } catch (e) {
      setSavingState('error');
      setError(e.message || 'Failed to create note');
    }
  }, []);

  const updateNote = useCallback(async (id, fields, { debounceMs = 400 } = {}) => {
    // Debounced autosave behavior
    setSavingState('saving');
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(async () => {
      try {
        const updated = await apiUpdate(id, fields);
        setNotes((prev) => prev.map(n => (n.id === id ? updated : n)));
        setSavingState('saved');
        setTimeout(() => setSavingState('idle'), 600);
      } catch (e) {
        setSavingState('error');
        setError(e.message || 'Failed to update note');
      }
    }, debounceMs);
  }, []);

  const deleteNote = useCallback(async (id) => {
    try {
      await apiDelete(id);
      setNotes((prev) => prev.filter(n => n.id !== id));
      if (selectedNoteId === id) {
        setSelectedNoteId((prev) => {
          const remaining = notes.filter(n => n.id !== id);
          return remaining[0]?.id || null;
        });
      }
    } catch (e) {
      setError(e.message || 'Failed to delete note');
    }
  }, [notes, selectedNoteId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(n => (n.title || '').toLowerCase().includes(q) || (n.content || '').toLowerCase().includes(q));
  }, [notes, query]);

  return {
    notes: filtered,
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
  };
}

function normalize(row) {
  return {
    id: row.id,
    title: row.title || 'Untitled',
    content: row.content || '',
    created_at: row.created_at || null,
    updated_at: row.updated_at || row.created_at || null,
  };
}
