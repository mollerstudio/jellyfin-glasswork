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
