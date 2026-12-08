# Worklog: polish/mobile-tv

Implementation log for the phone / tablet / TV polish pass. Each phase is one
commit on `polish/mobile-tv`; load a commit live with
`https://cdn.jsdelivr.net/gh/mollerstudio/jellyfin-glasswork@<sha>/dist/<file>.min.css`.

## Phase 1: Foundation

Commit: `Phase 1: one blur switch, glass tokens, dedupe, safe minifier`

- `src/00-tokens.css`: new tokens `--gw-hairline`, `--gw-sheen`, `--gw-rim-hi`,
  `--gw-rim-lo` (rims flip in light theme), `--gw-text-halo` (flips),
  `--gw-scrim` / `--gw-on-art` (over-artwork colours, never flip) and
  `--gw-backdrop-minor` (derived from `--gw-backdrop`).
- `src/20-surfaces.css`: `.MuiMenu-paper` and `.actionSheetContent` no longer
  write `blur(var(--gw-blur))`; they inherit `var(--gw-backdrop)` from the
  panel rule. Library count chip, view button and tab slider read
  `--gw-backdrop-minor` (desktop only). Hard-coded black bottom rims replaced
  by `--gw-rim-lo`; the repeated sheen gradient by `--gw-sheen`. Deduped: the
  two dock blocks, the three `.MuiMenu-paper` blocks, the popover margin rules,
  the toolbar stack rules, the action-sheet scroller rules, `::after`/`:after`.
- `src/40-cards.css`: removed the hovered-card badge blur. Overlay, progress
  bar and play disc use `--gw-scrim` / `--gw-on-art`. Removed dead
  `.cardOverlayButton { color: #fff }`. Badge drop shadow smaller.
- `src/50-pages.css`: Enhanced review-button rules moved to the add-on;
  duplicate `.itemTags` / `.listItemBody` rules merged.
- `src/60-player.css`: duplicate `.sliderBubble` removed. Up-next panel was
  white text on `--gw-glass-strong` (white in light theme): now OSD faux glass.
- `src/90-adaptive.css`: `layout-mobile` and `layout-tv` set
  `--gw-backdrop-minor: none`; removed the inert TV hover rule.
- `src/10-base.css`: stale "affordance comes from underline" comment and the
  contradicted `a:hover` underline removed.
- `addons/enhanced.css`: streams panel reads `var(--gw-backdrop)`; rating tags
  use the over-artwork tokens; duplicate `.je-as-sup` removed; review buttons
  consolidated here.
- `scripts/gen-liquid-glass.mjs` (→ `addons/liquid-glass.css`): lens rules are
  wrapped in `@container not style(--gw-backdrop: none)` so lite mode turns
  the lens off too (verified in Chromium); menu text halo uses
  `--gw-text-halo` (was dark-only); comments now state the real values
  (2px / 1px blur, 60% tint).
- `build.mjs`: safe minifier. Strings, `url()` and `/*! */` comments are
  copied verbatim; spaces are only removed next to `{ } ; , > ~` and before
  `!important`; descendant spaces and `calc()` spaces are kept. The dist
  banner now reads the real version (was stale v0.1.7).
- `scripts/verify-minify.cjs` (optional, needs Playwright): parses every
  source and its minified build in Chromium and compares the CSSOM. Result:
  glasswork 416 rules, enhanced 38, liquid-glass 8, mediabar 21, all identical.
  A selector-heavy sample (attribute strings with spaces, `:is()`, `:has(>)`,
  `calc()`, `@container`, `@supports`) also round-trips identically.
- Docs: DESIGN blur budget table (the avatar disc is faux glass, minor
  surfaces are desktop only, lens values), token table; README and
  ARCHITECTURE no longer claim a blurred details ribbon.

Needs live verification:
- Desktop: menus, sort / filter popovers and action sheets still frost
  (now with the saturation boost of `--gw-backdrop`); lens still on.
- Phone / tablet: library count chip, view button and tab slider are faux
  glass (no blur) but still look like glass.
- Light theme: dock and pills have a white top rim and a faint bottom rim
  (was a dark top line in light).
- Card hover in light theme: the play disc turns white on hover (was black).

## Phase 2: Phone and tablet

Commit: `Phase 2: phone and tablet: 44px targets, header fit, safe areas, details`

- `src/00-tokens.css`: `--gw-tap` (minimum hit size; 0 on desktop).
- `src/70-touch.css` (new layer):
  - `--gw-tap: 44px` on `layout-mobile` and any `pointer: coarse`.
    `touch-action: manipulation` on all interactive controls.
  - Phone header (≤600px): `--gw-b` 44px, pill padding 2px (pill 50px),
    inset 8px.
  - Dock below 1100px: shrinks, scrolls sideways, no scrollbar, links never
    wrap. Below 480px links with an icon collapse to icon-only discs; the
    Enhanced random / active-streams / SyncPlay buttons are hidden in the
    header (matched by class/id/aria/title patterns, see verify list).
  - `max(<designed>, var(--gw-tap))` on library count chip, view button,
    ButtonGroup (Play All / shuffle / sort / filter), menu and sheet rows,
    drawer rows, card overlay buttons. Card title links get a 12px taller hit
    area via a pseudo-element (no layout change).
  - Safe areas: now-playing bar, action sheets, fullscreen dialogs.
  - Touch cards (`hover: none`): overlay shown in its final state, solid white
    play disc, 0.97 press scale.
  - Phone details: stacked primary container, ribbon at 26svh, meta row wraps
    (each item nowrap), 48px buttons that wrap, track selects full width,
    smaller detail labels, cast portraits 30vw.
  - Phone library: grid reserves 30px for the A–Z rail; rail buttons compact.
  - Popovers limited to the dynamic viewport height.
  - Tablet (601–1099px): ribbon padding, wrapping buttons/meta, cast 18vw.
- `src/20-surfaces.css`: header geometry uses `--gw-pp` (pill padding); header
  and drawer pad with `env(safe-area-inset-*)`; the stock MUI actions box
  (`.MuiBox-root:not(:last-child)` in the first toolbar) gets the same pill as
  `.je-header-actions-host`, so the pill no longer depends on the plugin; the
  avatar disc targets the last box only and never shrinks. Drawer: no border,
  no rim (the white right-edge hairline), soft outer shadow. `dvh` with `vh`
  fallback on the small dialog and the action-sheet scroller.
- `src/50-pages.css`: phone ribbon offset `18svh` (vh fallback).
- `addons/mediabar.css`: phone slide padding, plot clamped to 2 lines,
  tagline hidden, logo ≤64px, 44px buttons, dots 8px (active 22px) with a
  44px tall invisible hit area.
- `addons/enhanced.css`: rating tags keep 40px clear of the top-right
  indicators, wrap, and stack in a column on phones.
- `scripts/gen-liquid-glass.mjs`: lens also on the stock actions pill.
- `DESIGN.md`: touch targets 44px (was 40) with the `--gw-tap` rule, phone
  header rule, viewport-unit and safe-area rule, new layers in the table.

Needs live verification:
- Phone 390px: header = menu disc, dock (scrolls), actions pill with 2 icons,
  avatar; nothing overflows. Check that the three hidden Enhanced buttons are
  the right ones (random, streams, SyncPlay) and nothing else disappeared.
  If not, send me their real class names.
- Phone without Jellyfin Enhanced: stock header buttons form one pill.
- Drawer: no white right edge.
- Details on phone: meta row wraps, no clipping; buttons 48px; poster/title
  stacked; cast row three across.
- Library grid on phone: third column clear of the A–Z rail; rating tags do
  not cover the watched check.
- Notched iPhone (if available): header and now-playing bar clear the notch
  and home indicator. The page under the header may now start a few px lower
  than the spacer Jellyfin reserves; tell me if content hides under it.
- Media Bar on phone: shorter slide, 2-line plot, dots tappable.
- Tablet 820px portrait and 1180px landscape: dock, details, grids.

## Phase 3: TV

