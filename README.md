# TireValveCap.com, HTML preview

Open `preview/index.html` in a browser. No server or internet is needed. To send it to someone, zip the `preview` folder.

## Change something
1. Edit a file in `src/`:
   - `src/content.js`: texts, categories, bundles, FAQs
   - `src/css/site.css`: design
   - `src/js/app.js`: cart, search, filters, dial
   - `build.js`: page layouts
2. Run `node build.js`. It writes all pages again. Do not edit files in `preview/` by hand.

`tools/catalogue.py src/data/live` makes the product data again from the saved live export. `tools/images.py` and `tools/lift.swift` made the photos from the originals.

## Check
`tests/links.py` checks all links and files. `tests/pages.py` opens every page at 1 size. `tests/run.sh` uses the shop like a customer at 3 sizes.

## Notes
`docs/` (research, design rules, open questions, WordPress plan) and `src/data/live/` stay on the main computer and are not in the public repo. The font Archivo is free to use (OFL, see `src/fonts/LICENSE`).
