# Glasswork

A monochrome glassmorphism theme for **Jellyfin 12+** (the new *Auto* / Modern interface), built to stay smooth on desktop, phone and TV from a single line of CSS.

- **Monochrome.** Black-and-white glass. The only colour is status: green for success, yellow for warning, red for error.
- **Dark by default, light derived.** Light is the dark palette with ink and base swapped. It follows Jellyfin's own *Theme* setting.
- **Floating glass navigation.** The header is a transparent scrim plus a centred glass dock for the tabs and glass discs for actions. There is no header bar.
- **Built for performance.** A hard budget on blurred layers, tiered by device (see below).
- **Optional plugin skins** for Media Bar and Jellyfin Enhanced.
- **Optional real refraction** (Liquid Glass add-on) for desktop Chromium.

> Working name. Rename freely (search/replace `glasswork` and the `--gw-*` prefix).

## Install

Jellyfin → **Dashboard → Branding → Custom CSS code**, paste:

```css
@import url("https://cdn.jsdelivr.net/gh/mollerstudio/jellyfin-glasswork@v0.1.8/dist/glasswork.min.css");
```

Pin a release tag (`@v0.1.8`) for predictable updates. jsDelivr caches `@main` for a while.

Per-user instead of server-wide: **Settings → Display → Custom CSS code**, and tick *Disable server-provided custom CSS code* if the server already has a theme.

### Plugin add-ons (optional)

Add after the main import. Only import what you run:

```css
@import url("https://cdn.jsdelivr.net/gh/mollerstudio/jellyfin-glasswork@v0.1.8/dist/mediabar.min.css");
@import url("https://cdn.jsdelivr.net/gh/mollerstudio/jellyfin-glasswork@v0.1.8/dist/enhanced.min.css");
@import url("https://cdn.jsdelivr.net/gh/mollerstudio/jellyfin-glasswork@v0.1.8/dist/liquid-glass.min.css");
```

| File | For |
| --- | --- |
| `mediabar.min.css` | [Media Bar](https://github.com/IAmParadox27/jellyfin-plugin-media-bar), marquee layout |
| `enhanced.min.css` | [Jellyfin Enhanced](https://github.com/n00bcodr/Jellyfin-Enhanced) panels and card tags |
| `liquid-glass.min.css` | Real refraction on the dock, actions pill and menus (desktop + Chromium only; others keep the frosted glass) |

## Performance

`backdrop-filter` is what makes glass lag on weak GPUs, so it is rationed:

| Where | Blur |
| --- | --- |
| Nav dock and actions pill, drawer, dialogs and menus, login card, now-playing bar | Yes (the only blurred surfaces) |
| Library toolbar pills and tab slider | Desktop only |
| Cards, rows, buttons, badges, avatar disc, details page, video controls, plugin overlays | **Never**. Tinted fill, hairline ring and inner highlight instead |

Tiers are automatic, using the layout class Jellyfin puts on `<html>`:

| Device | Behaviour |
| --- | --- |
| Desktop | Full blur and saturation; liquid-glass lens if imported (Chromium) |
| Phone / tablet (`layout-mobile`, ≤1099px, coarse pointer) | 12px blur on the header and open panels only, no saturation boost; library pills, cards and badges are faux glass; hairlines instead of card shadows; 44px touch targets; safe-area padding; no ambient motion |
| TV (`layout-tv`) | No blur at all (`--gw-backdrop: none`), near-opaque surfaces, hairlines instead of shadows, 52px controls, 10-foot type, overscan-safe gutters; focus moves only `transform` and `box-shadow` (no layout shift, no lag per D-pad step) |
| No `backdrop-filter` support, or *reduce transparency* / *reduce motion* | Opaque fallback / no transitions |

Plugin controls that ship their own blur (Media Bar buttons) are flattened by the add-on on every tier.

To turn blur off everywhere, add `:root { --gw-backdrop: none; }` to Custom CSS.

Animation is limited to `transform`, `opacity` and short colour fades. There are no animated filters and no animated shadows.

## Customising

Everything reads `--gw-*` variables defined in `src/00-tokens.css`, which are also mapped onto Jellyfin 12's `--jf-palette-*` tokens, so MUI components follow automatically. Override in Custom CSS after the import:

```css
:root {
  --gw-blur: 16px;       /* frost strength */
  --gw-radius: 8px;      /* card corner radius */
  --gw-ok: 120, 220, 140; /* status colours: comma-separated RGB */
}
```

Colours are stored as bare channels in both comma form (for older TV browsers) and space form (for Jellyfin 12 / MUI).

## Known limits

- **Admin dashboard:** Jellyfin 12 does not load Custom CSS there, so the dashboard keeps its stock look. The only workaround is reverse-proxy subfiltering.
- **Non-web clients:** Custom CSS only applies to clients built on Jellyfin Web (browsers, webOS/Tizen, Jellyfin Desktop). Native apps are unaffected.
- **Legacy layouts:** targets *Auto* (Modern). *Desktop (Legacy)* and *Mobile (Legacy)* are not a goal.
- Liquid Glass relies on an SVG filter inside `backdrop-filter`, which only Chromium supports. Other browsers keep the standard frosted glass.

## Compatibility and testing

Developed against Jellyfin 12.x. Spot-checked in Chrome (desktop): home, details, settings, menus, dark theme. The phone, tablet and TV tiers were reworked in the `polish/mobile-tv` branch and are being verified on real devices (see `docs/WORKLOG.md`). Reports welcome.

## Development

```sh
node build.mjs                      # src/*.css -> dist/glasswork(.min).css, addons -> dist/*.min.css
node scripts/gen-liquid-glass.mjs   # regenerates addons/liquid-glass.css
node scripts/verify-minify.cjs      # optional, needs Playwright: minified == source (CSSOM)
node scripts/perf-count.cjs dist/glasswork.css addons/*.css   # optional: blur / shadow / will-change counts
```

No dependencies to build. Sources are numbered so cascade order is explicit: `00` tokens, `10` base, `20` surfaces, `30` controls, `40` cards, `50` pages, `60` player, `70` touch (phone / tablet), `80` TV, `90` performance tiers.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how theming and plugins interact.

## License

MIT

## Contributing

Read [DESIGN.md](DESIGN.md) before changing any CSS: it defines the colour rules, the blur budget, spacing and interaction rules. Agent instructions are in [CLAUDE.md](CLAUDE.md).

## Credits

Designed and directed by [Moller Studio](https://github.com/mollerstudio). Built with the help of [Claude](https://claude.ai) (Anthropic), which wrote the code under Moller Studio's direction.
