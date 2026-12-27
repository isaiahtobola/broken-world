-- =====================================================================
-- LAKE POSTS — paths from lakes to Sea posts (his call, 2026-11-12)
-- A post always lives on the Sea. A lake can hold a PATH to it: the
-- lake's owner pours any Sea post into their lake, the post's author
-- gets a letter and can take their post back out with one button.
-- The post row is never moved or edited by any of this.
-- Run order: any time. The site degrades gracefully until this runs
-- (the client checks for the table and keeps the buttons hidden).
--
-- SECTION 2 (below the lake_posts part) fixes an older gap found in
-- the Nov 12 recovery audit: river_lakes only let the RIVER's owner
-- remove a link, so a lake owner tapping "x leave" was silently
-- refused by the notebook. The added policy lets a lake's owner
-- step their own lake out of any river. Both halves are safe to
-- run together, in this order, in one paste.
-- =====================================================================

create table if not exists public.lake_posts (
  id         uuid primary key default gen_random_uuid(),
  lake_id    uuid not null references public.lakes(id) on delete cascade,
  post_id    uuid not null references public.posts(id) on delete cascade,
  added_by   uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  unique (lake_id, post_id)
);

alter table public.lake_posts enable row level security;

drop policy if exists "anyone can read lake post links" on public.lake_posts;
create policy "anyone can read lake post links"
  on public.lake_posts for select
  using (true);

-- Only the lake's owner pours posts in, and only as themselves.
drop policy if exists "lake owners link posts into their lakes" on public.lake_posts;
create policy "lake owners link posts into their lakes"
  on public.lake_posts for insert
  with check (
    added_by = auth.uid()
    and exists (select 1 from public.lakes l where l.id = lake_id and l.owner = auth.uid())
  );

-- Only the post's author unlinks — nobody can pull someone else's
-- post out of a lake, and the lake owner cannot remove a link either
-- (the author's call is final; the lake owner keeps their own lakes).
drop policy if exists "post authors unlink their own posts" on public.lake_posts;
create policy "post authors unlink their own posts"
  on public.lake_posts for delete
  using (
    exists (select 1 from public.posts p where p.id = post_id and p.author = auth.uid())
  );

-- =====================================================================
-- SECTION 2 — RIVER OPT-OUT (build 98's promise, made real)
-- A lake owner can step their own lake out of any river. The river
-- owner's existing "drain" right is untouched — the two policies
-- sit side by side, and the notebook allows a delete when either
-- one says yes. Nobody else can remove a link: not other members,
-- not strangers — your lake leaves a river only by your hand or
-- the river owner's.
-- =====================================================================

drop policy if exists "lake owners can step their lakes out of rivers" on public.river_lakes;
create policy "lake owners can step their lakes out of rivers"
  on public.river_lakes for delete
  using (
    exists (select 1 from public.lakes l where l.id = lake_id and l.owner = auth.uid())
  );
