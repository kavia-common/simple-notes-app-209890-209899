import { createClient } from '@supabase/supabase-js';

/**
 * PUBLIC_INTERFACE
 * getSupabase
 * Returns a singleton Supabase client configured via environment variables.
 * Env vars required:
 * - REACT_APP_SUPABASE_URL
 * - REACT_APP_SUPABASE_KEY
 */
let supabase = null;

// PUBLIC_INTERFACE
export function getSupabase() {
  /** Get the configured Supabase client. */
  if (supabase) return supabase;

  const url = process.env.REACT_APP_SUPABASE_URL;
  const key = process.env.REACT_APP_SUPABASE_KEY;

  if (!url || !key) {
    // We avoid throwing to keep UI functional, but console.error for visibility.
    // The README documents required variables.
    // eslint-disable-next-line no-console
    console.error('Missing Supabase configuration. Please set REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_KEY.');
  }

  supabase = createClient(url || '', key || '');
  return supabase;
}
