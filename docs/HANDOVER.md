# Glasswork handover (2026-12-08)

## Update, later on 2026-12-08: TV rebuilt on Jellyfin's own layout
- Branch `claude/project-thread-apaoxx` (PR #2, base polish/mobile-tv) contains all of batch 8 plus the TV rebuild: on layout-tv the theme only paints (DESIGN "TV: Jellyfin's layout, Glasswork's paint"; `scripts/tv-fence.mjs`).
- The server Custom CSS is pinned to `@2251dd1f5c8949b20b18dd89734f2e2cd0bbec9c` (0.2.0, unreleased), set 2026-12-23. It replaced ElegantFin, which Daniel ran after removing Glasswork. Server: Daniel's LAN Jellyfin 12.4. Rollback: the ElegantFin block under "What the server is running".
- Live-checked: desktop and phone identical to 7ed69f2; TV mode looks like stock Jellyfin TV in monochrome. Waiting on Daniel's Frame test.
- Batch 8 items below about the TV header, A–Z rail and TV toolbar no longer apply.


## Where the code is
- `main` = release v0.1.8 (`85a5aa4`).
- `polish/mobile-tv`, tip `3afd1d1`: phases 1–5 and fix batches 1–8, 26 commits ahead of main. Draft PR https://github.com/mollerstudio/jellyfin-glasswork/pull/1. Not merged, tagged or version-bumped.
- `claude/wonderful-tesla-jjdxl2` is fully contained in polish/mobile-tv, so it is redundant.
- docs/WORKLOG.md has one section per phase and batch, each with a re-verify list.
- New on the branch: src/70-touch.css, src/80-tv.css, src/95-legacy.css (Chromium 68/69 TV fallbacks), and the check scripts scripts/baseline-check.cjs, verify-minify.cjs and perf-count.cjs. Run `node build.mjs` and all three after every change.

## What the server is running
- The Jellyfin server Custom CSS (Dashboard → Branding → "Custom CSS code") holds four @import lines (glasswork, mediabar, enhanced, liquid-glass) pinned to `@2251dd1f5c8949b20b18dd89734f2e2cd0bbec9c`. This is a test pin, not a tag.
- Before that it held ElegantFin. To roll back, restore:

  ```css
  @import url("https://cdn.jsdelivr.net/gh/lscambo13/ElegantFin@main/Theme/ElegantFin-jellyfin-theme-build-latest-minified.css");
  @import url("https://cdn.jsdelivr.net/gh/lscambo13/ElegantFin@main/Theme/assets/add-ons/media-bar-plugin-support-latest-min.css");
  @import url("https://cdn.jsdelivr.net/gh/mihaif7/elegantfin-jf12@main/Theme/ElegantFin-jf12-modern-latest.css");
  ```
- Rollback value: the same four lines at `@v0.1.8`: `@import url('https://cdn.jsdelivr.net/gh/mollerstudio/jellyfin-glasswork@v0.1.8/dist/<glasswork|mediabar|enhanced|liquid-glass>.min.css');`, one line per file.
- 7ed69f2 passed every modern-engine check in Jellyfin's real TV and phone modes (localStorage.layout set before the page loads). Real TV mode renders the legacy markup: .skinHeader, .alphaPicker-fixed-right, button.card.
- Batch 8 (`3afd1d1`) is NOT on the server yet. It fixes old-engine library content sitting under the toolbar at 601–1099px and drawer rows falling to 40px. It also slims the TV header at 960×540 (142 → 115px) and aligns the Enhanced drawer header. Tested on mocks only.

## Open items, in order
1. User device test of 7ed69f2: no answer yet.
   - Frame TV: lag or card jump on focus, focus highlight, details poster and text side by side, no box behind the Media Bar, A–Z rail scrolls to Z, no overlaps in the library toolbar.
   - Phone: drawer items spaced and aligned (Enhanced Panel, Bookmarks), library buttons inside the glass header, A–Z easy to tap, details info wraps, the "⋯" menu looks right.
   - We also asked for the Frame's model year.
2. Live-check 3afd1d1: real layouts plus the old-engine simulation, using the WORKLOG batch 8 re-verify list. If it passes, re-pin the server to it.
3. Open risks:
   - The phone header now grows with the wrapped toolbar. If Jellyfin offsets the page by the header height, the first card drops about 122px; if so, remove the extra 136px phone top padding.
   - The TV A–Z rail relies on native focus scrolling, which Jellyfin's TV focus manager may suppress.
   - Phase 4 class names came from memory of older jellyfin-web and may miss 12.4 markup.
4. Release once the user is happy: PR ready, version bump, CHANGELOG, merge, tag, release. Then re-pin the server to the tag, never a SHA or @main.

## How the user wants to work
- The user is ONLY the tester. Never ask them to paste @import lines or change any CSS setting. You record the current server Custom CSS, swap the pin yourself, confirm the new files load, then give them only a short "what to look at on TV and phone" list.
- Devices: a Samsung Frame TV (old Chromium 69 engine, legacy TV markup) and a phone.
- Keep messages short and plain. Always say what was verified live and what was tested on mocks only.
- Live testing and server changes need the user's computer (their Chrome, logged in to their Jellyfin). Attach it through Remote Control (list_computer_folders / request_computer_folder). If that's unavailable, say what is blocked; never fake a live check.
- Sub-sessions are fine for large fix batches. Brief them fully, because they start cold.
- Do not merge, tag or release without the user's go-ahead.

## Update 2026-12-23: audit and 0.2.0
- Daniel removed the theme from the server: rows did not scroll sideways and the home rows covered the Media Bar after visiting a library. Both reproduced and fixed, with the rest of the audit list in CHANGELOG 0.2.0.
- Test rig that found them: the `jellyfin/jellyfin:12.4` container with generated media, the Media Bar script injected in index.html, the Jellyfin Enhanced release dll in /config/plugins, and Playwright. Mocks had missed both: always test scrolling by scrolling, and pages by navigating between them.
- Live-checked in Daniel's Chrome after the swap (1038×684, dark): home, sideways row scrolling by wheel, home → libraries → home, a movie page and its menu. Not checked live: phone, Frame TV, the player.
- That PC reports a touch pointer, and Jellyfin adds no row arrow buttons to the page there.
- Do not reload the tab when working in Daniel's browser: without "remember me" it signs them out. Change `location.hash` instead.
