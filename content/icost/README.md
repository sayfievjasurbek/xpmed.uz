# XPMED ICOST artwork

Downloaded from the congress site, https://www.xpmed-icost.com, which is the
source for the /icost/ page's text as well. After changing anything here:

    .venv-catalog/bin/python scripts/prepare-icost-assets.py

That writes `public/images/icost/`, which `build.mjs` copies into the site.

| File | Where it appears |
| ---- | ---------------- |
| `hero.jpg` | Tashkent skyline behind the hero, under the navy overlay |
| `track-neurosurgery.jpg` | first symposium card |
| `track-arthroplasty.jpg` | second symposium card |
| `track-sports.jpg` | third symposium card |
| `edition.jpg` | the venue, beside the ICOST 2026 timeline item |
| `partners/*.png` | the partner marquee, in the order set in `src/icost-page.mjs` |

A logo on white has that white keyed out; one on anything else is keyed by
colour instead. The keying is shared with the Academy script and lives in
`scripts/image_keying.py`.
