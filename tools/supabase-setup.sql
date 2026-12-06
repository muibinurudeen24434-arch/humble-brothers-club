-- =============================================================================
-- Humble Brothers' Club, Ikirun — Supabase Database & Storage Setup
-- Run this entire script once in your Supabase Dashboard -> SQL Editor.
-- Safe to re-run (idempotent).
-- =============================================================================

-- 1. Tables -------------------------------------------------------------------

create table if not exists public.club_leadership (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  bio text not null default '',
  phone text,
  photo_url text not null,
  photo_srcset text,
  object_position text not null default 'center 25%',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.club_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tag text not null default 'Member',
  occupation text not null default 'Member',
  phone text,
  photo_url text not null,
  photo_srcset text,
  object_position text not null default 'center 20%',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.club_events (
  id uuid primary key default gen_random_uuid(),
  tag text not null,
  title text not null,
  description text not null,
  link_label text default 'View the photos',
  link_href text default '#gallery',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.club_gallery (
  id uuid primary key default gen_random_uuid(),
  cat text not null default 'events',
  label text not null,
  caption text not null default '',
  alt_text text not null default '',
  photo_url text not null,
  photo_srcset text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Table Privileges & Row Level Security (RLS) -----------------------------

grant usage on schema public to anon, authenticated;
grant select on public.club_leadership, public.club_members, public.club_events, public.club_gallery to anon;
grant select, insert, update, delete on public.club_leadership, public.club_members, public.club_events, public.club_gallery to authenticated;

alter table public.club_leadership enable row level security;
alter table public.club_members enable row level security;
alter table public.club_events enable row level security;
alter table public.club_gallery enable row level security;

-- 3. Public Read Policies -----------------------------------------------------

drop policy if exists "Public read club_leadership" on public.club_leadership;
create policy "Public read club_leadership"
  on public.club_leadership for select
  using (true);

drop policy if exists "Public read club_members" on public.club_members;
create policy "Public read club_members"
  on public.club_members for select
  using (true);

drop policy if exists "Public read club_events" on public.club_events;
create policy "Public read club_events"
  on public.club_events for select
  using (true);

drop policy if exists "Public read club_gallery" on public.club_gallery;
create policy "Public read club_gallery"
  on public.club_gallery for select
  using (true);

-- 4. Officer-Only Write Policies (Authenticated Supabase Users) ---------------
-- Remember to disable "Allow new users to sign up" in Supabase Auth settings
-- so only officers you create in the dashboard can log in.

drop policy if exists "Auth insert club_leadership" on public.club_leadership;
create policy "Auth insert club_leadership"
  on public.club_leadership for insert to authenticated
  with check (auth.role() = 'authenticated');

drop policy if exists "Auth update club_leadership" on public.club_leadership;
create policy "Auth update club_leadership"
  on public.club_leadership for update to authenticated
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Auth delete club_leadership" on public.club_leadership;
create policy "Auth delete club_leadership"
  on public.club_leadership for delete to authenticated
  using (auth.role() = 'authenticated');

drop policy if exists "Auth insert club_members" on public.club_members;
create policy "Auth insert club_members"
  on public.club_members for insert to authenticated
  with check (auth.role() = 'authenticated');

drop policy if exists "Auth update club_members" on public.club_members;
create policy "Auth update club_members"
  on public.club_members for update to authenticated
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Auth delete club_members" on public.club_members;
create policy "Auth delete club_members"
  on public.club_members for delete to authenticated
  using (auth.role() = 'authenticated');

drop policy if exists "Auth insert club_events" on public.club_events;
create policy "Auth insert club_events"
  on public.club_events for insert to authenticated
  with check (auth.role() = 'authenticated');

drop policy if exists "Auth update club_events" on public.club_events;
create policy "Auth update club_events"
  on public.club_events for update to authenticated
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Auth delete club_events" on public.club_events;
create policy "Auth delete club_events"
  on public.club_events for delete to authenticated
  using (auth.role() = 'authenticated');

drop policy if exists "Auth insert club_gallery" on public.club_gallery;
create policy "Auth insert club_gallery"
  on public.club_gallery for insert to authenticated
  with check (auth.role() = 'authenticated');

drop policy if exists "Auth update club_gallery" on public.club_gallery;
create policy "Auth update club_gallery"
  on public.club_gallery for update to authenticated
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Auth delete club_gallery" on public.club_gallery;
create policy "Auth delete club_gallery"
  on public.club_gallery for delete to authenticated
  using (auth.role() = 'authenticated');

-- 5. Public Photo Storage Bucket & Policies -----------------------------------

insert into storage.buckets (id, name, public)
values ('club-media', 'club-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public view club media" on storage.objects;
create policy "Public view club media"
  on storage.objects for select
  using (bucket_id = 'club-media');

drop policy if exists "Auth upload club media" on storage.objects;
create policy "Auth upload club media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'club-media' and auth.role() = 'authenticated');

drop policy if exists "Auth update club media" on storage.objects;
create policy "Auth update club media"
  on storage.objects for update to authenticated
  using (bucket_id = 'club-media' and auth.role() = 'authenticated');

drop policy if exists "Auth delete club media" on storage.objects;
create policy "Auth delete club media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'club-media' and auth.role() = 'authenticated');

