# Ocean Notes – React + Supabase

A simple, modern notes app built with React and Supabase that supports creating, viewing, editing, and deleting notes with realtime updates. It follows the Ocean Professional theme.

## Overview

- Frontend: React (Create React App)
- Persistence: Supabase Postgres
- Realtime: Supabase Realtime (Postgres Changes)
- Theme: Ocean Professional (primary #2563EB, secondary #F59E0B, error #EF4444) with a minimalist design

## Prerequisites

- Node.js 18+ and npm
- An active Supabase project (https://supabase.com)

## Environment Variables

This app reads Supabase credentials from environment variables at build/runtime:

- REACT_APP_SUPABASE_URL
- REACT_APP_SUPABASE_KEY

If your CI or hosting environment provides SUPABASE_URL and SUPABASE_KEY, mirror them to the React-prefixed variables for the frontend:

- REACT_APP_SUPABASE_URL = SUPABASE_URL
- REACT_APP_SUPABASE_KEY = SUPABASE_KEY

Example .env snippet (do not commit real keys):

```
REACT_APP_SUPABASE_URL=https://your-project-ref.supabase.co
REACT_APP_SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...  # anon public key
```

Note: Only the anon public key should be exposed to the browser. Never use the service_role key in the frontend.

## Supabase Setup

### 1) Create the notes table

This project expects a public.notes table with the following columns:

- id uuid primary key default gen_random_uuid() (or uuid_generate_v4())
- title text not null default 'Untitled'
- content text not null default ''
- created_at timestamptz default now()
- updated_at timestamptz default now()

If you use pgcrypto for UUIDs:

```sql
-- Enable pgcrypto if needed
create extension if not exists pgcrypto;

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Untitled',
  content text not null default '',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Optional trigger to auto-update updated_at on UPDATE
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

If you prefer uuid-ossp:

```sql
-- Enable uuid-ossp if needed
create extension if not exists "uuid-ossp";

create table if not exists public.notes (
  id uuid primary key default uuid_generate_v4(),
  title text not null default 'Untitled',
  content text not null default '',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Optional trigger to auto-update updated_at on UPDATE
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

### 2) Enable Realtime

- In the Supabase dashboard, go to Database > Replication (or Realtime) and ensure the `notes` table is included in the configured publication for INSERT, UPDATE, and DELETE.
- Alternatively, in newer dashboards, enable Realtime on the `public` schema or explicitly on the `notes` table for event type `*`.

The app subscribes to:
- schema: public
- table: notes
- events: INSERT, UPDATE, DELETE

### 3) Row Level Security (RLS)

For a quick demo, you can either disable RLS on the `notes` table or create permissive policies for the `anon` role. Be aware this makes your data public for the project; for production, create authenticated policies.

To disable RLS (demo only):

```sql
alter table public.notes disable row level security;
```

To enable RLS with permissive policies for the anon role (demo):

```sql
alter table public.notes enable row level security;

-- Allow read for anon
create policy "Allow anon read notes"
on public.notes
for select
to anon
using (true);

-- Allow insert for anon
create policy "Allow anon insert notes"
on public.notes
for insert
to anon
with check (true);

-- Allow update for anon
create policy "Allow anon update notes"
on public.notes
for update
to anon
using (true)
with check (true);

-- Allow delete for anon
create policy "Allow anon delete notes"
on public.notes
for delete
to anon
using (true);
```

If RLS is enabled and you use Realtime, ensure replication is permitted by policies and the table is part of the Realtime publication.

## Install & Run

- Install dependencies:
  - npm install
- Start the app:
  - npm start
- App runs at:
  - http://localhost:3000

Run tests:

```
CI=true npm test
```

Build for production:

```
npm run build
```

## Using the App

- Create a note with “+ New Note”
- Select a note from the left list to view/edit
- Edit title and content; autosave runs with a short debounce and shows a status badge
- Delete removes the selected note
- Realtime behavior: Changes from other sessions appear automatically in the list and editor

## Troubleshooting

- 401/403 errors:
  - Ensure REACT_APP_SUPABASE_KEY is the anon public key, not the service_role key.
  - Verify RLS policies allow the anon role for the intended operations, or disable RLS for demos.

- Network or fetch errors:
  - Verify REACT_APP_SUPABASE_URL points to your Supabase project URL (https://<project-ref>.supabase.co).

- Realtime not updating:
  - Ensure Realtime is enabled and the `notes` table is in the publication for INSERT/UPDATE/DELETE.
  - If RLS is on, confirm policies allow replication and the anon role can select rows.

- UUID default errors:
  - Enable the appropriate extension:
    - CREATE EXTENSION IF NOT EXISTS pgcrypto;
    - or CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
  - Match the default to the enabled extension (gen_random_uuid vs uuid_generate_v4).

- CORS issues:
  - In Supabase settings, ensure allowed origins include your local dev URL (http://localhost:3000) or deployed domain.

- Missing envs in the UI:
  - The app logs a console error if REACT_APP_SUPABASE_URL or REACT_APP_SUPABASE_KEY are missing. Define them in .env then restart the dev server.

## Security Note

Never expose the service_role key in a frontend. Always use the anon public key for browser clients.

## CI/CD Variable Mapping

If your CI provides SUPABASE_URL and SUPABASE_KEY, mirror them into the frontend variables:

- REACT_APP_SUPABASE_URL = SUPABASE_URL
- REACT_APP_SUPABASE_KEY = SUPABASE_KEY

## Style Guide

This app uses the Ocean Professional theme with a modern, minimalist design:
- Primary: #2563EB
- Secondary: #F59E0B
- Error: #EF4444
- Clean layout with subtle shadows, rounded corners, and smooth transitions

Relevant style sources:
- src/styles/theme.css
- src/index.css
- src/App.css
