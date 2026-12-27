-- ============================================================
-- Broken World — POST CAPTION COLUMN (Isaiah's idea, Dec 9, 2026)
-- One optional gold caption line over a post. Older posts stay
-- untouched: their caption is simply empty.
-- ADDITIVE ONLY: one new column, nothing dropped or renamed.
-- Run once in the Supabase SQL editor (project: Broken World).
-- Safe to run more than once.
--
-- Order that works: run this FIRST, then push the bench round.
-- (The bench code also survives being pushed first — it retries
-- a post without the caption instead of failing — but a caption
-- typed before this column exists would not save.)
-- ============================================================

alter table public.posts add column if not exists caption text;
