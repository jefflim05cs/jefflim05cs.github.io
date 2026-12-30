# Font licenses

This site uses two typefaces, both licensed under the **SIL Open Font License, Version 1.1 (OFL-1.1)**.
The full license texts are in this folder. They were taken from the official Google Fonts repository.

| Family | Use | Designer | Copyright | License file |
|---|---|---|---|---|
| Archivo | Headlines (expanded width) and body text | Omnibus-Type | © 2020 The Archivo Project Authors | `Archivo-OFL.txt` |
| Space Mono | Labels, numbers, code | Colophon Foundry | © 2016 The Space Mono Project Authors | `Space-Mono-OFL.txt` |

The site serves its own copies from `fonts/` and never loads them from Google Fonts.
Each `*-OFL.txt` is also kept next to the font files there, so keep both copies if you move or replace the fonts.

| File in `fonts/` | Made from | Contains |
|---|---|---|
| `archivo-variable.woff2` | `Archivo-VariableFont_wdth,wght.ttf` | Weights 100 to 900, widths 62% to 125% |
| `space-mono-regular.woff2` | `SpaceMono-Regular.ttf` | Weight 400 |
| `space-mono-bold.woff2` | `SpaceMono-Bold.ttf` | Weight 700 |

The files are cut down to Latin characters, punctuation and arrows, and compressed as WOFF2. No italics are included, because the site doesn't use them.
To rebuild one, for example to add characters, install `fonttools` and `brotli` with pip and run this on the original `.ttf`:

```
pyftsubset SpaceMono-Regular.ttf --flavor=woff2 --layout-features='*' --output-file=space-mono-regular.woff2 --unicodes="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2190-2199,U+2212,U+2215,U+FEFF,U+FFFD"
```

Neither family has a Reserved Font Name, so subsetting them for the web is fine.
