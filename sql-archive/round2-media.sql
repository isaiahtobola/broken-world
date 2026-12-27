-- ============================================================
-- Broken World — ROUND 2 MEDIA (Isaiah's call, Nov 9, 2026)
-- Carousels in the Sea, cover art in File Share, and lake/river
-- icons that ride the Cloudflare road. ADDITIVE ONLY: four new
-- columns and the owner-only update rules the new buttons lean
-- on. Nothing is dropped, renamed, or tightened; the live site
-- ignores the new columns until the round-2 page ships.
-- Run once in the Supabase SQL editor (project: Broken World,
-- ref zkkspubneerstbznuevj). Safe to run more than once.
-- ============================================================

-- A post can now carry a whole set of photos (media_urls);
-- media_url stays the first/only picture, exactly as before.
alter table public.posts add column if not exists media_urls jsonb;

-- A file can now wear cover art (cover_url) — the owner's own
-- picture, uploaded through the bw-files worker like every file.
alter table public.files add column if not exists cover_url text;

-- A lake / river can now wear an icon (icon_url) that lives in
-- the vault, so it shows for everyone, on every device.
alter table public.lakes  add column if not exists icon_url text;
alter table public.rivers add column if not exists icon_url text;

-- ---------- Owner-only UPDATE rules (own-stuff law) ----------
-- Until now these tables had no update policy at all, so nobody
-- could update a row through the API. These open exactly one
-- door each: the owner, on their own row. Nothing else changes —
-- reads, inserts and deletes keep their existing rules.

drop policy if exists "owners can update own files" on public.files;
create policy "owners can update own files"
  on public.files for update
  using (auth.uid() = uploader)
  with check (auth.uid() = uploader);

drop policy if exists "lake owners can update their lakes" on public.lakes;
create policy "lake owners can update their lakes"
  on public.lakes for update
  using (auth.uid() = owner)
  with check (auth.uid() = owner);

drop policy if exists "river owners can update their rivers" on public.rivers;
create policy "river owners can update their rivers"
  on public.rivers for update
  using (auth.uid() = owner)
  with check (auth.uid() = owner);
