-- SnapNote schema
-- Run this in Supabase Dashboard > SQL Editor > New query > Run

create extension if not exists "pgcrypto";

-- ── Categories ────────────────────────────────────────────────
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

alter table categories enable row level security;

create policy "categories_select_own" on categories
  for select using (auth.uid() = user_id);
create policy "categories_insert_own" on categories
  for insert with check (auth.uid() = user_id);
create policy "categories_update_own" on categories
  for update using (auth.uid() = user_id);
create policy "categories_delete_own" on categories
  for delete using (auth.uid() = user_id);

-- ── Photos / entries ─────────────────────────────────────────
create table if not exists photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  image_path text not null,          -- path inside the `photos` storage bucket
  caption text not null default '',
  source text not null default 'photo' check (source in ('photo', 'screenshot')),
  category_id uuid references categories(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table photos enable row level security;

create policy "photos_select_own" on photos
  for select using (auth.uid() = user_id);
create policy "photos_insert_own" on photos
  for insert with check (auth.uid() = user_id);
create policy "photos_update_own" on photos
  for update using (auth.uid() = user_id);
create policy "photos_delete_own" on photos
  for delete using (auth.uid() = user_id);

create index if not exists photos_user_created_idx on photos (user_id, created_at desc);
create index if not exists photos_category_idx on photos (category_id);

-- ── Storage bucket ───────────────────────────────────────────
-- Creates a private bucket called "photos". Files are stored at
-- {user_id}/{uuid}.jpg so policies can check the folder name.
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;

create policy "photos_storage_select_own" on storage.objects
  for select using (
    bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "photos_storage_insert_own" on storage.objects
  for insert with check (
    bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "photos_storage_delete_own" on storage.objects
  for delete using (
    bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text
  );