Commit: `Phase 3: TV: shift-free focus, show-focus rings, 52px controls, 10-foot type, overscan`

- `src/80-tv.css` (new layer):
  - Tokens: `--gw-tap` / `--gw-b` 52px, icons 26px, overscan safe area
    `--gw-tv-x: 5vw`, `--gw-tv-y: 4vh` used for header insets, page gutters
    and Jellyfin's `.padded-left/right`. (Note: phase 2 had dropped the old
    `.layout-tv { --gw-b: 52px … }` line from 20-surfaces; it lives here now.)
  - 10-foot type: body 20px, section titles 28px, card text 18/16px, menu,
    sheet, list, drawer and tab text 20px, dock 19px, toolbar 17px, labels 17px,
    tooltips 16px. Details: title 52px, meta 19px, overview 21px, facts 18px.
  - 52px minimum on buttons, tabs, icon buttons, inputs, selects; detail
    buttons 60px, Play 72px; A–Z picker 40px.
  - Focus rings on `.layout-tv …:focus` and `.show-focus:focus` for buttons,
    tabs, header buttons, detail buttons, icon buttons, MUI buttons, A–Z,
    section titles, inputs; rows (sheet / menu / list / drawer) get an inset
    ring and the selected fill; ink buttons get a gap ring. Box-shadow only.
  - Cards: no ring on `.card`, one ring on `.cardScalable`, 4% scale on
    `.cardBox`, transform-only transition (120ms), every other transition and
    animation inside cards disabled. Focused cards show a bottom scrim and a
    play disc (not on folders / people). Row scrollers get 10px block padding
    so the ring is not clipped.
  - Details at ≥1100px: poster `position: absolute` (scrolls with the page,
    capped at `min(18vw, 30vh)` wide), wrapper padding 8vh instead of 18vh.
  - Library pages: near-opaque app-bar band and the grid starts below both
    toolbars, so the count chip no longer overlaps row 1.
  - Login glow: no animation, no `will-change` on TV.
- `src/90-adaptive.css`: old TV focus rules (outline + 12px/32px blurred
  shadow, the doubled ring) and card transition removed.
- `src/40-cards.css`: desktop card focus ring scoped to `html:not(.layout-tv)`.
- `addons/mediabar.css`: TV slide card is no longer a flat grey rectangle:
  a radial scrim from the bottom-left fades out on all sides, no border,
  radius or shadow; text halo; 52px controls with a box-shadow focus ring; no
  transitions; 12px dots (active 32px) with a 52px hit area; 56px space below
  the slideshow so the dots stay out of the next heading. Phone keeps a
  bottom-up scrim (now `--gw-scrim`, was `--gw-base`, which went white in light).
- `DESIGN.md`: new "TV focus (hard rule)" section.

Checked in headless Chromium on a mock row: focusing a card, a button or a
list row leaves every other element's layout box unchanged.

Needs live verification on the TV:
- D-pad down through home rows: no lag per step, nothing shifts, one ring on
  the poster only, scale not clipped by the row.
- Rings visible on: header buttons, dock links, tabs, library toolbar, sort
  and filter menus, action-sheet rows, drawer rows, details buttons, OSD
  buttons, settings inputs and selects.
- Text readable from the sofa (details meta and overview, menus).
- Header and row starts are inside the TV's visible area (overscan).
- Details page: poster beside the text, fully on screen, scrolls with page.
- Library: "1-100 of 671" chip and toolbar sit above row 1, not over it.
- Media Bar: no grey box behind the text; dots not touching "Continue
  watching"; dots and buttons show the focus ring.

## Phase 4: Coverage sweep

Commit: `Phase 4: coverage: now playing, list rows, toggles, Live TV, settings, OSD extras`

Abyss was used only as a list of surfaces to cover; no code was taken from it.
Class names come from jellyfin-web (10.x) and are **unverified on 12.4**. Unused
selectors cost nothing, but a renamed class means that surface is still unstyled.

- `src/30-controls.css`: Jellyfin's blue focus tint on icon / flat buttons /
  tabs neutralised; legacy `.mdl-switch` toggles (ink track when on, base
  thumb, focus ring), `.mdl-radio`, plain checkbox rows (touch height),
  `.selectArrow`, `.progressring*`, monochrome `.MuiTouchRipple-root` (base
  coloured on ink buttons); the `.listItem` family (index number, image,
  body text, `.secondary`, overview, indicators, media info, hover fill on
  clickable rows, current queue entry).
- `src/40-cards.css`: `.unairedIndicator` / `.missingIndicator` chips,
  `.playstatebutton-icon-played` ink, favourite heart red, blurhash radius,
  multi-select checkbox over artwork, cast/people cards, `.homeLibraryButton`
  (My Media tiles, faux glass).
- `src/20-surfaces.css`: drawer `.navMenuOptionIcon/Text/-selected`, MUI drawer
  list buttons, icons, subheaders, dividers; `.dialog-fullscreen` opaque and
  unblurred (a full-screen blur was the most expensive layer on phones);
  `.formDialogHeader-clear` / `-Footer-clear`.
- `src/50-pages.css`: detail extras (`.parentName`, replay / trailer buttons,
  more-from sections, child item rows), `.detailTable` and media info,
  `.noItemsMessage`, `.paging` / pager buttons, A–Z rail as one faux-glass pill,
  settings pages (one panel per top-level section on home screen, display,
  language, subtitles, playback, controls, profile, Quick Connect; per-library
  settings as divided groups), profile avatar, Quick Connect code field,
  subtitle preview; Live TV guide (header, timeslots, channel cells,
  program cells with focus ring, category accents monochrome, Live/New/
  Premiere tags as outline chips, current-time indicator ink instead of blue),
  timer / recording indicators in the error red; plugin config pages: links
  and submit buttons monochrome.
- `src/60-player.css`: `.iconOsd` volume/brightness popup, `.playerStats*`,
  `.chapterThumb*`, `.osdPoster` (rounded; hidden ≤600px), `.syncPlayIconCircle`;
  now-playing bar (artwork, round buttons, ink play/pause, slider, time);
  Now Playing page (artwork, title, times, buttons, ink play disc, slider,
  queue rows). OSD buttons keep white when focused by mouse (no sticky fill).

Needs live verification (desktop, phone, TV):
- Music: now-playing bar and the Now Playing page + queue.
- Episode list on a season page, album track list, playlist rows.
- Settings: Display, Home screen (per-library groups), Subtitles (preview),
  Profile (avatar), Quick Connect code; toggles, radios, checkboxes, selects.
  Tell me if any page shows panels nested inside panels.
- Live TV guide, recordings, timers: no blue anywhere; program focus ring.
- Player: volume popup, playback info (stats), chapter thumbnails in the
  scrubber, OSD poster.
- A plugin configuration page (e.g. Jellyfin Enhanced settings): no blue.
- Drawer (phone): icons and selected row.

## Phase 5: Performance

Commit: `Phase 5: performance: hairline cards on phone/TV, no plugin blur, no will-change, docs`

- `src/40-cards.css`: card shadow `0 4px 14px` → hairline + `0 2px 6px`
  (desktop), hover `0 10px 22px` → `0 8px 16px`; desktop keyboard focus ring
  no longer adds the 32px panel shadow.
- `src/90-adaptive.css`: phone and TV: cards, list images and the details
  poster draw the hairline only; badge drop shadow removed; `.visualCardBox`
  shadow removed; `--gw-shadow` / `--gw-shadow-s` tighter (20px / 6px).
  Details hero on phone/TV: no mask, no scroll-driven animation, a static
  gradient instead. Login drift off on `layout-mobile`. Hidden spinners
  stop animating.
- `src/50-pages.css`: login glow `will-change` removed; Play button shadow
  uses the token.
- `src/60-player.css`: up-next, volume popup and stats shadows 24px → 16px.
- `addons/mediabar.css`: the plugin's own `backdrop-filter` on Play,
  detail, favourite, arrows, chrome and dots removed on every tier (they blur
  the playing slideshow each frame); Play shadow smaller.
