# Innovations and image-quality report

Product data and catalog numbers are unchanged: **810 product JSON records**,
verified byte-for-byte against the snapshot taken before this batch.

## Innovations

| Product | Status and destination | Source |
|---|---|---|
| 3D-printed acetabular cup | Draft — suitable standalone official photo unavailable | [Official source](https://www.double-medical.com/nwdt/188.html) |
| 3D-printed PEEK interbody cage | Published; contact form (no exact catalog match verified) | [Official source](https://www.double-medical.com/nwdt/137.html) |
| Composite PEEK/BCP suture anchor | Published; contact form (no exact catalog match verified) | [Official source](https://www.double-medical.com/nwdt/137.html) |
| Double Medical orthopedic robot | Published; contact form (no exact catalog match verified) | [Official source](https://www.double-medical.com/nwdt/146.html) |

The published cards use original Double Medical photographs, with cleaned
backgrounds and short RU/EN descriptions. Downloaded originals are preserved in
`content/innovations/images/_originals/`. The cage photograph has a documented
Real-ESRGAN 2× enhancement from the manufacturer's 1080px photograph; it is not
a generated product design. Original image URLs are in each JSON.

The Apollo 3D-printed trabecular HA system is verified in Double Medical's
launch announcement, but the available picture is a conference-screen image.
It remains a local-preview draft. The older Apollo catalog product has not been
verified as this new 3D-printed version, so it was not substituted or linked.
No exact catalog match was verified for the robot, PEEK cage or composite
PEEK/BCP anchor; their buttons open the XPmed contact form in RU/EN.

## Image work

| Action | Unique existing content assets |
|---|---:|
| Replaced from original vector PDF, no generative processing | 421 |
| New 4× Real-ESRGAN from a matching preserved native original | 3207 |
| New 2× Real-ESRGAN from a reviewed preserved composite/photo | 249 |
| Other new 2–4× Real-ESRGAN enhancements | 64 |
| Existing 2× outputs refreshed but no further accepted enhancement | 1086 |
| Source illustrations retained unchanged for better artwork | 82 |
| Reviewed photos restored after a silhouette/crop mismatch | 99 |
| Adequate-size sparse/soft artwork retained after review | 3 |
| Category derivatives regenerated from updated sources | 55 |

An additional **1 published Innovations image** received the
documented enhancement above. Total newly enhanced images: **3521**.

Images use the requested `realesrgan-x4plus` model, a light unsharp mask
(radius 0.65, 45%, threshold 3), conservative cutout with source-alpha
preservation, and WebP quality 90. Model/source comparison gates reject altered
geometry and damaged outputs. Native-source candidates that could not be
matched as whole images use the preserved reviewed composite as a fallback.
Previously enhanced 2× composites are reduced to native-equivalent resolution
before 4× inference, yielding a fresh 2× increase over the prior displayed image;
rejected outputs never replace the displayed image. Full per-image provenance
and SHA-256 values are in `processing.json`. The final alpha review restored
white highlights/thin parts from real pre-change pixels where needed;
`alpha-preservation.json` records those repairs. Silhouette mismatches retain
the reviewed original, with no fabricated replacement parts.

Category thumbnails now retain up to 1600px when their source supports it.
Decoded dimensions are applied to in-memory render copies and CSS limits,
including mobile and existing card-height limits. Small images are never
stretched past their delivered pixel dimensions. RU/EN browser checks cover
contact actions, mobile overflow and visible image-size caps.

## Before / after audit

The scope is every raster `img`, video poster and CSS raster reference used on
generated RU/EN home, category and product pages. Certificate documents, Academy
and ICOST content were not changed. The audit includes small logos and sparse
technical artwork so the inventory is complete.

| Screen | Before | After |
|---|---:|---:|
| Unique image URLs | 5992 | 5995 |
| Flagged raster assets, including logos | 5286 | 3016 |
| Flagged content images, excluding logos | 5266 | 2996 |

Remaining content images: **2939 below 1200px** on the long side;
**237 with Laplacian variance below 80** (these groups overlap).
These are screening flags, not a claim that every image is optically blurry.
Smooth metal, white negative logos, shallow depth of field and line art can
score low. Some tiny original crops remain below 1200px even after 4× enhancement;
more invented pixels would not recover source detail. They remain capped to
real delivered dimensions and are listed for higher-resolution designer files.

- `before.csv`: every initial flag, with page and product.
- `after.csv`: every remaining flag, with page, product and processing result.
- `designer-source-list.csv`: all remaining content-image flags.
- `unresolved-source-illustrations.csv`: the native-source technique illustrations.
- `official-source-checks.json`: official legacy-image checks and unavailable sources.
- `examples/five-before-after.jpg`: five before/after examples; full images and sizes
  are in the same folder and `examples/examples.json`.
- `preview/`: RU/EN desktop/mobile screenshots.

The official CONMED pages also expose family images. They were not substituted
where the exact preserved legacy configuration could not be confirmed. Synimed's
official domain redirects to Biocomposites; direct requests for its product
pages returned HTTP 403. Preserved source photographs were used in those cases.

## Validation

- JavaScript: **204 passed, 0 failed, 0 skipped**.
- Python: **31 passed**, including OCR tests.
- Product data: **810 records, byte-for-byte unchanged**.
- RU/EN production: 3 published cards; contact buttons open the form.
- Local preview: 4 cards, with the cup explicitly marked as draft.
- Desktop/mobile: no browser errors, no horizontal overflow, no oversized loaded images.
- See `validation.json` and `browser-checks.json`.
