-- ============================================================
-- Broken World — LAKES (Isaiah's call, Nov 7, 2026)
-- Member-made groups ("lakes") inside the Sea. Posts can belong
-- to one lake or to the open Sea (null). The Sea shows them all.
-- Run once in the Supabase SQL editor (project: Broken World,
-- ref zkkspubneerstbznuevj). Safe alongside existing tables.
-- ============================================================

create table if not exists public.lakes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner uuid not null references auth.users(id),
  owner_name text not null,
  created_at timestamptz not null default now()
);
alter table public.lakes enable row level security;
create policy "lakes are public to read"
  on public.lakes for select using (true);
create policy "members can make lakes"
  on public.lakes for insert with check (auth.uid() = owner);
create policy "lake owners can delete their lakes"
  on public.lakes for delete using (auth.uid() = owner);

create table if not exists public.lake_members (
  id uuid primary key default gen_random_uuid(),
  lake_id uuid not null references public.lakes(id) on delete cascade,
  user_id uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  unique (lake_id, user_id)
);
alter table public.lake_members enable row level security;
create policy "lake memberships are public to read"
  on public.lake_members for select using (true);
create policy "members can join lakes"
  on public.lake_members for insert with check (auth.uid() = user_id);
create policy "members can leave lakes"
  on public.lake_members for delete using (auth.uid() = user_id);
create index if not exists lake_members_lake_idx on public.lake_members(lake_id);

alter table public.posts add column if not exists lake_id uuid references public.lakes(id) on delete set null;
create index if not exists posts_lake_idx on public.posts(lake_id);

-- ---------- RIVERS (his add, same night) ----------
-- A river is a bubble holding multiple lakes.
create table if not exists public.rivers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner uuid not null references auth.users(id),
  owner_name text not null,
  created_at timestamptz not null default now()
);
alter table public.rivers enable row level security;
create policy "rivers are public to read"
  on public.rivers for select using (true);
create policy "members can dig rivers"
  on public.rivers for insert with check (auth.uid() = owner);
create policy "river owners can delete their rivers"
  on public.rivers for delete using (auth.uid() = owner);

create table if not exists public.river_lakes (
  id uuid primary key default gen_random_uuid(),
  river_id uuid not null references public.rivers(id) on delete cascade,
  lake_id uuid not null references public.lakes(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (river_id, lake_id)
);
alter table public.river_lakes enable row level security;
create policy "river lakes are public to read"
  on public.river_lakes for select using (true);
create policy "river owners can stock their rivers"
  on public.river_lakes for insert with check (
    exists (select 1 from public.rivers r where r.id = river_id and r.owner = auth.uid()));
create policy "river owners can drain their rivers"
  on public.river_lakes for delete using (
    exists (select 1 from public.rivers r where r.id = river_id and r.owner = auth.uid()));
create index if not exists river_lakes_river_idx on public.river_lakes(river_id);
