# jefflim05cs.github.io

Personal portfolio of Jeff Lim, published with GitHub Pages at https://jefflim05cs.github.io.

A static site with no build step and no dependencies. Open `index.html` in a browser to run it locally.

## Structure
- `index.html`: home page. Hero, short teaser cards for Selected work, Toolkit, Log and Contact
- `works.html`: all projects as a list, one row each with its full card text
- `work/`: one page per project with the full write-up, e.g. `work/raxif.html`
- `css/style.css`: styles for every page. The palette, fonts and spacing are tokens at the top of the file.
- `js/sigil.js`: generative hex sigils. The same seed always produces the same sigil.
- `js/main.js`: intro sequence, scroll reveals, honeycomb, ticker, light/dark theme, full-size screenshot viewer. Shared by every page: each part only runs if its elements are on the page.
- `js/motion.js`: the motion layer, loaded after `main.js` on every page. Headings decode from hex, reveals arrive in sequence, numbers count up (`<span class="count" data-to="700">700</span>`), project cards tilt with a cursor glow, the hero plate leans toward the cursor and pulses when clicked, and a custom hex cursor (dot plus trailing ring) reacts to links, text and clicks, with short labels such as OPEN and ENLARGE. The cursor only appears on mouse and trackpad devices. All of it is skipped for visitors who ask for reduced motion.
- `assets/`: résumé PDF and project images (`mods/`, `raxif/`, including the Raxif logo)
- `licenses/`: font licenses (SIL Open Font License 1.1)

When you change anything in `css/` or `js/`, bump the `?v=` code on its links in every page (`index.html`, `works.html`, `work/*.html`) so browsers fetch the new file.

The boot intro only plays on pages whose `<html>` tag has `data-intro` (the home page).

The header is repeated in every page: Home (`0x00`), Work, Toolkit, Log, Contact. The `0x` numbers match the home page's section numbers, and `aria-current="page"` underlines the tab for the page you're on (Work on `works.html` and the project pages). If you change the header, change it in every page.

## Adding a project page
1. Copy `work/raxif.html` to `work/<project>.html` and replace the text, facts and screenshots. Keep the `../` at the start of paths. Each screenshot is a `.shot`: the image across the full page width, with a title and text underneath. Wrap the image in `<a class="zoom" href="...">` (same file) so clicking it opens the screenshot full size. Use screenshots about 2000px wide so they stay sharp.
2. In the header, show the project's logo (`page-logo`, like `assets/raxif/logo.webp`). For a project without a logo, use a sigil instead: the comment at the top of `work/raxif.html` has the markup. Give it the same `data-seed` as the project's card so the sigils match.
3. Put images in `assets/<project>/`, as WebP.
4. On the project's cards in `index.html` and `works.html`, add `<a href="work/<project>.html">Learn more about the project →</a>` to the card's `links` line, and remove its "More details coming soon" note from `works.html`. On `works.html`, links to the project itself (website, store, Modrinth) are an icon-only button in the card's `card-actions` footer, bottom right. Copy an existing one and change its `href`, `aria-label` and `title`.
5. Update the page's `<title>`, description, canonical and link-preview (`og:` / `twitter:`) tags.

## Palette
Cream `#F7F3E3` · Brown `#2B2118` · Oxblood `#6F1A07` · Tan `#AF9164` · Gray `#B3B6B7` · Manila `#E3D7B8` (plates)

The look is a classified dossier: manila plates with paper grain and a faint grid, a light grain over the whole page, a ruler-marked scrollbar with an oxblood thumb (end of `css/style.css`), a rubber stamp on work-in-progress cards, and a redaction bar (`<span class="redact">`) that lifts once its line is on screen.

## Type
Archivo (expanded width for headlines) and Space Mono, both under the SIL Open Font License 1.1. See `licenses/`.
