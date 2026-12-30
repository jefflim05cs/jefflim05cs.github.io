# jefflim05cs.github.io

Personal portfolio of Jeff Lim, published with GitHub Pages at https://jefflim05cs.github.io.

A static site with no build step and no dependencies. Open `index.html` in a browser to run it locally.

## Structure
- `index.html`: home page. Hero, short teaser cards for Selected work, Toolkit, Log and Contact
- `works.html`: all projects as a list, one row each with its full card text
- `work/`: one page per project with the full write-up, e.g. `work/raxif.html` (showcase layout, see below)
- `blackvolt/privacy.html`: BlackVolt's privacy policy. The game and the App Store link to https://jefflim05cs.github.io/blackvolt/privacy, so never move it. The same words are in the game's repository; change both together, with the date
- `blackvolt/support.html`: BlackVolt's support page: how to get in touch, report a bug, and common questions. The App Store will link to https://jefflim05cs.github.io/blackvolt/support, so never move it once it does
- `blackvolt/privacy-fr.html` and `blackvolt/support-fr.html`: the same two pages in French, at https://jefflim05cs.github.io/blackvolt/privacy-fr and https://jefflim05cs.github.io/blackvolt/support-fr. Change each one together with its English page, and the policy's date too. The French is Quebec's, following the rules in the game's `docs/CONTRIBUTING.md`, and names of settings are the ones the game shows in French (`data/languages/fr.po`). The header stays in English, marked `lang="en"`. Each page links to its other language in the line above its title and in its `hreflang` tags
- `css/style.css`: styles for every page. The palette, fonts and spacing are tokens at the top of the file. Section 20 holds the project showcase layout, section 21 the project bar.
- `js/sigil.js`: generative hex sigils. The same seed always produces the same sigil.
- `js/main.js`: intro sequence, scroll reveals, honeycomb, ticker, light/dark theme, project bar heights, screenshot carousel, full-size screenshot viewer. Shared by every page: each part only runs if its elements are on the page.
- `js/motion.js`: the motion layer, loaded after `main.js` on every page. Headings decode from hex, reveals arrive in sequence, numbers count up (`<span class="count" data-to="700">700</span>`), project cards tilt with a cursor glow, the hero plate (or a project page's logo or hero artwork) leans toward the cursor, the hero plate pulses when clicked, the roadmap band's paper plane glides in along its flight path, and a custom hex cursor (dot plus trailing ring) reacts to links, text and clicks, with short labels such as OPEN and ENLARGE. The cursor only appears on mouse and trackpad devices. All of it is skipped for visitors who ask for reduced motion.
- `assets/`: résumé PDF and project images (`mods/`, `raxif/`). `raxif/` holds the logo, the screenshots and the paper artwork for its page: `paper-r` (hero), `torn-pdf`, `paper-stack` and `paper-clip` (the carousel frame; the clip is cut out of the stack so it sits over the screenshot's corner) and `paper-plane`. All have transparent backgrounds, so they work in both themes.
- `fonts/`: the site's own font files (WOFF2) with their licenses. The `@font-face` rules are at the top of `css/style.css`, and every page preloads Archivo and Space Mono Regular in its `<head>`. Never load fonts from Google Fonts or another outside host
- `licenses/`: font licenses (SIL Open Font License 1.1) and how the font files were made

When you change anything in `css/` or `js/`, bump the `?v=` code on its links in every page (`index.html`, `works.html`, `work/*.html`, `blackvolt/*.html`) so browsers fetch the new file.

The boot intro only plays on pages whose `<html>` tag has `data-intro` (the home page).

The header is repeated in every page: Home (`0x00`), Work, Toolkit, Log, Contact. The `0x` numbers match the home page's section numbers, and `aria-current="page"` underlines the tab for the page you're on (Work on `works.html` and the project pages). If you change the header, change it in every page.

Project pages in `work/` also have a project bar under the header (`<nav class="subnav">`): one link per project that has its own page, numbered like its card (`<small>03</small>Raxif PDF Editor`), with `aria-current="page"` on the page you're on. It sticks under the header and scrolls sideways on narrow screens. The list is repeated in every project page, so when you add a project page, add its link to the bar in all of them.

## Adding a project page
A project page can use one of two layouts.

**Classic** (simple): a `.page-head` with the title, a ruled facts list (`.facts`) and the project's logo (`.page-logo`), or a sigil for a project without a logo, then the write-up in `.prose` sections. The comment at the top of `work/raxif.html`'s `<main>` has the sigil markup.

**Showcase** (`work/raxif.html`): bigger artwork and a bolder look, built from these blocks (styles in section 20 of `css/style.css`):
- `.proj-hero`: full-height hero. Title, a one-line intro and a "Get …" button on the left, large artwork on the right.
- `.spec`: the project facts as a ruled strip with registration marks. One `<div>` per fact (`<dt>` + `<dd>`) inside `<dl class="facts spec-sheet">`.
- `.split`: artwork on one side, a `.prose` write-up on the other.
- `.carousel`: screenshots laid on the paper stack, one at a time. Arrow buttons, the left/right keys and swipe move between them (main.js adds the arrows' behaviour and the 01 — 02 counter). One `<figure class="slide">` per screenshot: the image inside `<a class="zoom">` (same file, so clicking opens it full size) and a caption with a FIG number, title and text. FIG numbers count up from FIG. 01. Without JavaScript the slides show as a plain list.
- `.roadmap`: full-width oxblood band with the paper plane, the last thing in `<main>`. Give the footer the `flush` class (`<footer class="contact flush">`) so the band meets it.

Section headings follow the site's usual style: `<h2><small>0x01</small>Why I built it</h2>` inside `.prose`.

Steps:
1. Copy `work/raxif.html` to `work/<project>.html` and replace the text, facts, artwork and screenshots. Keep the `../` at the start of paths. Drop the showcase blocks you don't need, or use the classic layout. Use screenshots about 2000px wide (about 1.86:1 so they fit the carousel frame) so they stay sharp.
2. For the classic header, show the project's logo (`page-logo`, like `assets/raxif/logo.webp`), or a sigil with the same `data-seed` as the project's card so the sigils match.
3. Put images in `assets/<project>/`, as WebP. Artwork placed on the page background should have a transparent background, with any shadow in a dark colour, so it works in dark mode too.
4. On the project's cards in `index.html` and `works.html`, add `<a href="work/<project>.html">Learn more about the project →</a>` to the card's `links` line, and remove its "More details coming soon" note from `works.html`. On `works.html`, links to the project itself (website, store, Modrinth) are an icon-only button in the card's `card-actions` footer, bottom right. Copy an existing one and change its `href`, `aria-label` and `title`.
5. Update the page's `<title>`, description, canonical and link-preview (`og:` / `twitter:`) tags.
6. Add the new page to the project bar (`<nav class="subnav">`) in every project page, including the new one, in project-number order. Move `aria-current="page"` to the new page's own link in its copy.

## Palette
Cream `#F7F3E3` · Brown `#2B2118` · Oxblood `#6F1A07` · Tan `#AF9164` · Gray `#B3B6B7` · Manila `#ECE0C0` (plates)

The look is a classified dossier: manila plates with paper grain and a faint grid, a light grain over the whole page, a ruler-marked scrollbar with an oxblood thumb (end of `css/style.css`), a rubber stamp on work-in-progress cards, paper artwork with brass clips and registration marks on the Raxif page, and a redaction bar (`<span class="redact">`) that lifts once its line is on screen.

## Type
Archivo (expanded width for headlines) and Space Mono, both under the SIL Open Font License 1.1 and served from `fonts/`. The files hold Latin characters only (English and Western European languages) and no italics. See `licenses/README.md` to add more.
