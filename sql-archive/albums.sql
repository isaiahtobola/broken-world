-- ============================================================
-- Broken World — FILE SHARE ALBUMS + COMPILATIONS
-- (Isaiah's idea, Dec 23, 2026: "make albums and compilations
-- on the file share tab, that will appear under a users
-- profile page... i want to upload all my albums someday to
-- the website so it stays in the repository forever")
--
-- ADDITIVE ONLY: two new tables, nothing dropped or renamed.
-- Files themselves stay exactly where they are in the vault;
-- an album is a named, ordered shelf pointing at files.
-- Deleting an album never deletes its songs. Deleting a song
-- removes it from any album it was on (the shelf stays).
--
-- Run once in the Supabase SQL editor (project: Broken World).
-- Safe to run more than once.
--
-- Order that works: run this FIRST, then push the site update.
-- (The site also survives being pushed first — the Albums shelf
-- simply stays hidden until these tables exist, and File Share
-- keeps working exactly as before.)
--
-- No-moderation law, same as everywhere: anyone can READ
-- albums; only the owner can create, edit or delete their own.
-- ============================================================

create table if not exists public.albums (
  id         uuid primary key default gen_random_uuid(),
  owner      uuid not null references auth.users(id),
  owner_name text not null default 'member',
  title      text not null,
  kind       text not null default 'album'
             check (kind in ('album', 'compilation')),
  cover_url  text,
  created_at timestamptz not null default now()
);

create table if not exists public.album_tracks (
  album_id    uuid not null references public.albums(id) on delete cascade,
  file_id     uuid not null references public.files(id) on delete cascade,
  track_order integer not null default 0,
  primary key (album_id, file_id)
);

alter table public.albums enable row level security;
alter table public.album_tracks enable row level security;

drop policy if exists "anyone can read albums" on public.albums;
create policy "anyone can read albums"
  on public.albums for select
  using (true);

drop policy if exists "members make their own albums" on public.albums;
create policy "members make their own albums"
  on public.albums for insert
  with check (auth.uid() = owner);

drop policy if exists "owners edit their own albums" on public.albums;
create policy "owners edit their own albums"
  on public.albums for update
  using (auth.uid() = owner)
  with check (auth.uid() = owner);

drop policy if exists "owners delete their own albums" on public.albums;
create policy "owners delete their own albums"
  on public.albums for delete
  using (auth.uid() = owner);

drop policy if exists "anyone can read album tracks" on public.album_tracks;
create policy "anyone can read album tracks"
  on public.album_tracks for select
  using (true);

drop policy if exists "owners arrange their own album tracks" on public.album_tracks;
create policy "owners arrange their own album tracks"
  on public.album_tracks for insert
  with check (exists (
    select 1 from public.albums a
    where a.id = album_id and a.owner = auth.uid()
  ));

drop policy if exists "owners reorder their own album tracks" on public.album_tracks;
create policy "owners reorder their own album tracks"
  on public.album_tracks for update
  using (exists (
    select 1 from public.albums a
    where a.id = album_id and a.owner = auth.uid()
  ))
  with check (exists (
    select 1 from public.albums a
    where a.id = album_id and a.owner = auth.uid()
  ));

drop policy if exists "owners remove their own album tracks" on public.album_tracks;
create policy "owners remove their own album tracks"
  on public.album_tracks for delete
  using (exists (
    select 1 from public.albums a
    where a.id = album_id and a.owner = auth.uid()
  ));

create index if not exists albums_owner_idx on public.albums(owner);
create index if not exists album_tracks_album_idx
  on public.album_tracks(album_id, track_order);
