# XPMED (xpmed.uz)

Static site for XPMED, exclusive distributor of medical equipment, implants and
consumables in Uzbekistan and Central Asia. Russian is the default language and
English is a full translation; every page exists in both.

`docs/catalog-system.md` is the detailed reference for the catalog, the import
pipeline and the review workflow. Read it before changing anything under
`content/` or `scripts/`.

## Running it

Use Node.js 24 (also pinned for Vercel). The production build requires only npm
dependencies; Python/Pillow are not required for deployment.

```
npm ci
```

Python is only needed for catalog maintenance, image enhancement and the Python
test suite:

```
python3 -m venv .venv-catalog
.venv-catalog/bin/pip install -r scripts/requirements-catalog.txt
```

```
node build.mjs
```

```
npm test
```

```
npm run serve
```

The preview runs at `http://localhost:4173` and honors generated HTTP 301 redirects.

`npm test` builds first, because most JavaScript tests assert against the files
in `dist/`; without that they could pass against a stale build. `npm run
test:js` and `npm run test:python` run one suite without rebuilding.

The admin review UI is a separate process: `python3 scripts/review-server.py
--port 4180`, then open `http://127.0.0.1:4180/admin/review`. It binds to
loopback only and is never part of the build.

## File naming: `.mjs` is build-time, `.js` is the browser

This is the single most important convention in `src/`.

- **`.mjs`** files run in Node during `node build.mjs` and never reach the
  browser. They generate HTML: `render.mjs`, `system-page.mjs`,
  `list-catalog.mjs`, `catalog.mjs`, `homepage.mjs`, `info-pages.mjs`,
  `contact-panel.mjs`, `clinical-taxonomy.mjs`, `catalog-data.mjs`.
- **`.js`** files are copied verbatim into `dist/` and shipped to the browser:
  `client.js`, `catalog.js`, `system.js`, `home.js`, `discovery.js`,
  `pdf-viewer.js`, `catalog-engine.js`, `catalog-selection.js`.

A `.js` file may be imported by a `.mjs` file (the build and the browser then
share one implementation — `catalog-engine.js` is the main example). The
reverse is never allowed: a `.js` file that imports a `.mjs` file would ask the
browser for a file the build never copies, and 404 at runtime. The list of
files copied to `dist/` is in `build.mjs`.

Stylesheets follow the pages that need them: `styles.css` (shell, every page),
`homepage.css`, `catalog.css` (catalog listings and the PDF library),
`system.css` (product pages only), `discovery.css` (global search, every page).

## Layout

| Path | What it is |
|---|---|
| `build.mjs` | The whole generator. Validates every system, renders both languages, writes `dist/`. |
| `src/` | Page templates (`.mjs`), browser code (`.js`), stylesheets, `i18n/`. |
| `content/products/<brand>/<slug>.json` | The authoritative product data, one file per system. |
| `content/catalogs/`, `content/system.schema.json` | Catalog manifests and the record schema. |
| `content/academy/` | XPMED Academy photographs and partner logos. Drop files in, run `scripts/prepare-academy-assets.py`; see its `README.md`. |
| `content/partners.json` | The manufacturer partners: name, country, logo, areas, website, description. One record feeds the homepage section, /brands and About. |
| `content/icost/` | ICOST artwork from xpmed-icost.com, shown on `/conferences/`. Run `scripts/prepare-icost-assets.py` after changing it. |
| `catalogs-source/` | The manufacturer PDFs imports are made from. See its `AGENTS.md`. |
| `scripts/` | The reusable import pipeline, OCR, verification and the review server. |
| `scripts/one-off/` | Completed per-catalog import scripts, kept as a record. |
| `scripts/profiles/` | SHA-256 matched extraction profiles for reviewed catalogs. |
| `reports/` | Import, verification and correction reports, including `source-corrections.md`. |
| `tests/` | `*.test.mjs` (Node) and `test_*.py` (unittest), both run by `npm test`. |
| `dist/` | Build output. Regenerated from scratch every build; not in version control. |

## Rules that must not break

1. Product data and catalog numbers are never changed unless explicitly asked.
   Values must match the source PDFs exactly. An uncertain code is `null` in
   the data, renders as `—`, and cannot be selected for a quote.
2. Two manufacturer PDFs are withheld on purpose (the Cynthia brochure and the
   Revision knee surgical guide). Their imported content stays published; only
   the files are hidden. See `src/public-product-content.mjs`.
3. Contacts: Uzbekistan, 100022, Tashkent, Yakkasaray district, Dilbulok mahalla,
   Kushbegi massif, Solar street 12; info@xpmedgroup.com; +998 99 794 66 60.
4. Everything in Russian and English, desktop and mobile. Animations are
   subtle, run once on enter, and respect `prefers-reduced-motion`. No AI or
   stock imagery for real products.
