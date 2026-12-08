# Glasswork handover (2026-12-08)

This replaces four earlier sessions. One session owns the work from here.

| Earlier session | Role | State |
| --- | --- | --- |
| Glasswork: phone, tablet & TV polish (phases 1–5) | wrote phases 1–5, opened PR #1 | done |
| Glasswork: review fix batch on polish/mobile-tv | fix batch 1 | done |
| Glasswork: fix batch 2 (old-TV fallbacks, tap targets) | worker for fix batches 2–8 | done |
| Jellyfin Glasswork theme polish (on the user's Windows PC) | manager: briefed the worker, ran live checks in the user's Chrome, changed the server Custom CSS | archived 2026-12-01 |

## Where the code is

- `main` = release **v0.1.8** (`85a5aa4`). `package.json` is 0.1.8.
- **`polish/mobile-tv`**, tip **`3afd1d1`**: phases 1–5 and fix batches 1–8, 26 commits ahead of `main`. Draft PR: https://github.com/mollerstudio/jellyfin-glasswork/pull/1. Not merged, tagged or version-bumped.
- `claude/wonderful-tesla-jjdxl2`: phases 1–5 only. It is already contained in `polish/mobile-tv`, so it can be deleted.
- `docs/WORKLOG.md` on `polish/mobile-tv` has one section per phase and batch, each with a re-verify list. Read its tail first.
- New on that branch: `src/70-touch.css`, `src/80-tv.css`, `src/95-legacy.css` (old Chromium 68/69 TV fallbacks), and the check scripts `scripts/baseline-check.cjs`, `scripts/verify-minify.cjs` and `scripts/perf-count.cjs`.

Checks to run after every change: `node build.mjs`, then the three scripts. All passed at `3afd1d1`.

## What the server is running

The Jellyfin server's Custom CSS (Dashboard → Branding → "Custom CSS code") holds four `@import` lines pinned to **`@7ed69f2`** (batch 7). These are test pins, not a tag.

- The value before the switch, for rollback, was the same four lines at `@v0.1.8`:
  `@import url('https://cdn.jsdelivr.net/gh/mollerstudio/jellyfin-glasswork@v0.1.8/dist/{glasswork,mediabar,enhanced,liquid-glass}.min.css');`, one line per file.
- `7ed69f2` passed every modern-engine check in Jellyfin's real TV and phone modes (set through `localStorage.layout` before the page loads). That matters because real TV mode renders the legacy markup (`.skinHeader`, `.alphaPicker-fixed-right`, `button.card`).
- **Batch 8 (`3afd1d1`) is not on the server yet.** It fixes the two old-engine failures (library content under the toolbar on old tablets at 601–1099px, and drawer rows at 40px). It also slims the TV header at 960×540 (about 142 → 115px) and aligns the Enhanced drawer header. It was tested on mocks only.

## Open items, in order

1. **User device test of `7ed69f2`: no answer yet.** The manager sent this checklist on 2026-11-29 and the user hasn't replied.
   - Frame TV: lag or card jump on focus, focus highlight, details poster and text side by side, no box behind the Media Bar, A–Z rail scrolls to Z, no overlaps in the library toolbar.
   - Phone: drawer items spaced and aligned (Enhanced Panel, Bookmarks), library buttons inside the glass header, A–Z letters easy to tap, details info wraps, the "⋯" menu looks right.
   - It also asked for the Frame's model year.
2. Live-check `3afd1d1`: real layouts plus the old-engine simulation, using the re-verify list at the end of `WORKLOG.md`. If it passes, re-pin the server to it.
3. Open risks flagged by the worker:
   - The phone header now grows with the wrapped toolbar. If Jellyfin offsets the page by the header height, the first card drops about 122px. If that happens, remove the extra 136px phone top padding.
   - The TV A–Z rail relies on the browser's own focus scrolling. Jellyfin's TV focus manager may suppress it.
   - Many phase 4 class names came from memory of older jellyfin-web, so surfaces whose class names changed in 12.4 may be unstyled.
4. Release, once the user is happy: mark PR #1 ready, bump the version to 0.1.9 (or 0.2.0), add a CHANGELOG entry, merge, tag and release. Then **re-pin the server Custom CSS to the tag**, never a SHA or `@main` (see CLAUDE.md).

## How the user wants to work

- **The user is only the tester.** Never ask them to paste `@import` lines, toggle CSS settings or change Display settings. Claude records the current server Custom CSS, swaps the pin itself, confirms the new files load, then gives the user only a short "what to look at on TV and phone" list.
- The user has a Samsung Frame TV (old Chromium 69 engine, legacy TV markup) and a phone.
- Keep messages short and plain. Report what was verified live and what was tested on mocks only.
- Live testing and changes to the server need the user's own computer: their Chrome, logged in to their Jellyfin. A cloud session has to attach that computer through Remote Control. Without it, tell the user what is blocked; never fake a live check.
- Sub-sessions are fine for large batches. Brief them fully, because they start cold.
