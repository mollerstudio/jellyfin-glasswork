# Architecture

## How Jellyfin 12 is themed

Jellyfin 12 has two styling systems running side by side:

1. **MUI components** (header, some dialogs and settings) read `--jf-palette-*` and `--jf-shape-*` custom properties.
2. **Legacy components** (cards, drawer, inputs, indicators, sliders) use class selectors from `themes/<name>/theme.css`. Most of them fall back to `var(--jf-palette-primary-main, #00a4dc)`, but about a dozen hard-code the blue accent.

Glasswork therefore does two things:

- Remaps the `--jf-palette-*` tokens (in `src/00-tokens.css`, under `html:root[data-theme]` so it out-ranks Jellyfin's own `:root` and `[data-theme]` blocks). This recolours every MUI component and every legacy rule that uses the fallback pattern.
- Overrides the hard-coded rules explicitly (`src/30-controls.css`: spinners, sliders, progress bars, list icons).

Custom CSS is rendered in `<body>`, after Jellyfin's head styles, so equal-specificity rules win by order.

## The header

The Modern header is `header.MuiAppBar-root > .MuiToolbar-root > [ .MuiStack-root | .MuiBox-root | .MuiBox-root ]`. MUI's `css-xxxxx` classes change between builds, so the theme only uses structural selectors (`.MuiToolbar-root > .MuiStack-root`).

## Do plugins inherit the theme?

Partly.

| Kind | Example | Inherits? |
| --- | --- | --- |
| Uses Jellyfin's own markup and tokens | plugin config pages, standard cards | Yes, automatically |
| Injects a native `<dialog class="dialog">` | Jellyfin Enhanced panels | Yes (gets the glass surface) |
| Injects its own DOM and CSS | Media Bar, card tag overlays | **No**. Needs an add-on |

Add-ons live in `addons/` and are built to `dist/*.min.css`. Rules for writing one:

- Scope everything (`#slides-container …`) so nothing leaks.
- Prefer re-using `--gw-*` variables so light/dark and the TV tier carry over.
- **No `backdrop-filter` on anything repeated or over video.** Enhanced puts a tag on every card; the add-on explicitly keeps those flat.

## Performance model

Blur budget (full table in `DESIGN.md`): nav dock and actions pill, drawer, dialogs/menus/action sheets, login card, now-playing bar, and on desktop only the library toolbar pills. The details page is not blurred (its ribbon is transparent). Everything else is a flat translucent fill with a hairline ring and an inner highlight. `src/90-adaptive.css` lowers or removes the blur by device tier using the `layout-mobile` / `layout-tv` class that Jellyfin 12 sets on `<html>`.

`--gw-backdrop` is the single switch: every blurred surface reads it (or `--gw-backdrop-minor`, derived from it), so the TV tier, the `prefers-reduced-transparency` query, lite mode and the liquid-glass lens all follow one variable. No rule writes a literal `blur()`.

Plugins can still ship their own `backdrop-filter` (Media Bar's buttons, for example). The add-ons strip those on phone and TV.