5. Run the full build and test suite after every change.

## No backend

The site is static and has no form endpoint. Nothing may appear to send a
message. Every "request" action opens the shared contact panel
(`src/contact-panel.mjs`) with real phone numbers and an email address. The
retired quote form is kept, unrendered, in `src/system-page.mjs` as
`retiredRequestForm`, with its inert submit handler at the end of
`src/system.js`, so a real endpoint can be added later.

## Homepage innovations and events

Add one UTF-8 JSON file per item. The filename is its identifier (for example `robot-assisted-surgery.json`). Content edits are picked up when you reload the local preview; run `npm run build` again to update production.

Innovations live in `content/innovations/`:

```json
{
  "name": {"ru": "Название технологии", "en": "Technology name"},
  "text": {"ru": "Короткое описание.", "en": "Short description."},
  "image": "/editorial/innovations/my-image.jpg",
  "link": "/contacts/",
  "order": 1,
  "featured": true,
  "draft": true
}
```

Put that image in `content/innovations/images/my-image.jpg`. SVG, PNG, JPG and WebP are supported; existing `/images/…` or `/assets/…` images also work. The homepage selects one featured item and up to three other items in `order`. Links can point to an existing product, `/contacts/`, or an HTTPS URL. Local RU paths automatically switch to `/en/…` on English pages.

Events live in `content/events/`:

```json
{
  "title": {"ru": "Название события", "en": "Event title"},
  "type": "course",
  "startDate": "2027-06-10",
  "endDate": "2027-06-11",
  "city": {"ru": "Ташкент", "en": "Tashkent"},
  "venue": {"ru": "Место проведения", "en": "Venue"},
  "link": "/academy/",
  "draft": true
}
```

Use `conference`, `course` or `workshop` for the event type, and `YYYY-MM-DD` dates. For a one-day event, use the same start/end date. Links can point to `/academy/`, `/conferences/#icost`, or an external HTTPS URL. The homepage shows the next four events, including events still in progress. `/events/` and `/en/events/` show the full list and past-event archive. Dates are inclusive in the Asia/Tashkent timezone; open pages refresh date visibility automatically every minute and on return to the tab.

Keep `draft: true` while preparing content. `npm run serve` renders clearly marked drafts locally, with noindex headers; production `npm run build` always excludes drafts and their innovation-only image files. No preview flag or unpublished content is shipped for visitors to enable. Change to `draft: false` only when the item and its link are ready to publish. Sections disappear when there is no eligible published content. The supplied ICOST example has illustrative dates and venue, not a real event announcement.

### Official Innovations and image quality

Published Innovations records also store `brand`, `sourceUrl`, `sourceImageUrl`,
`imageWidth` and `imageHeight`. Use a verified exact catalog URL when available;
otherwise set `contact: true` and `link: "/contacts/"` to open the contact form.
Keep an item as `draft: true` until both the product and its official image are
verified. Downloaded manufacturer files are retained unchanged in
`content/innovations/images/_originals/`. A regular Apollo cup must not be used
as evidence for the newer 3D-printed Apollo system.

The image audit and this batch's provenance are in `reports/image-quality/`:
`before.csv` lists every initial screening flag with its RU/EN page and product;
`processing.csv` records the action; `designer-source-list.csv` lists unresolved
source illustrations. The 1200 px and Laplacian screens are flags for review,
not proof that a small image is blurry at its displayed size.

`python scripts/audit-site-images.py --output reports/image-quality/current.json`
measures a completed build. `scripts/refresh-site-images.py` is the resumable
pipeline for the saved `before.json` audit; it reuses documented Real-ESRGAN
x4plus outputs, checks preserved sources, re-renders reviewed HALL vector crops,
and supports `--inference --binary PATH --models PATH` for new x4plus work.
It preserves pre-change files under each asset's `_originals/quality-audit-before/`,
uses a light unsharp mask and conservative paper cutout, and writes WebP q90.
Do not overwrite that batch's baseline or processing log for a new audit.

Builds regenerate `src/media-dimensions.json` from image headers using the
Node-only `scripts/write-image-dimensions.mjs`; dimensions and display caps are applied to
in-memory rendering copies. Product JSON and catalog numbers are never rewritten.

The full native-original pass is `scripts/upscale-audited-native-images.py`
(using `reports/image-quality/native-source-map.json`). Its `--composites` mode
handles reviewed whole-image composites that do not match separate PDF objects.
It reduces previously enhanced 2× composites to native-equivalent resolution
before 4× inference, then applies the same source-comparison gate and WebP export.
Run these passes sequentially; they update the same processing manifest.
`scripts/report-image-quality.py` regenerates the measured report after the final
build and audit. Model hashes and the official upstream URL are recorded in
`reports/image-quality/model-provenance.json`.
