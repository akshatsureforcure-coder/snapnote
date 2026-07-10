-- Run this in the Supabase SQL editor.
-- Assumes Supabase Auth is enabled (it is, by default) — entries.user_id
-- references the built-in auth.users table.

create table entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  image_url text not null,
  source_type text not null check (source_type in ('camera', 'upload', 'screenshot')),
  caption text not null,
  note text default '',
  ai_tags jsonb not null default '[]',   -- [{ "label": "Food", "confidence": 0.92 }]
  user_tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index entries_user_id_idx on entries (user_id);
create index entries_ai_tags_gin on entries using gin (ai_tags);
create index entries_created_at_idx on entries (created_at desc);

-- Storage bucket for the images themselves
insert into storage.buckets (id, name, public)
values ('entries', 'entries', true)
on conflict (id) do nothing;

-- Row Level Security — the backend uses the service-role key (which bypasses
-- this), but RLS is still enabled as defense-in-depth in case the anon/public
-- key is ever used directly against the database.
alter table entries enable row level security;

create policy "Users can manage their own entries"
on entries for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
