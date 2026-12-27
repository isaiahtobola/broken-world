-- ============================================================
-- BW Ocean — ROUND 2 MEDIA (Isaiah's call, Nov 9, 2026)
-- Exhibits can now hang as carousels: media_urls keeps the whole
-- set of photo URLs; media_url stays the first photo, exactly as
-- before. ADDITIVE ONLY — one new column, nothing else touched.
-- The exhibits table already has curator insert/update policies
-- (see setup.sql), so no policy changes are needed.
-- Run once in the Supabase SQL editor (project: BW Ocean,
-- ref eggsangmupbvikbyraod). Safe to run more than once.
-- ============================================================

alter table public.exhibits add column if not exists media_urls jsonb;
