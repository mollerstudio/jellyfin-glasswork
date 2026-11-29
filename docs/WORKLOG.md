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
