# Changelog

## 0.2.0
Everything under "Also in 0.2.0", plus the fixes from a full audit on Jellyfin 12.4 with Media Bar and Jellyfin Enhanced (desktop, tablet, phone, TV; dark and light).
- Fix: horizontal rows scroll again. `contain: layout` on the row slider left arrows, wheel and swipe with nothing to scroll.
- Fix: coming back to the home page from a library no longer pulls the rows up over the Media Bar.
- Fix: tablet details pages: the poster covered the title and the Play button. Poster left, title and buttons right.
- Fix: details and Media Bar buttons no longer touch; "Audio" no longer runs into the video value.
- Fix: phone library had a 120px hole above the first row. Phone and tablet details show the artwork again instead of empty black.
- Fix: menus and "more" sheets really blur what is behind them, so page text no longer reads through.
- Fix: the A–Z rail starts below the library toolbar ("#" and "A" could not be tapped).
- Fix: library progress bars, and Live TV sports / news / movie / kids cells, are monochrome.
- Fix: movie and series titles use the primary text colour; runtime and "Ends at" in episode lists lose their boxes; the search icon is centred on its field; the phone player keeps its controls on one line; library pills stay readable over posters.

### Also in 0.2.0
- **One blur switch.** Every blurred surface reads `--gw-backdrop`; lite mode (`:root { --gw-backdrop: none }`) now also turns off the liquid-glass lens. Library toolbar pills and the tab slider blur on desktop only. Badges never blur.
- **Phone and tablet.** 44px touch targets everywhere (`--gw-tap`), a header that fits at 390px (icon dock that scrolls, fewer plugin buttons below 480px), safe areas for notches and the home indicator, `dvh`/`svh` units, a stacked details page whose meta row wraps, the A–Z rail no longer covers posters, rating tags clear the watched check, no white hairline on the drawer, a shorter Media Bar slide with tappable dots.
- **TV.** Jellyfin's own TV layout, untouched: Glasswork only recolours it (monochrome, opaque glass with no blur, one white focus ring on buttons, rows and cards). The custom TV layout (header, sizes, library toolbar, A–Z rail, details page) is gone; the build keeps every layout rule off TV (`scripts/tv-fence.mjs`). The Media Bar has no box behind its text on TV.
- **Coverage.** Now-playing bar and page, queue and list rows, legacy toggles and radios, progress rings, Live TV guide (no Jellyfin blue), settings pages, Quick Connect, tables, empty states, pager, My Media tiles, full-screen dialogs, player volume popup, stats, chapter thumbnails.
- **Performance.** Cards on phone and TV draw a hairline instead of a soft shadow, and the desktop card shadow is smaller. The Media Bar's own button blur is removed. No `will-change`. The details hero mask and scroll animation, and the login drift, are desktop-only. Hidden spinners stop animating.
- Light theme fixes: glass rims, menu text halo, up-next panel, card play disc.
- Build: a safe minifier (strings, `url()` and descendant spaces are preserved; checked against Chromium's CSSOM). The dist banner shows the real version.

## 0.1.8
- Phone and TV: the Media Bar slide card no longer runs a live 20px backdrop blur over its animated backdrop (the main cause of jank on mobile GPUs); it uses a solid scrim. The meta line wraps cleanly instead of overlapping.
- Touch devices hide the desktop scroll arrows.
- TV: 3px high-contrast focus ring on whatever the remote selects, plus a lifted card shadow.

## 0.1.7
- Card hover reworked: crisp poster under a soft scrim, no blur or lens (a poster fills its own box, so a lens only ghosts its edges). The play button is a clear glass disc that scales in, the quick actions slide up, and the progress bar stays visible.
- Fixed the hover selectors: cards use Jellyfin's legacy `cardOverlayFab-primary` and `cardOverlayButton-br`, so the earlier animation rules never matched.

## 0.1.6
- Card hover: the poster stays sharp, only its edges refract (thin-rim lens), no blur. The progress bar stays visible above the overlay. Buttons ease in (play scales up, quick actions slide up).
- Menus and dropdowns use the same thin-rim lens, so the refraction is visible at the edges instead of a smeared frosted look.

## 0.1.5

- Card hover: the poster behind the buttons gets the same lens as the navigation dock (frosted blur elsewhere). Play button, quick actions and rating tags stay where they were; the rating tags are lifted above the overlay so they are never behind the effect. The play button eases in.
- Menus use the dock's full lens with a small blur, so the bending is actually visible (a heavy blur hid it). The tint carries legibility.
- The view menu ("Movies") is only as wide as its content.
- Player: the settings, audio and subtitle menus dock above the control bar instead of covering it; rows are properly padded and the right edge is no longer clipped (the sheet scroller was wider than its panel). Slider bubbles are small pills. Tooltips are small glass chips everywhere. The back disc and the actions pill at the top get the lens.

## 0.1.4

- Fix: the view button ("Movies") is the same size and weight as the count chip, and chip, Play pill and view button share one centre line (the Play pill sat 4px low).
- Fix: glass distortion is now visible on every menu, popover, action sheet and the streams panel. The lens was already applied, but a 90% opaque tint hid it; lens mode uses a lighter tint.
- New: login page has a calm drifting glow behind the cards (transform-only, off for reduced motion and on TV) and the same glass distortion on the cards.

## 0.1.3

- Fix: menu spacing. Sort and other popover menus now have 8px inner padding, 2px row gaps and the same visible gap under their trigger as the account menu.
- Fix: video player top bar sat one header-height down. It is now at the top: back disc, title, and one glass pill for streams, SyncPlay and cast, with a proper scrim. Bottom controls get round hover buttons and a thin white slider.
- Fix: section titles ("Movies >") no longer get a square hover box; the text brightens and the chevron nudges.
- Fix: Jellyfin Enhanced streams badge is monochrome (no plugin blue).
- A11y: `--gw-text-3` raised to pass 4.5:1; stronger keyboard focus rings on menu rows and section titles; no focus ring on menu panels.
- Docs: added `DESIGN.md` (design guide) and `CLAUDE.md` (agent rules).

## 0.1.2

- Library pages: removed the heavy top scrim; the header uses the same soft fade as the home page.
- Library toolbar pills (count, Movies/Shows) are glass; filter menu rows get padding, gaps, rounded hover and a clear gap below the pill.
- Cards: watched check and count badges are glass; only the hovered card gets a frosted (or refracting) overlay.
- Active-streams panel restyled to match (monochrome progress and state chip, glass panel).
- Liquid Glass add-on now covers the library pills, all popovers, the streams panel and the hovered card.

## 0.1.1

- Polish sweep: no underlines on interactive elements, left-aligned settings menu, centred Quick Connect form, pill search with chip suggestions, unified field sizes, rounded action sheets and dialogs, destructive actions in the error colour, aligned episode titles.
- Login screen: ink-pill primary button, quiet secondary pills, centred wordmark.
- Liquid Glass add-on now targets the current dock, actions pill, menus and action sheets, and is gated to Chromium with `@supports`.

## 0.1.0

- Initial release: tokens, base, surfaces, controls, cards, pages, player, adaptive tiers.
- Monochrome palette with success/warning/error status colours; dark default, derived light.
- Floating glass navigation dock and action discs.
- Add-ons: Media Bar, Jellyfin Enhanced, Liquid Glass (optional refraction).
