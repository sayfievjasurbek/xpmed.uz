# Adding a certificate

Drop a JSON record and its JPG, PNG or WebP scan into this directory, then run `npm run build`. The JSON filename must match its `id`. The build copies the image to `/images/certificates/` and includes the card in the chosen category. No template changes are needed.

```json
{
  "id": "example-document",
  "category": "iso",
  "brand": "synimed",
  "number": "DOCUMENT-NUMBER",
  "title": {"ru": "Название документа", "en": "Document title"},
  "image": "example-document.jpg"
}
```

Categories, in display order: `distributor-authorizations`, `uzbekistan-registration`, `iso`, `ce`, `fda`, `nmpa`.

Optional: `order` (number), `holder` (RU/EN), `registeredAt` (`YYYY-MM-DD`), and `document` (local PDF URL `/catalogs/certificates/<id>/source.pdf`, stored under `public/`). PDFs open in the existing full-screen PDF viewer. Image-only records open in the full-screen image viewer. Existing `product` metadata remains supported; new records use `title`.

Only publish documents supplied and approved by the company. Empty categories display a request action.

## Official originals and validity

For newly sourced documents, store the unmodified original beside its JSON and set `file` to that filename. The build copies it byte-for-byte to `/certificates/`. PDF cards use a separately rendered, uncropped first-page preview; clicking opens the original PDF. Image documents use the original image, including any publisher framing, watermarks or redactions. Never run image cleanup, OCR replacement, PDF conversion, retouching or reconstruction on these originals.

Each official record includes `issuer` (RU/EN), `issuedAt`, `expiresAt` (null if not stated), `sourceUrl` (official publication or registry record), `fileUrl` (original download URL), `sha256` and `retrievedAt`. FDA `issuedAt` is its registry decision date, not the applicant's summary date; OMB paperwork-form expiration dates are not clearance expiry dates.

A publisher-redacted number is stored as `number: null` with `numberStatus: "redacted"` and is labelled visibly. No missing digits are guessed. Documents too blurred to verify identity and validity remain excluded and are listed in the research report.

Use the same `series` for revisions of the same brand/category certificate. A newer dated record hides an expired earlier revision. `supersededBy` can explicitly retire a record. Historical documents without a newer publicly retrievable version show a clear expired label and their printed expiry date; no regulatory extension is inferred. Existing Uzbekistan originals remain preserved.

Research inventory and gaps: `reports/certificates/research-report.md`.
