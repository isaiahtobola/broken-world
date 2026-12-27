# Broken World — SQL / Supabase / Cloudflare Archive

Isaiah's informational hub (asked Dec 26, 2026): every notebook update
we've ever made for bwyoungbo.com and BW Ocean, in one place, separate
from the site code. Nothing in this folder is loaded by the website —
it's the record book, not the engine.

How it works: Supabase is the site's memory notebook. Each `.sql` file
here was pasted once into the Supabase SQL Editor and run. They are all
additive (new tables / new columns / new permission rules) and safe to
run more than once. Isaiah runs them himself — his login never travels.

## Main site — bwyoungbo.com (Supabase project: Broken World)

| File | Written | What it does, plain words | When Isaiah ran it |
|---|---|---|---|
| `phase3-social.sql` | Oct 31, 2026 | Discord-the-Sea: comments, reactions, saves, and media (photo/GIF/video links) on posts | Oct 31, 2026 ~2:00 AM — "Success. No rows returned." |
| `lakes.sql` | Nov 7, 2026 | Lakes (member-made groups in the Sea) + Rivers (bubbles holding multiple lakes) + lake members | Ran earlier, date unconfirmed in records (written Nov 7; lakes live since) |
| `round2-media.sql` | Nov 9, 2026 | Photo carousels on posts, cover art in File Share, lake/river icons via Cloudflare, owner-only edit rules | Nov 9, 2026 ~11:44 AM — ran clean, columns verified |
| `lake-posts.sql` | Nov 12–13, 2026 | Paths from lakes to Sea posts (pour a post into a lake; author can take it back) + lake-owner opt-out fix | Nov 12, 2026 6:47 PM — "Success", verified live from outside |
| `post-edit.sql` | Nov 14, 2026 | One permission door: authors can edit their own posts (nobody else's) | Nov 14, 2026 ~4:10 AM — "suces", saved |
| `caption-column.sql` | Dec 9–10, 2026 | One optional gold caption line over a post (older posts untouched) | **Dec 26, 2026 — success** |
| `albums.sql` | Dec 23, 2026 | File Share albums + compilations: named shelves of songs, shown on profiles; deleting an album never deletes songs | **Dec 26, 2026 — success** |

## BW Ocean — isaiahtobola.github.io/bw-ocean (its own Supabase project)

| File | Written | What it does, plain words | When it ran |
|---|---|---|---|
| `bw-ocean/setup.sql` | Oct 30, 2026 | Ocean's first notebook: exhibits, likes, comments tables + public media bucket; signups locked off, curator-only posting | Oct 30, 2026 — ran clean after one fix (storage line removed) |
| `bw-ocean/round2-media.sql` | Nov 9, 2026 | Media sets (carousels) on Ocean exhibits | Nov 9, 2026 — ran clean with the main-site round 2 |

## Cloudflare Workers (the file road)

| File | What it does, plain words |
|---|---|
| `cloudflare-workers/bw-files-worker.js` | The upload/download road between the site and the Cloudflare R2 vault (files, cover art, icons live in R2; this worker carries them) |
| `cloudflare-workers/bw-welcome-worker.js` | Welcome/email worker for new members |

Older backup versions of both workers stay on the bench
(`worker/*-backup.js`) — only the current ones are archived here.

## Notes

- Originals still live beside the bench code; this folder holds copies.
- New SQL files get added here the day they're written, with a row above.
- This folder is informational only. The live site never reads it, so
  pushing it to GitHub cannot change how bwyoungbo.com behaves.
