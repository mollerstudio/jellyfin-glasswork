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
