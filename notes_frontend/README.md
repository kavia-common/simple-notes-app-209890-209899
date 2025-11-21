# Ocean Notes – React + Supabase

A simple, modern notes app with CRUD and realtime sync using Supabase. Styled with the Ocean Professional theme.

## Features

- Create, view, edit, and delete notes
- Realtime updates via Supabase Postgres Changes
- Debounced autosave with status feedback
- Ocean Professional theme (blue + amber accents, subtle gradients, shadows)
- Responsive two-column layout, stacked on mobile
- Accessible controls with aria labels and keyboard navigation

## Requirements

Environment variables (set via your .env file):

- REACT_APP_SUPABASE_URL
- REACT_APP_SUPABASE_KEY

These are included in the container's environment list.

## Supabase Setup

Create a table named `notes`:

```sql
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  title text,
  content text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Optional trigger to auto-update updated_at
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_notes_updated_at on public.notes;
create trigger trg_notes_updated_at
before update on public.notes
for each row execute function public.set_updated_at();
```

Enable Realtime for the `notes` table in Supabase.

## Getting Started

Install dependencies and run:

```bash
npm install
npm start
```

Run tests:

```bash
CI=true npm test
```

Build:

```bash
npm run build
```

## Keyboard Tips

- Use Tab/Enter to navigate and select notes.
- Autosave is enabled; saving status shows in the editor header.

## Project Structure

- src/supabaseClient.js – Supabase client using env
- src/services/notesApi.js – CRUD and realtime subscription
- src/hooks/useNotes.js – State management and autosave
- src/components/* – UI components
- src/styles/theme.css – Theme variables
- src/App.css – Layout and component styles