- `scripts/perf-count.cjs`: static counter (CSSOM, tokens resolved).

### Perf counts (theme CSS: core + the three add-ons)

| | v0.1.8 (main) | after phase 5 |
| --- | --- | --- |
| `backdrop-filter` rules that blur | 15 | 12 on desktop (3 of them are the lens add-on). On phone 6 apply, at 12px: the 3 minor surfaces resolve to none and the lens is desktop-only. On TV all resolve to none |
| `box-shadow` rules with a ≥20px blur | 12 | 7 (all single open panels or the one details poster; 0 on repeated items). On phone/TV they resolve to 20px |
| `will-change` rules | 1 | 0 |
| Soft shadow per card | 14px (every card, every tier) | 6px desktop, none phone/TV |

The 15 → 12 drop: the hovered-card badge blur, and the duplicate literal
`blur()` rules on `.MuiMenu-paper` / `.actionSheetContent` (now inherited).
The plugin blur stripped in Media Bar is not counted above because it lives in
the plugin's own CSS. The live counts the scouts measured (about 367 elements
with a ≥30px shadow, about 30 `will-change`) come mostly from Jellyfin and plugin
CSS, not the theme. To measure live, paste this into the browser console on
home, before and after:

```js
(() => { let bf = 0, sh = 0, wc = 0; for (const e of document.querySelectorAll('*')) { const s = getComputedStyle(e);
  if ((s.backdropFilter || s.webkitBackdropFilter || 'none') !== 'none') bf++;
  if (s.boxShadow !== 'none' && [...s.boxShadow.matchAll(/(-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/g)].some(m => +m[3] >= 30)) sh++;
  if (s.willChange !== 'auto') wc++; } return { backdropFilter: bf, shadow30: sh, willChange: wc }; })()
```

## Final: what to verify live

Load the latest commit of `polish/mobile-tv` with
`@<sha>/dist/glasswork.min.css` plus the three add-ons. Check dark **and**
light theme on each device.

**Phone (390px, Chrome Android and/or iOS Safari)**
1. Header: menu disc, scrolling icon dock, a two-icon actions pill and the
   avatar fit on one line. Random, active-streams and SyncPlay are gone from
   the header and nothing else disappeared.
2. Drawer: no white right edge; icons and selected row; clears the notch.
3. Home: Media Bar slide shorter, plot two lines, dots tappable; cards have
   hairlines (no soft shadows); tapping a card feels immediate.
4. Library grid: third column clear of the A–Z rail; rating tags don't cover
   the watched check; toolbar buttons are 44px.
5. Movie details: title and poster stacked, meta row wraps (nothing clipped
   on the right), buttons 48px and wrapping, cast three across, hero is a
   static gradient.
6. User menu, sort and filter menus, "…" action sheet: rows 44px, sheet
   clears the home indicator.
7. Music: now-playing bar clears the home indicator; Now Playing page.
8. Settings: Display, Home screen, Subtitles, Profile, Quick Connect.
9. Login page (server-wide Custom CSS): no drift animation, card readable.

**Tablet (820px portrait, 1180px landscape)**
1. Dock scrolls if needed at 820, centred at 1180.
2. Details: 820 uses the stacked layout, 1180 the desktop two-column layout.
3. Grids and library toolbar: no overlap; library pills not blurred.

**TV (webOS / Tizen / Android TV, `layout-tv`)**
1. D-pad down through home rows: no lag per step, no shifting, one ring on
   the poster, play disc on playable items, scale not clipped by the row.
2. Rings visible on header buttons, dock links, tabs, library toolbar,
   sort/filter menus, action-sheet rows, drawer rows, details buttons, OSD
   buttons, settings inputs, Live TV guide cells.
3. Overscan: header and the first poster of each row fully visible.
4. Text readable from the sofa: details meta, overview, menus, card titles.
5. Details: poster beside the text, fully on screen, scrolls with the page.
6. Library: toolbar and "1-100 of 671" chip above row 1, not over it.
7. Media Bar: no grey rectangle, dots not touching the next heading,
   buttons and dots show a ring.
8. Player: OSD buttons, volume popup, playback info, chapter thumbnails.

**Desktop (regression)**
1. Lens still on dock, actions pill, toolbar pills and menus (Chromium).
2. `:root { --gw-backdrop: none }` in Custom CSS: no blur and no lens
   anywhere.
3. Card hover: crisp poster, play disc, quick actions; smaller shadow.
4. Menus and popovers keep their spacing (8px padding, 2px row gap).

## Fix batch 1

From the live QA pass on Jellyfin 12.4 (Chrome, emulated phone / TV) and the
static review. Version not bumped, nothing tagged.

### Blockers
- **B1 TV card focus** (`src/80-tv.css`): every card rule keys off
  `.card:focus-within` (plus `.card:focus`). Only `.cardScalable` scales 4%
  (text stays put and sharp) and carries the ring; the focused anchor / overlay
  button inside the card draws no outline or shadow. Scrim and play disc
  follow focus-within. Transform + box-shadow only; row scroller padding
  10 → 16px so the scaled ring is not clipped.
- **B2 old TV browsers**: no `:is()`/`:where()` left in `src/` or the Media Bar /
  Enhanced add-ons (only the desktop-only lens add-on keeps them). Expanded by
  script into plain lists: 20, 30, 50, 60, 70, 80, 90, mediabar, enhanced.
  `:has()` rules in TV paths got unconditional fallbacks (library grid
  padding-top on TV; login drift off on TV). The details-hero `:has()` override
  in 90 only needs to beat a `:has()` rule, so no fallback is needed there.
- **B3 details**: TV two-column layout from **900px** (was 1100). The wrapper is
  the containing block (`position: relative`); primary / secondary containers,
  ribbon and image container are `position: static` and lose their own
  padded-* gutters, so the poster sits at `left: 5vw` and the text is padded
  past it (poster + 48px). `--gw-poster` is `18vw`, `min(18vw, 30vh)` under
  `@supports`. The desktop ≥1100 block and the ≤1099 stacked block in 50, and the
  tablet block in 70, are scoped to `html:not(.layout-tv)`.
  Phone / tablet: ribbon, infoWrapper, nameContainer and all `itemMiscInfo` rows
  get `width: auto; max-width: 100%; min-width: 0; box-sizing: border-box`, the
  meta rows are `flex-wrap: wrap`.
- **B4 Media Bar scrim** (`addons/mediabar.css`): `.slide-content` has no
  background on phone or TV. The scrim is a `::before` (z-index -1 inside the
  now-isolated block, `overflow: visible`) with negative offsets and a
  `closest-side` radial that reaches 0 before any edge of its own box.

### Important
- **I1** `html:root.layout-tv` and `html:root:root` in 90 beat
  `:root[data-theme="light"]`: light theme keeps the opaque TV / no-blur fills.
- **I2** TV: `transition: none` on buttons, tabs, rows, menu items, guide cells,
  inputs, detail / header buttons, search field, dock links. Focused inputs
  keep their resting border colour (ring only). `.layout-mobile .cardBox
  { transition: none }` deleted, so the 70-touch press scale works again.
  DESIGN "TV focus" now allows an instant fill / colour change.
- **I3** end of `60-player.css` and the lens generator: in the player, menus,
  popovers, action sheets and the streams panel are `rgba(raise, .96)` with no
  blur and no lens. No non-`:has()` fallback: browsers without `:has()` are
  old TV Chromium, where `--gw-backdrop` is already none.
- **I4** ≤480px header hide: exact `#randomItemButton`, `#je-active-streams`,
  `button[aria-label="SyncPlay"]` (+ legacy `.headerSyncButton`), only in
  `header.MuiAppBar-root:not(.videoOsd-appBar)`. Pattern selectors removed.
- **I5** `@media (pointer: coarse) and (max-width: 1099px)`: `--gw-b: 44px`,
  `--gw-i: 22px` (the dock already scrolls sideways below 1100px).
