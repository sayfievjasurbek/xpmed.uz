# Official images for request-only homepage areas

All three images are real manufacturer product artwork. No stock or AI-generated imagery was used. The existing card image dimensions/layout and dark background are retained. The cards still say “Продукция по запросу” / “Products on request” and keep “Связаться” / “Contact us”. No catalog products were created or changed.

| Card | Manufacturer / product | Official source URL | Saved image | Native dimensions |
| --- | --- | --- | --- | --- |
| 07 Урология / Urology | BONSS PKRP / PKRU resectoscope | [BONSS official urology/gynecology brochure, PDF page 5](https://en.bonss.com.cn/wp-content/uploads/2023/07/UrologyGynae_RF-Plasma_BONSS_2021.08.06.pdf#page=5) | `/images/home/areas/bonss-urology-resectoscope.webp` | 1018×511 |
| 08 Гинекология / Gynecology | BONSS MROHS hysteroscope with working sheath | [BONSS official brochure, PDF page 2](https://en.bonss.com.cn/wp-content/uploads/2023/07/UrologyGynae_RF-Plasma_BONSS_2021.08.06.pdf#page=2) | `/images/home/areas/bonss-mrohs-hysteroscope.webp` | 2415×679 |
| 10 Интервенционное лечение хронической боли / Interventional pain management | BNS RFE2-B, 2-channel RF lesion generator | [Official BNS product page](https://www.bnsmed.com/2-ch-rf-lesion-generator-for-pain/2-ch-rf-lesion-generator-for-pain-management.html) · [original product JPEG](https://www.bnsmed.com/data/watermark/20200924/5f6c39c261136.jpg) | `/images/home/areas/bns-rfe2-b.webp` | 800×600 |

## Provenance and processing

- BONSS clinical-use confirmation: [Urology](https://en.bonss.com.cn/index.php/mnwk/), [Gynecology](https://en.bonss.com.cn/index.php/fk/) and [Hysteroscope](https://en.bonss.com.cn/index.php/2023/05/17/1265/). The brochure labels the page-5 resectoscopes PKRP/PKRU and the page-2 instrument MROHS, for office hysteroscopy.
- BONSS Urology: extracted the original embedded image (xref 155) and its original transparency mask (xref 154). Gynecology: original image xref 40 and transparency mask xref 39. The manufacturer supplied the silhouettes; no new background mask, reconstruction, retouching or invented pixels were needed. The PDF itself remains unchanged.
- BNS: used the exact product image linked by its official RFE2-B page. Only the exterior white background was masked with a non-generative graph-cut algorithm and a lightly softened alpha edge. Model details, colors, labels and the manufacturer's visible watermark are preserved. No trained image-generation or upscaling model was used.
- Final files are transparent WebP at quality 90. No upscaling. Rendered inside the same `area-tile__art` container as stocked areas; actual pixel dimensions cap their size.
- Original images, native PDF extractions and the unchanged official brochure are preserved locally under `public/images/home/areas/_originals/`. That directory is excluded from production output.
- Runtime selection and provenance metadata: `content/home/area-images.json`. Matching manufacturer tabs can use the same presentation image; these assets do not imply stocked catalog items.

All three areas received a suitable official image; no icon-only fallback was necessary. The small clinical line icon remains in the card corner to match other cards.

## Verification

- Production build succeeds with 810 published systems; all 810 product JSON records match their pre-change SHA-256 hashes.
- Full suite: 207 JavaScript and 31 Python tests passed. After the final sizing adjustment, the build and seven focused homepage tests passed again.
- Browser checks passed for all three cards at RU desktop 1440px and EN mobile 390px: images decode, fit without overlapping titles, use no filters, and remain below native resolution. Request text and working contact-dialog buttons are retained.
- Original source files are excluded from the production asset directory.
