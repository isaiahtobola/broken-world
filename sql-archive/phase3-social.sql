-- ============================================================
-- Broken World — Phase 3 social build (Isaiah's call, 2026-10-31)
-- Discord-the-Sea: comments, reactions, saves + media on posts.
-- Run once in the Supabase SQL editor (project: Broken World,
-- ref zkkspubneerstbznuevj). Safe alongside existing tables.
-- ============================================================

-- Posts can carry media: an uploaded file (R2 via the Worker)
-- or a pasted GIF / image / video link.
alter table public.posts add column if not exists media_url text;
alter table public.posts add column if not exists media_type text;

-- ---------- COMMENTS ----------
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author uuid not null references auth.users(id),
  author_name text not null,
  body text not null default '',
  media_url text,
  created_at timestamptz not null default now()
);
alter table public.comments enable row level security;
create policy "comments are public to read"
  on public.comments for select using (true);
create policy "members can comment"
  on public.comments for insert with check (auth.uid() = author);
create policy "own comments can be deleted"
  on public.comments for delete using (auth.uid() = author);
create index if not exists comments_post_idx on public.comments(post_id);

-- ---------- REACTIONS ----------
create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id),
  emoji text not null,
  created_at timestamptz not null default now(),
  unique (post_id, user_id, emoji)
);
alter table public.reactions enable row level security;
create policy "reactions are public to read"
  on public.reactions for select using (true);
create policy "members can react"
  on public.reactions for insert with check (auth.uid() = user_id);
create policy "own reactions can be removed"
  on public.reactions for delete using (auth.uid() = user_id);
create index if not exists reactions_post_idx on public.reactions(post_id);

-- ---------- SAVES (bookmarks — private per member) ----------
create table if not exists public.saves (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);
alter table public.saves enable row level security;
create policy "members see only their own saves"
  on public.saves for select using (auth.uid() = user_id);
create policy "members can save"
  on public.saves for insert with check (auth.uid() = user_id);
create policy "members can unsave"
  on public.saves for delete using (auth.uid() = user_id);
create index if not exists saves_post_idx on public.saves(post_id);
