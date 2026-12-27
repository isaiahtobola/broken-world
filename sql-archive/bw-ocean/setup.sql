-- ============================================================
-- BW Ocean — one-time Supabase setup
-- Paste this whole file into your Supabase dashboard:
--   SQL Editor → New query → paste → Run
-- It is safe to run more than once.
-- ============================================================

-- ---------- Tables ----------

create table if not exists public.exhibits (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  room       text not null check (room in ('gaming', 'music', 'art')),
  media_type text not null check (media_type in ('image', 'audio', 'video')),
  media_url  text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.likes (
  id         uuid primary key default gen_random_uuid(),
  exhibit_id uuid not null references public.exhibits (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id         uuid primary key default gen_random_uuid(),
  exhibit_id uuid not null references public.exhibits (id) on delete cascade,
  name       text not null,
  body       text not null,
  created_at timestamptz not null default now()
);

-- ---------- Storage: the public "media" bucket ----------

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

-- ---------- Row Level Security ----------

alter table public.exhibits enable row level security;
alter table public.likes    enable row level security;
alter table public.comments enable row level security;
-- NOTE: RLS is already enabled on storage.objects by default in Supabase,
-- and only its owner role may alter that table — so no ALTER here
-- (including one aborts the whole script with error 42501).

-- Exhibits: everyone can look; only the signed-in curator can change anything.
drop policy if exists "Exhibits are viewable by everyone" on public.exhibits;
create policy "Exhibits are viewable by everyone"
  on public.exhibits for select
  using (true);

drop policy if exists "Curator can add exhibits" on public.exhibits;
create policy "Curator can add exhibits"
  on public.exhibits for insert
  to authenticated
  with check (true);

drop policy if exists "Curator can update exhibits" on public.exhibits;
create policy "Curator can update exhibits"
  on public.exhibits for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Curator can delete exhibits" on public.exhibits;
create policy "Curator can delete exhibits"
  on public.exhibits for delete
  to authenticated
  using (true);

-- Likes: everyone can see them and leave one.
drop policy if exists "Likes are viewable by everyone" on public.likes;
create policy "Likes are viewable by everyone"
  on public.likes for select
  using (true);

drop policy if exists "Anyone can leave a like" on public.likes;
create policy "Anyone can leave a like"
  on public.likes for insert
  with check (true);

-- Comments: everyone can read them and post one (no login needed).
drop policy if exists "Comments are viewable by everyone" on public.comments;
create policy "Comments are viewable by everyone"
  on public.comments for select
  using (true);

drop policy if exists "Anyone can post a comment" on public.comments;
create policy "Anyone can post a comment"
  on public.comments for insert
  with check (true);

-- Storage: files in "media" are publicly readable;
-- only the signed-in curator can upload, change, or delete them.
drop policy if exists "Media files are publicly readable" on storage.objects;
create policy "Media files are publicly readable"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "Curator can upload media" on storage.objects;
create policy "Curator can upload media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media');

drop policy if exists "Curator can update media" on storage.objects;
create policy "Curator can update media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media')
  with check (bucket_id = 'media');

drop policy if exists "Curator can delete media" on storage.objects;
create policy "Curator can delete media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media');
