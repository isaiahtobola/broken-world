-- ============================================================
-- Broken World — POST EDITING (Isaiah's call, Nov 14, 2026)
-- The Edit button on your own posts needs exactly one door the
-- notebook has not opened yet: an owner-only UPDATE rule on
-- public.posts. Files, lakes and rivers got theirs in
-- round2-media.sql (Nov 9); posts were never given one, so today
-- the API silently refuses every post update (zero rows come
-- back — the site now detects that and says so honestly).
-- This opens exactly one door: the author, on their own post.
-- Nothing else changes — reads, inserts and deletes keep their
-- existing rules, and nobody can edit anyone else's post.
-- Run once in the Supabase SQL editor (project: Broken World,
-- ref zkkspubneerstbznuevj). Safe to run more than once.
-- ============================================================

drop policy if exists "post authors can update their posts" on public.posts;
create policy "post authors can update their posts"
  on public.posts for update
  using (auth.uid() = author)
  with check (auth.uid() = author);
