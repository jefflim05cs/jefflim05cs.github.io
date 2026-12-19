# jefflim05cs.github.io

Personal portfolio of Jeff Lim, published with GitHub Pages at https://jefflim05cs.github.io.

A static site with no build step and no dependencies. Open `index.html` in a browser to run it locally.

## Structure
- `index.html`: page content and sections
- `css/style.css`: styles. The palette, fonts and spacing are tokens at the top of the file.
- `js/sigil.js`: generative hex sigils. The same seed always produces the same sigil.
- `js/main.js`: intro sequence, scroll reveals, honeycomb, ticker, light/dark theme
- `assets/`: résumé PDF and project images (`mods/`, `raxif/`)
- `licenses/`: font licenses (SIL Open Font License 1.1)

When you change anything in `css/` or `js/`, bump the `?v=` code on its link in `index.html` so browsers fetch the new file.

## Palette
Cream `#F7F3E3` · Brown `#2B2118` · Oxblood `#6F1A07` · Tan `#AF9164` · Gray `#B3B6B7`

## Type
Archivo (expanded width for headlines) and Space Mono, both under the SIL Open Font License 1.1. See `licenses/`.