- **I6** library toolbar centre pill reads `--gw-backdrop-minor`; any coarse
  pointer sets `--gw-backdrop-minor: none`.
- **I7** `--gw-poster` fallback; plain padding / `right` before the `max(env())`
  lines in the OSD; `inset` → top/right/bottom/left (TV card scrim, Media Bar
  dots, card title hit area, A–Z hit area); `vh` before `dvh` on the phone
  popover max-height.
- **I8** `.MuiDrawer-paper:focus, :focus-visible { outline: none }`.
- **I9** TV type: card title 22px, secondary 18px, section titles 32px, menu
  rows 21px, meta 18px, overview 22px, details meta 20px, tooltips 18px.
- **I10** card title hit area 6px up/down (was 12px, overlapped); section
  title links 44px tall on coarse pointers and `layout-mobile`; A–Z letters on
  phone get a hit area 16px wider (sideways only: 27 letters share the rail
  height, so vertical growth would overlap); Media Bar dots 44px tall, 20px
  wide hit areas; scroll buttons also hidden on `layout-mobile`. TV A–Z stays
  40px (27 letters must fit a column) and the ring + halo make it 52px.
- **I11** phone / TV: `will-change: auto !important` on cards (card, box,
  scalable, image container, overlay), `.lazy`, `.skinHeader`, the app bar,
  backdrop / background containers, and Media Bar inactive slides (+
  descendants) and dots. Row scrollers and the player untouched. The theme
  itself still has zero `will-change`.
- **I12** light theme: menus / popovers / action sheets 96% (lens: 85%);
  new `--gw-title-halo` token (none in dark; a soft base-coloured glow in light)
  on section titles.

### Minor
- `.show-focus:focus` ring and row rules are TV-only now (desktop keeps its 2px ring).
- Desktop: the env()-only padding on `.nowPlayingBar` and `.dialog-fullscreen`
  is now `layout-mobile` only, so desktop keeps Jellyfin's own padding.
- Header dock scroller (≤1099px) has block padding so focus rings fit.
- DESIGN and code agree: the poster box scales, not the card box.
- `verify-minify.cjs` compares full style-rule text (comma spacing normalised);
  `perf-count.cjs` exits 1 on `transition: all`, non-auto `will-change`,
  `:is(`/`:where(` in a TV/phone rule, literal `blur(` in backdrop-filter
  outside the lens; warns on `:has(` in TV rules.
- Minifier: the `;}` pass runs on code parts only (strings and url() untouched).
- `undefined/tv.png` removed; `.gitignore` added.
- DESIGN / CLAUDE: add-ons over artwork may use literal colours; hard rule 9
  (no `:is`/`:where`/bare `:has` in TV or phone paths).

Checks run here: `node build.mjs`, `verify-minify.cjs` (identical, 735 core
rules), `perf-count.cjs` (13 blurring backdrop-filter rules: +1 for the library
centre pill, which resolves to none on every tier but desktop-fine-pointer;
7 rules with a ≥20px shadow; 0 will-change; 0 failures). A mock page with
`html.layout-tv` at 960×540 confirmed focus-within scales the poster with one
ring, the TV details poster lands at the gutter with the ribbon and overview
starting past it, and light theme keeps the 92% TV glass.

### Re-verify live (load `@<sha>` of this branch, dark and light)
**TV (`layout-tv`, 1920 and ~960 wide)**
1. D-pad through home rows: ring + 4% scale on the poster only, no ring on the
   inner anchor, title text unscaled, scrim + play disc, ring not clipped.
2. Header buttons, dock links, menus, action sheets and the drawer still sized
   and ringed (the header rules were `:is()` before, so check them on a real
   webOS / Tizen if you have one).
3. Details at 1920 and at 960: poster at the left gutter, fully on screen,
   scrolls with the page; title, meta, all 5 buttons and the overview to its
   right, nothing covered; ribbon full text-column width.
4. Library: toolbar and count chip above row 1.
5. Media Bar: no rectangle or hard edge anywhere around the text; dots and
   buttons ringed. Type sizes (cards 22, sections 32) readable.
6. Light theme on TV: opaque menus / header pills (not 62% glass).
7. `will-change` live count on home (the console snippet above).

**Phone (390)**
1. Movie details: meta row wraps, rating / tags not clipped, `.infoWrapper`
   ≤ viewport width.
2. Header: random, streams, SyncPlay gone; Cast and Search present. In the
   player top bar SyncPlay and streams are still there.
3. Media Bar: no dark rectangle, soft fade; dots tappable.
4. Card press scale back; card title vs year links tap the right one; A–Z rail
   letters easier to hit; "Movies >" links 44px tall.
5. Drawer: no white edge when it opens. Light theme: user menu opaque enough
   over the Media Bar title; home section titles readable over the backdrop.

**Tablet (820, coarse)**: header buttons 44px, dock fits / scrolls; library
centre pill not blurred.

**Player (desktop + phone)**: open settings / audio / subtitles sheet and the
streams panel: opaque, no blur, no lens over the video.

**Desktop regression**: 2px keyboard ring on header / tabs (not the TV ring);
now-playing bar and full-screen dialogs keep Jellyfin's padding; lens still on
menus outside the player; details two-column layout unchanged at ≥1100.

**Known left as-is**: the settings-page panel rule uses a complex
`:not(.verticalSection .verticalSection)` (Chromium 88+), so old TV browsers
show those settings sections without the panel; harmless.

## Fix batch 2

From the live QA of be0fc03 on Jellyfin 12.4. Version not bumped, nothing
tagged. Commits: 86c859a (lens tint, light halo), db830c6 (baseline, TV
header, tap targets), and this worklog entry.

