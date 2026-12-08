# Glasswork: instructions for Claude and other agents

A monochrome glassmorphism theme for Jellyfin 12+. Plain CSS, no dependencies.

**Before editing any CSS, read `DESIGN.md`.** It defines the colour rules, the blur budget, spacing, interaction and selector rules. Do not contradict it silently.

## Hard rules

1. No accent colour. Green, yellow and red are for success, warning and error only.
2. No new `backdrop-filter` outside the allowed list in `DESIGN.md`. Cards, badges, rows and anything over video never blur.
3. No underlines and no square hover boxes on text links or titles. Text brightens instead.
4. Use `--gw-*` tokens. No hard-coded colours except in the player OSD (`60-player.css`) and add-on rules drawn over artwork (Media Bar controls and text).
5. Do not touch the `--jf-palette-*` remap in `00-tokens.css` without testing the whole UI.
6. Never write `body:has(#legacyPage)` without `:not(.hide)`.
7. Do not edit `addons/liquid-glass.css` by hand: edit `scripts/gen-liquid-glass.mjs` and run it.
8. Do not edit `dist/`. It is generated.
9. No `:is()`, `:where()` or bare `:has()` in anything TV or phone depends on: old TV Chromium drops the whole rule. Write plain selector lists; give `:has()` rules a fallback. The TV baseline is Chromium 68/69 (Tizen 5.5, webOS 5): see DESIGN "Browser baseline" and run `node scripts/baseline-check.cjs`. (The build's TV fence uses `:where()` on purpose: see DESIGN "TV: Jellyfin's layout, Glasswork's paint".)
10. On TV the theme only paints. Never write a layout declaration in a `.layout-tv` rule; `scripts/tv-fence.mjs` keeps shared layout off TV.

## Build and release

```
node scripts/gen-liquid-glass.mjs   # only if the lens changed
node build.mjs                      # writes dist/*.css
node scripts/verify-minify.cjs      # optional (Playwright): minified == source
node scripts/perf-count.cjs dist/glasswork.css addons/*.css   # optional: fails on banned rules
node scripts/baseline-check.cjs      # no deps: fails on old-engine breakage (DESIGN "Browser baseline")
```

1. Bump `package.json`, add a `CHANGELOG.md` entry.
2. Commit `src/`, `addons/`, `dist/`, docs.
3. Tag `vX.Y.Z` and publish a release.
4. The server Custom CSS (Dashboard → Branding) imports from jsDelivr pinned to the tag: `https://cdn.jsdelivr.net/gh/mollerstudio/jellyfin-glasswork@vX.Y.Z/dist/<glasswork|mediabar|enhanced|liquid-glass>.min.css`. Update the version there. Never use `@main` (cached for hours).

## Testing

Test in a real Jellyfin 12 page, not in isolation: inject the built CSS as a `<style>` tag in the live page, then open every surface you touched (menus, dialogs, settings, player, login). Check dark and light (`html[data-theme]`), phone, tablet and `layout-tv`. The login page loads only the server-wide Custom CSS, so test it through the server field.

## Repo map

`src/` core layers (see `DESIGN.md`), `addons/` plugin and optional layers, `dist/` generated, `docs/ARCHITECTURE.md` how Jellyfin 12 is themed, `scripts/` generators.
