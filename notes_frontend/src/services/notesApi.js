/**
 * Notes service backed by Supabase.
 * Expects a "notes" table with columns:
 * - id (uuid, primary key)
 * - title (text)
 * - content (text)
 * - created_at (timestamp, default now())
 * - updated_at (timestamp)
 */
import { getSupabase } from '../supabaseClient';

// Helper to normalize note fields safely
const normalize = (row) => ({
  id: row.id,
  title: row.title || 'Untitled',
  content: row.content || '',
  created_at: row.created_at || null,
  updated_at: row.updated_at || row.created_at || null,
});

// PUBLIC_INTERFACE
export async function listNotes(searchQuery = '') {
  /** List notes, optionally filtered by title/content. */
  const supabase = getSupabase();
  let query = supabase.from('notes').select('*').order('updated_at', { ascending: false }).order('created_at', { ascending: false });

  if (searchQuery) {
    // basic ilike filter on title or content
    query = supabase
      .from('notes')
      .select('*')
      .or(`title.ilike.%${searchQuery}%,content.ilike.%${searchQuery}%`)
      .order('updated_at', { ascending: false })
      .order('created_at', { ascending: false });
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(normalize);
}

// PUBLIC_INTERFACE
export async function getNote(id) {
  /** Get a single note by ID. */
  const supabase = getSupabase();
  const { data, error } = await supabase.from('notes').select('*').eq('id', id).single();
  if (error) throw error;
  return normalize(data);
}

// PUBLIC_INTERFACE
export async function createNote() {
  /** Create a new empty note and return it. */
  const supabase = getSupabase();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('notes')
    .insert([{ title: 'Untitled', content: '', updated_at: now }])
    .select()
    .single();
  if (error) throw error;
  return normalize(data);
}

// PUBLIC_INTERFACE
export async function updateNote(id, fields) {
  /** Update note fields (title/content) and return updated note. */
  const supabase = getSupabase();
  const now = new Date().toISOString();
  const payload = { ...fields, updated_at: now };
  const { data, error } = await supabase.from('notes').update(payload).eq('id', id).select().single();
  if (error) throw error;
  return normalize(data);
}

// PUBLIC_INTERFACE
export async function deleteNote(id) {
  /** Delete a note by ID. */
  const supabase = getSupabase();
  const { error } = await supabase.from('notes').delete().eq('id', id);
  if (error) throw error;
  return true;
}

// PUBLIC_INTERFACE
export function subscribeNotes(onChange) {
  /**
   * Subscribe to realtime changes on the notes table.
   * onChange receives { type, new, old }
   */
  const supabase = getSupabase();
  const channel = supabase
    .channel('public:notes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'notes' },
      (payload) => {
        onChange?.(payload);
      }
    )
    .subscribe((status) => {
      // eslint-disable-next-line no-console
      if (status === 'SUBSCRIBED') console.log('Subscribed to notes changes');
    });

  return () => {
    supabase.removeChannel(channel);
  };
}