New TV baseline: Samsung Tizen 5.5 ≈ Chromium 69 (the user's Frame), LG
webOS 5 ≈ Chromium 68. DESIGN.md has a "Browser baseline" table and
`scripts/baseline-check.cjs` (no dependencies; reads the sources, because the
CSSOM keeps only the last of two declarations and hides fallbacks).

### 1. `:has()` on TV / phone
- **TV library band**: the `header:has(> second toolbar)` rule is gone. The
  second toolbar (`position: relative`) draws the band as `::before`, from the
  toolbar's bottom up to `-100vh`, `z-index: -1` (lands in the app bar's
  stacking context: above its background, below both toolbars' content),
  opaque to 48px above its bottom edge, then fading. Exists only when the
  second toolbar does, on every engine.
- **Details backdrop**: no plain selector exists for "details showing" outside
  the page (the backdrop is a sibling of the pages). Old engines keep 10-base's
  unconditional `.backgroundContainer.withBackdrop` 80% dim, so text is on a
  dimmed backdrop, flat rather than the gradient. Documented in 90-adaptive.
- **Phone nav icon collapse (≤480px)**: without `:has()` the links keep their
  labels and the dock scrolls sideways (min-width 0, max-width 100%,
  overflow-x auto at ≤1099px): nothing overflows. Documented in 70-touch.
- **A–Z grid padding**: sibling fallbacks (`.alphaPicker-fixed-right ~
  .itemsContainer…`, `~ * .itemsContainer…`), harmless if the rail comes after.
- **`.innerCardFooter:has(.itemProgressBar)`**: no fallback needed;
  `.card-hoverable` only exists where hover does (desktop).

### 2. Flex gap (Chromium < 84) → `src/95-legacy.css`
All inside `@supports not (inset: 0)` (Chromium ≤ 86). Each container gets
`gap: 0` and its children margins (`> *:not(:first-child)`: one class more
than `* + *`, needed to beat the `margin: 0 !important` on header and OSD
pill buttons). Covered: header toolbar (margin-right, because the actions pill
uses `margin-left: auto`), nav dock + icon-to-label, actions pill + Enhanced
tray, library toolbar stack, button groups, tabs slider, menu rows, action
sheet rows, drawer rows, card / list indicators, details meta row, buttons,
track selectors, details list labels, ribbon column (TV ≥900, desktop ≥1100),
search, player top bar and pill. Media Bar buttons and dots: same switch at the
end of `addons/mediabar.css`. Checked by emulating a no-gap engine in a mock
TV header at 960×540: identical positions to the modern build.

### 3. `min()` / `max()` / `clamp()`
Every declaration has a plain line first (`baseline-check` enforces it).
`--gw-gutter` clamp and the desktop `--gw-poster` clamp are now media queries
(exact same values). `dialog-small` is `width: 560px; max-width: 92vw`. The
dock scroller padding is a plain 6px (`--gw-pp` is never above 4px).
`max(<designed>, var(--gw-tap))`: the plain line is the designed size; 95-legacy
sets `var(--gw-tap)` for TV and phone (menu / sheet / drawer rows, switches,
checkbox labels, card overlay buttons, now-playing buttons, library toolbar
chip / buttons / groups, toolbar 64px on TV).

Found on the way (same baseline):
- `padding-inline` / `margin-inline` / `padding-block` shorthands are Chromium
  87: the TV header overscan insets, the TV row ring room (`.emby-scroller`),
  the dock link padding and the player top-bar inset were all lost on old TVs.
  Now physical sides (or `-inline-start/-end` longhands, fine from 69).
- `:focus-visible` (86) in a selector list drops the whole list: the drawer
  and popover `:focus { outline: none }` rules were dropped on old TVs (white
  focus edge). 11 lists split.

### 4. Phone tap targets
- **A–Z rail**: the React rail is a MUI ToggleButtonGroup, which the old
  `.alphaPickerButton` rule never matched (hence 19×20). Both get the small
  letter look and a `::after` 44px+ wide (22px into the reserved gutter).
  Vertically the hit area is the letter pitch: 27 × 32px = 864px is taller
  than any phone, and overlapping areas send taps to the wrong letter. Phones
  ≥ 800px tall get a 24px pitch (648px rail).
- **Card title links**: title `::before` grows 26px up over its own poster
  (same destination) and 2px down; the line under it 2px up and 26px down;
  a title with no line under it also 13px down. Mock at 390px: 45px each, no
  shared pixel. `.cardText` is `overflow-x: clip; overflow-y: visible` where
  supported (ellipsis kept, checked in Chromium), so the area leaves the line.
  `.btnCardOptions` stays on top (`z-index: 1`).

### 5. TV header at 960
`layout-tv` ≤1100px: library links text-only, 17px (34 physical px at the 2×
TV scale), 14px padding, 52px tall; 5% overscan kept. Mock at 960×540 with
logo + 4 libraries + 4 actions + avatar: dock 416px wide, no scroll needed.

### 6–8
- Lens menus 60% → 75% tint (light stays 85%); DESIGN updated.
- DESIGN "Performance rules": never release `will-change` on core scrollers
  (`.scrollSlider`, `.emby-scroller`) or the player. Nothing added.
- Light `--gw-title-halo`: `0 0 2px base, 0 0 6px base/.9, 0 0 16px base/.85`.

Checks: `node build.mjs`; `baseline-check.cjs` 0 failures (23 `:has()` rules
listed, all desktop-only, enhancement-only or with the fallbacks above);
`verify-minify.cjs` identical (814 core rules); `perf-count.cjs` 0 failures,
13 blurring backdrop-filter rules (unchanged), 0 will-change.

### Re-verify live (load `@db830c6` or later, dark and light)
**TV (Samsung Frame, Tizen) — the real old-engine test**
1. Header: dock, actions pill and avatar spaced (not touching); 2px between
   dock links and action buttons; icon-to-label space in links; 5% side inset.
2. Library page: near-opaque band behind both toolbars, posters not visible
   through the pills; toolbar chip / Play / view buttons 52px tall and spaced.
3. Menus, action sheets, drawer: rows 52px, icon-to-label space; no white
   outline on the drawer or menu paper when it opens.
4. Details: buttons spaced (14px), meta row items spaced, ribbon items
   stacked with space; backdrop dimmed (flat on Tizen < 105).
5. Home rows: focus ring not clipped top / bottom (row padding was lost).
6. Media Bar: buttons and dots not touching.
**TV at 960×540 (Android / Fire TV, or Chrome emulation with `layout-tv`)**
7. Every library link visible, text-only, 52px tall; focus moves through all.
**Phone (390)**
8. A–Z rail: letters look the same; each easy to hit from the gutter side.
9. Card title vs year: tap just above the title (bottom of poster) and just
   below the year; each opens the right target; the ⋮ button still works;
   long titles still end in "…".
10. Header ≤480: icon dock unchanged on modern phones.
**Desktop**
11. Lens on: user menu over the Media Bar no longer shows text through.
12. Light theme: "Continue Watching" over the Media Bar fade reads clearly.
13. Gutters, details poster size, dialog-small width unchanged at 1280, 1440,
    1920 (clamps rewritten as media queries).

## Fix batch 3

From the live QA of 95cd28f on Jellyfin 12.4 (2 batch-2 goals failed). Code
commit cde9b78. Version not bumped, nothing tagged.

### 1. TV dock at 960: focus did not scroll the pill
Could not reproduce the live DOM here, so the dock was made robust against
every cause that fits "scrollIntoView works, focus does not":
- Below 1100px the main header dock is `position: relative`, so it is the
  `offsetParent` of its links. Jellyfin's TV scrollManager focuses with
  `preventScroll` and does its own scrolling from offsets; with the toolbar as
  offsetParent it would measure the link as already in view.
- `justify-content: flex-start` (centred overflow is partly unreachable).
- The side padding moved into `::before` / `::after` spacers (`var(--gw-pp)`,
  10px on TV): flex end padding is not scrollable overflow in older Chromium,
  so the last link could not scroll fully in with its ring.
- Fit at ≤1100px TV: link padding 12px, 17px labels, no icons, and the logo
  link becomes a 52px logo disc (its label alone was ~120px).
Mock 960×540, logo + 4 libraries: dock 343px, no scrolling. Mock with 9
libraries: native `focus()` on the last link scrolls the dock to its end
(scrollLeft 144 of 144) and leaves 11px for the 9px ring + halo.
If it still does not scroll live, run on the TV page:
`d=document.querySelector('header .MuiToolbar-root:first-child > .MuiStack-root'); [d.scrollWidth, d.clientWidth, getComputedStyle(d).overflowX, d.lastElementChild.offsetParent===d]`

### 2. Phone A–Z rail
Live, the cards painted over the rail, so the 46px hit areas never got taps.
The rail now has `z-index: 5` (below the header), runs from under the library
toolbar (`--gw-header + 64px + safe top`) to 72px above the bottom (clear of
the now-playing bar), and the letters share that height (`flex: 1 1 0`,
≤ 32px each, rail capped at 27 × 32px). Hit areas `pointer-events: auto`.
Mock (390 wide, a positioned card block under the rail): 47px hit width;
height is the pitch, about 17px in a 664px-tall emulated viewport and about
22px on a real 844px phone.

### 3. Spacing without flex gap (every engine)
The batch-2 margins only ran under `@supports not (inset: 0)`, so stripping
`gap` in a modern browser showed no fallback. Now `src/95-compat.css` (was
95-legacy) sets `gap: 0` and child margins on **every** engine for the header
toolbar, dock (+ `.MuiButton-startIcon` margin-right 8px), actions pill and
Enhanced tray, library toolbar stack, button groups, tabs, menu / sheet /
drawer rows, indicators, details meta row (margin-right 14px, 20px TV; row-gap
kept, harmless), detail buttons (10px, 14px TV), track selectors, details list,
ribbon column, search, player top bar. Pattern `> :not(.hide) ~ *`: a hidden
first child leaves no leading space. The replaced `gap` declarations are
removed from 20/30/40/50/60/70/80. Media Bar: the plugin's `.button-container`
gap (15px) → margins (dots already use margins). Only the max() fallbacks stay
behind `@supports not (inset: 0)`.
Mock with every `gap` stripped from the build, desktop and TV: meta items
14 / 20px apart, buttons 10 / 14px, icon-to-label 8px, identical to the
unstripped build.

### 4. TV library toolbar and A–Z
Every `.MuiButtonBase-root`, `.MuiChip-root` and `.MuiInputBase-root` in the
second toolbar is 52px tall (buttons ≥52 wide); `.MuiSelect-select` centred.
TV A–Z rail: at `right: --gw-tv-x`, from under the toolbar to `--gw-tv-y`,
letters 52px wide sharing the height (≤ 52px), normal ring; the grid gets
`padding-right: tv-x + 52 + 16px` (sibling and `:has()` rules).

### 5. Light theme Media Bar fade
Read the plugin's CSS (M0RPH3US slideshow v6.1.3 in the Media Bar repo): it
masks its layers with `--slideshow-bottom-fade` (only the last 8% fades) and
the home rows start at `--slideshow-content-top` (65vh), i.e. over the image.
In light theme `#slides-container` now overrides the fade to be transparent
from the rows' start line and opaque 10vh above it, and applies it directly to
`.backdrop-container`, `.backdrop:not(.with-video)`, `.backdrop-overlay`,
`.gradient-overlay` (some layouts write the gradient literally). The slide
text and its scrim sit above that line. Note: the plugin's own CSS uses
clamp(), min(), inset and gap throughout, so on Chromium 69 the slideshow's
own layout is partly the plugin's to fix.

### 6
Secondary-line hit zone cut by the next section title: left as is (the title
is later in the DOM and wins its own pixels, which is correct).

Checks: build; `baseline-check` 0 failures; `verify-minify` identical (827
core rules); `perf-count` 0 failures, 13 blurring rules, 0 will-change.

### Re-verify live (load `@cde9b78` or later)
1. TV 960×540: whole dock visible (logo disc + text links, 52px); with more
   libraries, D-pad / Tab to the last link scrolls the dock and its ring is
   not cut. Run the console line above if not.
2. Phone: A–Z letters taller (fill the rail), tappable from 22px left of the
   rail over the posters; rail above the posters, below the header, clear of
   the now-playing bar.
3. Strip `gap` again (and on the Frame): details meta row, detail buttons,
   nav icon-to-label, actions pill, library toolbar, Media Bar buttons spaced.
   With a hidden first detail button: no leading space.
4. TV library: chip, Play / shuffle, view select, sort / filter 52px; A–Z
   rail at the right gutter, letters 52px wide with rings, posters not under it.
5. Light theme home: "Continue Watching" on the light page, slide text still
   on its dark scrim; dots still visible.
6. Regression: desktop header dock / actions / toolbar spacing unchanged;
   phone dock at ≤1099 same look (padding now spacers).

## Fix batch 4

From the live QA of df17f6b (batch 3 passed for the TV 960 header, spacing
without gap, TV toolbar heights and light theme). Code commit b3911e7.
Version not bumped, nothing tagged.

### 1. A–Z rail collapsed (regression from batch 3)
The real 12.4 DOM is `.alphaPicker-fixed-right > .MuiPaper-root >
.MuiToggleButtonGroup-root > button.MuiToggleButton-root`; batch 3 targeted
`rail > .MuiToggleButtonGroup-root` and skipped the Paper, which stayed a ~14px
block, so the letters were 0px tall. Now `rail > .MuiPaper-root` and
`rail .MuiToggleButtonGroup-root` (descendant, so it works with or without the
Paper) are flex columns (`flex: 1 1 auto; min-height: 0`) with
`overflow: visible` (the Paper's `overflow: hidden` cut the hit areas to the
letter width). The Paper is transparent with no radius or shadow; the rail
element itself is the visible pill (50-pages), so nothing needs clipping.
Buttons are `overflow: visible` too. Mock of the 12.4 DOM with MUI's own
styles as class rules and a z-index:1 card layer under the rail:
phone 390×763: 27 letters 21×20, hit 47px wide over the cards;
TV 1920×1080: 52×29; TV 960×540: 52×12.
TV letters ≥ 40px tall would need a 1080px rail (27 × 40) under the two
toolbars, more than a 1080px screen has; about 30px at 1920×1080. The 52px
width and the ring + halo (58px focused target) carry the focus.

### 2. TV 960 library toolbar overlap
Every item of the library toolbar's centre Stack is `flex-shrink: 0;
width: auto` (all layouts, in 20-surfaces), and the chip and its label are
`white-space: nowrap`, so the paging chip's wrapper can no longer be narrower
than the chip. At ≤1100px on TV the chip and view-button text is 16px.

### 3. Detail buttons and the actions pill: intended spacing
- `.mainDetailButtons`: **not** a joined pill. Separate round buttons, 10px
  apart (14px on TV), drawn as `margin-left` on each button after the first
  visible one (95-compat); the container's `gap` is 0 on purpose (spacing
  without flex gap, batch 3). If the buttons look joined live, the margin is
  not applying: check `getComputedStyle(btn).marginLeft` on the second button.
- Header actions pill (and the dock): **intended** as one pill holding round
  buttons 2px apart (DESIGN "Shape": a pill is a container of buttons), also
  `gap: 0` + 2px margins.

Checks: build; baseline-check 0 failures; verify-minify identical;
perf-count 0 failures, 0 will-change.

### Re-verify live (load `@b3911e7` or later)
1. Phone library: all 27 letters visible and tappable, including from the
   gutter left of the rail over the posters (≥44px wide); posters don't
   receive taps in the rail zone.
2. TV 1920 and 960: rail letters 52px wide with height, focus ring visible on
   each; posters not under the rail.
3. TV 960 library toolbar: paging chip, Play All group and view button don't
   overlap; 1920 unchanged.
4. Details: second detail button `marginLeft` 10px (14px TV).

## Fix batch 5

From the live review of a3918fd. Code commit c04ce6d. Version not bumped,
nothing tagged. Nothing confirmed in that review was touched: TV card focus,
TV details, phone meta wrap, phone header hiding, Media Bar, drawer, counts,
and the core scrollers' will-change.

### 1. Library toolbar overlap below 1100px
The second toolbar's stack was absolutely centred at every width. At
≤1099px it is now in normal flow (`position: static; transform: none;
margin-left: auto`, 20-surfaces). Phone (≤600px, 70-touch): the toolbar
`flex-wrap: wrap`s (no flex gap; line spacing is the stack's `margin-top`,
item spacing the 95-compat margins), and the stack takes its own full-width
line (`flex: 0 0 100%`, centred, `order: 1` so the title and the view button
share line 1; without the order the view button wrapped onto a third line).
Phone toolbar: 122px; the grid starts 136px down (`html.layout-mobile`
unconditional, plus the `:has()` rule to beat 20-surfaces' 72px), and the
phone A–Z rail now starts at `--gw-header + 130px`, below both lines (the header
would otherwise cover A and B). Centred only from 1100px.
Mock (title, chip in a wrapper Box, Play All group, sort, view button): no
overlaps at phone 390, TV 960, TV 1920, desktop 1920 and 1280.

### 2. TV A–Z letters ≥ 40px
TV letters `min-height: 40px` (they grow to 52px where the rail has room) and
the Paper scrolls vertically (`overflow-y: auto`, scrollbar hidden). The group
is `flex: 1 0 auto`, so it fills the Paper but never shrinks below its
letters. The Paper's 10px padding and scroll-padding keep the 3px ring + 6px
halo inside the scroller; the grid reserves `tv-x + 52 + 36px`. Mock: 40px
letters at 960×540 and 1920×1080; focusing "#" scrolls it fully into view
(scrollTop 769 / 294).

### 3. Desktop rail clipping
`.alphaPicker-fixed-right` is a flex column at every layout, the Paper and
the group are `flex: 1 1 auto; min-height: 0; overflow: visible`, and
the letters `flex: 1 1 auto; min-height: 0` so they share the rail's height
(50-pages). The Paper draws nothing (the rail is the pill). Mock: desktop 1920
letters 32px, all inside the rail; 1280×700 letters 18px, all inside.

Trade-off: on phone the taller toolbar leaves the rail less height: letters
are about 18px tall at 390×763 (were 20px). The 47px-wide hit areas are unchanged.

Checks: build; baseline-check 0 failures; verify-minify identical;
perf-count 0 failures, 0 will-change.

### Re-verify live (load `@c04ce6d` or later)
1. Library toolbar at TV 960, phone 390, tablet 820: nothing overlaps; phone
   shows title + view on line 1, the chip / Play / sort pill on line 2, and
   the first poster row starts below it. 1920 still centred.
2. Phone A–Z: rail starts below the second toolbar line, all 27 letters
   visible and tappable.
3. TV A–Z: letters ≥ 40px; D-pad to "#" scrolls the rail; ring not clipped.
4. Desktop 1920×1080: all 27 letters inside the rail ("#" not cut).

## Fix batch 6

User report "menu items straight to the edge with no padding"; the live
audit traced it to plugin sections in the main drawer. Code commit below
(see `git log`). Version not bumped, nothing tagged.

### 1. Drawer rows outside .drawerContent
Jellyfin Enhanced injects `.jellyfinEnhancedSection` (`h3.sidebarHeader` +
`a.lnkMediaFolder.navMenuOption` "Enhanced Panel", "Bookmarks") straight into
the drawer paper. Our inset rule was `.drawerContent .navMenuOption`, and
Enhanced's own padding (`.9em 0 .9em 2.4em`) won, so those rows were
full-bleed, square on hover / selected, and clipped at the right edge.
- 20-surfaces: `html body .mainDrawer .navMenuOption, html body
  .MuiDrawer-paper .navMenuOption`: flex, border-box, `width: auto`,
  `margin: 2px 8px`, 14px side padding, `--gw-radius-s`, `overflow: hidden`.
  The label (`.navMenuOptionText`, a plugin's `.sectionName`, or any non-icon
  span) is `min-width: 0` with ellipsis and nowrap. Heights come from the
  existing rules (40px; 44px touch, 52px TV via `--gw-tap`). Vertical padding
  is left to Jellyfin (Enhanced copies the native .9em).
- Drawer `.sidebarHeader`s (native and plugin): `margin: 16px 8px 6px;
  padding: 0 14px`, 13px / 600 / `--gw-text-3`, so the header lines up with
  the row text.
- Generic: any plugin that drops `.sidebarHeader` / `.navMenuOption` into
  the drawer gets the same. addons/enhanced.css adds `!important` versions
  scoped to `.jellyfinEnhancedSection` in case Enhanced's rules use it.
Mock (phone, Enhanced's padding and `width: 100%` reproduced): native and
Enhanced rows both 8→272px in a 280px drawer, both 46px tall, long label
ellipsized; both headers' text at x 22, 13px.

### 2. Phone drawer width
≤600px: `.mainDrawer, .MuiDrawer-paper { width: 280px; max-width: 85vw }`
(was 180px). Plain values, no min(). Desktop and TV untouched.

### 3. Phone library toolbar
≤600px: `html body header … > .MuiToolbar-root:not(:first-child) { height:
auto; min-height: 56px; max-height: none }` (higher specificity than
anything that could pin it), so the toolbar's box contains the wrapped stack.
Mock: toolbar 66→188, stack 122→182.

Unchanged and re-checked in the mocks: toolbar overlaps 0 at phone 390, TV
960 / 1920, desktop 1920 / 1280; A–Z rail (phone letters fill the rail with
47px hit areas, TV 40px letters with scrolling, desktop fits).
Checks: build; baseline-check 0 failures; verify-minify identical;
perf-count 0 failures, 13 blurring rules, 0 will-change.

### Re-verify live
1. Drawer (phone, desktop, TV): "Enhanced Panel" and "Bookmarks" are inset
   rounded pills like Home, same height and icon-to-text spacing, hover /
   selected rounded, nothing clipped; long labels end in "…"; the "Jellyfin
   Enhanced" header lines up with "Libraries".
2. Phone drawer about 280px wide (≤85vw); closed drawer fully hidden (no
   strip peeking at the left edge).
3. Phone library: the second toolbar's box contains the wrapped pill row.

## Fix batch 7

From the live review of 7dd09ff in the REAL TV and mobile layouts
(localStorage.layout set before load). In real TV mode Jellyfin renders
legacy markup: cards are `button.card`, and the A–Z rail is
`.alphaPicker.alphaPicker-fixed.alphaPicker-fixed-right.alphaPicker-vertical
> .alphaPickerRow(.vertical) > button.alphaPickerButton` with no MUI Paper.
Code commit 39764e0. Version not bumped, nothing tagged.

### 1. TV A–Z rail (legacy markup)
- The scroller was the MUI Paper, which the legacy rail doesn't have. Now the
  **rail itself** is the bounded scroller for both markups: `max-height:
  calc(100vh - header - tap - 28px - tv-y)` (plain calc, no min()),
  `overflow-y: auto`, hidden scrollbar, 10px padding and scroll-padding for
  the ring. The Paper, the MUI group and `.alphaPickerRow` are `flex: 1 0
  auto` columns: they fill the rail but never shrink below their letters,
  so the rail overflows and scrolls. Letters are 52px wide, 40–52px tall,
  `flex-shrink: 0`.
- **Why the rect top was 0 with `top: 185px`:** jellyfin-web's
  `.alphaPicker { align-self: center }`. Current Chromium applies align-self
  to absolutely / fixed positioned boxes, so a rail taller than the space
  between its `top` and `bottom` was centred over that space and ran off
  the top. Chromium 69 ignores it. Fix: `align-self: auto` on every
  `.alphaPicker-fixed-right` (50-pages). Reproduced in a mock (rail centred at
  y 1423 inside a tall container), fixed (rail at its top).
- Mock with jellyfin-web's real alphaPicker CSS and legacy markup: 960×540
  rail 185→518, 1920×1080 228→1037, letters 52×40, focusing "#" scrolls it
  fully into view. MUI-markup mocks unchanged (phone letters fill the rail
  with 47px hit areas; desktop fits; TV scrolls).
- Other TV rules vs legacy markup: card rules key off `.card:focus` /
  `.card:focus-within`, which match `button.card` (confirmed live). The
  legacy header (`.skinHeader`, `.headerButton`) gets the TV sizes and rings
  through the `.headerButton` / `.paper-icon-button-light` rules. The
  MUI-only header pill rules (dock, actions pill, library toolbar) simply don't
  apply when Jellyfin renders the legacy header. Any other legacy-only surface
  needs its live DOM to audit.

### 2. Phone header and the wrapped toolbar
Cause: `header.MuiAppBar-root` is a flex column with a fixed height, so it
squeezed toolbar row 2 back to its 56px min-height (+ padding = 68px) whatever
its wrapped content. Now all header toolbars are `flex-shrink: 0`
(20-surfaces), and on phone the header is `height: auto; min-height:
var(--gw-header)` (+ safe area). Mock (header as a flex column): header
0→188, row 2 66→188, stack 122→182.
Watch: if Jellyfin sizes its page spacer from the header's height, the first
card moves down by the extra ~122px (the 136px grid padding-top in 70-touch
would then double the offset; drop it if so).

### 3. Drawer rows
Every drawer row is `padding: 8px 14px` (native vertical padding; Enhanced's
was 12.96px), and every row icon is one 22px box (`flex: 0 0 22px`, 22px
glyph), so the label starts at the same x for native and plugin rows. Mock
with the native icon at 21.6px and Enhanced's at 19.6px: both labels at x 58,
both rows 44px.

Checks: build; baseline-check 0 failures; verify-minify identical;
perf-count 0 failures, 0 will-change.

### Re-verify live (real layouts via localStorage.layout)
1. TV library (960×540 and 1920×1080): rail starts below the toolbar, ends
   above the bottom safe line, letters ≥40px; D-pad down to "#" scrolls the
   rail (if Jellyfin's focus manager uses preventScroll and doesn't scroll
   this scroller, report it).
2. Phone library: header encloses the wrapped row; first card clears the
   stack (check it did not jump down by a header's height).
3. Drawer: Enhanced rows' text x = native (57.6 / 58), padding 8px.
4. Phone / desktop rails as before.

## Fix batch 8

From the old-engine simulation of 7ed69f2 (every modern-engine check passed
in the real TV and mobile layouts). Code commit 1560f40. Version not bumped,
nothing tagged.

### 1. Offsets that existed only behind :has()
- Library grid `padding-top: 72px` (20-surfaces): a plain
  `html.layout-mobile .libraryPage .itemsContainer.vertical-wrap` rule now
  comes before the `:has()` one, so old tablets in layout-mobile at
  601–1099px keep the first cards below toolbar row 2. Phone (136px, 70-touch)
  and TV (80-tv) already had plain rules, which come later and win.
- A–Z gutter: plain `.libraryPage` rules first. On phone that is 30px right
  padding; on TV it is tv-x + 52 + 36px. The `:has()` and sibling forms stay
  for pages outside `.libraryPage`. A library sorted by something other than
  name (no rail) just keeps that gutter.
- Audit of the other `:has()` rules (26):
  - Details backdrop gradient: flat 80% dim fallback, documented in batch 2.
  - Login drift and centring: decorative; the login page works without it.
  - Player: header hiding, action sheets docked, opaque menus. In real TV mode
    the legacy OSD header is Jellyfin's own; elsewhere the menus fall back to
    the normal centred sheets.
  - Popover accordion padding: cosmetic.
  - Progress bar z-index: desktop-only class.
  - Phone icon-only dock: the dock scrolls instead.
  None of these is a padding or offset that content depends on.

### 2. max(<designed>, var(--gw-tap)) fallbacks
The 95-compat rules that set `var(--gw-tap)` for TV and phone (menu, sheet and
drawer rows, switches, checkbox labels, card overlay buttons, library
toolbar chip, buttons and groups, the toolbar's 64px on TV) are now
**unconditional**, no longer under `@supports not (inset: 0)`. They give the same
values as `max()` on modern engines (tap ≥ designed size there), and they do
not depend on a feature query, so any engine that drops `max()` gets 44px on
phone and 52px on TV. Added: paging buttons and now-playing bar icon buttons.
Mock with every `max()` declaration stripped: phone drawer rows 44px.

### 3. Legacy TV header at small TVs
Real TV mode renders the legacy header: `.skinHeader` > `.headerTop` +
`.headerTabs`. jellyfin-web lifts the tabs into the top row only from 100em
(1600px), which is why 1080p measured 84px and 960×540 measured 160px. At ≤1100px
on TV the theme now sets:
- `.headerTop` padding 2px
- `.pageTitle` margin-top / margin-bottom 0
- `.headerTabs` margin and padding 0
- tab slider padding 2px
- header button margins 0

Buttons and tabs stay 52px. The TV header is in normal flow (jellyfin-web
sets `.layout-tv .skinHeader { position: relative }`), so the page simply
starts higher. Mock with jellyfin-web's header CSS at 960×540: 142 → 115px
(top row 57, tabs 58). 1080p is untouched.

### 4. Enhanced drawer header
Padding 0 16px (native "Libraries" text measured at x 24, Enhanced at 22).

Re-checked in the mocks: toolbar 0 overlap (phone, TV 960 / 1920, desktop);
TV rail bounded (185→518 at 540p, 228→1037 at 1080p), "#" focus in view;
phone header 0→188 encloses row 2; drawer labels at x 58 for native and
Enhanced; A–Z phone 47px hit areas.
Checks: build; baseline-check 0 failures; verify-minify identical;
perf-count 0 failures, 0 will-change.

### Re-verify (old-engine simulation + real layouts)
1. Old engine, layout-mobile 601–1099px: first library card below toolbar
   row 2.
2. Old engine, touch: drawer and menu rows 44px (52px TV).
3. Real TV 960×540: header ≤ ~120px, tabs and buttons 52px, nothing
   overlaps; 1080p unchanged.
4. Drawer: "Jellyfin Enhanced" header text x = "Libraries" (24).

## TV rebuild: Jellyfin's TV layout as the base

Daniel: the custom TV layout still did not work well on the Samsung Frame after
eight fix batches, while stock Jellyfin's TV layout does. Decision (his): use
stock Jellyfin as the TV base and add only light Glasswork styling.

Why the batches kept missing: 80-tv.css was not the only thing reshaping TV.
About 290 shared rules (header dock and pills, library toolbar, details
layout, gap-to-margin compat, touch sizes) also matched layout-tv, and 80-tv
then fought them, on an engine (Chromium 69) we could only simulate.

### What changed
- `scripts/tv-fence.mjs`, run by `build.mjs` on the core and every add-on:
  each rule that does not target layout-tv is split into its paint
  declarations (unchanged) and its layout declarations, which move to a copy
  fenced with `:where(html:not(.layout-tv))`, which adds no specificity.
  (First version used a bare `:not()` fence, +(0,2,0): the live check found it
  revived theme rules Jellyfin used to beat, e.g. details track selects grew
  50px. `:where()` keeps every cascade exact; Chromium < 88 drops the fenced
  rules, which on TV is the intent.) Border shorthands split into width + style (layout)
  and colour (paint). `verify-minify.cjs` fences add-on sources the same way;
  `perf-count.cjs` no longer treats the fence as a TV rule.
- `src/80-tv.css`: 354 → 85 lines, paint only: ring tokens, focus ring
  (box-shadow) and fill on buttons, tabs, inputs, A–Z letters; inset ring on
  rows; card focus border recoloured from Jellyfin blue to ink (Jellyfin's own
  scale and border width kept).
- Removed TV layout from `95-compat.css` (details margins, 52px tap sizes, toolbar
  64px), `70-touch.css` (dock spacers), `addons/mediabar.css` (TV padding, type
  sizes, 52px controls, dots, scrim pseudo-element). Media Bar on TV keeps: no
  box behind the text, a text shadow, the focus ring, and 15px button spacing
  as margins (the plugin's flex gap does nothing on Chromium 69).
- DESIGN.md: "TV focus" replaced by "TV: Jellyfin's layout, Glasswork's paint".

### Checked (mock, every selector in the stylesheet built as DOM, headless Chromium)
- Desktop 1920 and phone 390 / tablet 900, dark and light, old build vs new:
  identical computed layout and paint, except border colour on 79 boxes whose
  border width is 0 (invisible).
- layout-tv 1920 and 960, no theme vs new: no layout property differs except
  the Media Bar button spacing above and widths / heights that follow from
  the theme's font (Inter / system font instead of Jellyfin's).
- build, verify-minify identical, baseline-check 0 failures, perf-count 0 failures.
- Live, Daniel's server (12.4), old build (7ed69f2) vs new swapped in place,
  every visible element's box and colours compared:
  - desktop home, library, details: 0 differences (apart from the Media Bar's
    animated backdrop);
  - phone (layout-mobile, 500px) home, library, details: 0 differences.
- Live, real TV layout (localStorage.layout = tv, 967px), no theme vs new:
  same structure; boxes differ only by font metrics (narrower section titles,
  one title no longer wrapping). Found and fixed by eye: header transparent
  and the tab row a full-width pill (now opaque page-colour header, plain
  tabs), and no visible card focus on 12.4 (the .card takes focus and only
  Jellyfin's 7% scale showed; the poster now carries the ring). Checked:
  home, card focus, details, action sheet, movies library.

### Re-verify (live, real TV layout via localStorage.layout, and on the Frame)
1. TV home, library, details, player, menus, settings look like stock
   Jellyfin TV in layout, monochrome in colour; no blue anywhere.
2. Focus ring visible on every focusable (buttons, tabs, rows, A–Z, cards),
   no lag per D-pad step.
3. Desktop and phone unchanged from 7ed69f2 (the fence raises layout rule
   specificity; check no Jellyfin rule that used to win now loses).
