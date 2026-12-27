#!/usr/bin/env python3
"""Summarize measured image changes and the remaining source requests."""
import collections,csv,hashlib,json,pathlib
R=pathlib.Path(__file__).resolve().parents[1];P=R/'reports/image-quality';before=json.loads((P/'before.json').read_text());after=json.loads((P/'after.json').read_text());work=json.loads((P/'processing.json').read_text());counts=collections.Counter(v['status']for v in work.values());editorial=json.loads((P/'editorial-images.json').read_text());old={a['image']:a for a in before['images']};new={a['image']:a for a in after['images']};associations=collections.defaultdict(list)
def walk(value,product):
 if isinstance(value,str)and value.startswith('/')and value.lower().endswith(('.png','.webp','.jpg','.jpeg')):
  for key in [value,'/assets/catalog/category-'+hashlib.sha1(value.encode()).hexdigest()[:12]+'.webp']:
   if product not in associations[key]:associations[key].append(product)
 elif isinstance(value,list):
  for entry in value:walk(entry,product)
 elif isinstance(value,dict):
  for entry in value.values():walk(entry,product)
for path in(R/'content/products').rglob('*.json'):
 s=json.loads(path.read_text());walk(s,{'slug':s['slug'],'brand':s['brand'],'name':s['name']})
for a in before['images']:a['associatedProducts']=associations[a['image']]
(P/'before.json').write_text(json.dumps(before,ensure_ascii=False,indent=2)+'\n')
def rows(records,filename,detail=False):
 with(P/filename).open('w',newline='')as f:
  w=csv.writer(f);w.writerow(['image','width','height','laplacian_variance','kind','screening_reasons','processing','review_reason','page','brand','product'])
  for a in records:
   d=work.get(a['image'],{});ass=associations[a['image']]
   for u in a['uses']:
    owner=u.get('product')or{};w.writerow([a['image'],a.get('width'),a.get('height'),a.get('laplacianVariance'),a['kind'],';'.join(a['reasons']),d.get('status','new editorial or unchanged'),d.get('reason')or str(d.get('native4xReview')or''),u['page'],owner.get('brand')or' | '.join(sorted({v['brand']for v in ass})),owner.get('name',{}).get('en')or' | '.join(v['name']['en']for v in ass)])
rows([a for a in before['images']if a['flagged']],'before.csv');rows([a for a in after['images']if a['flagged']],'after.csv')
remaining=[a for a in after['images']if a['flagged']and a['kind']=='photograph/product'];rows(remaining,'designer-source-list.csv');rows([new[k]for k,d in work.items()if d['status']=='unresolved'and k in new],'unresolved-source-illustrations.csv')
initial=len([a for a in before['images']if a['flagged']]);final=len([a for a in after['images']if a['flagged']]);small=sum(a['longSide']<1200 for a in remaining);low=sum(a['laplacianVariance']<80 for a in remaining);fresh=counts['native-realesrgan-4x']+counts['realesrgan-2x-from-reviewed-composite']+counts['new-realesrgan-upscale']+len(editorial)
summary={'initial':before['summary'],'final':after['summary'],'processing':dict(counts),'newEnhancementsIncludingEditorial':fresh,'remainingContentFlags':len(remaining),'remainingUnder1200':small,'remainingLowVariance':low,'nativePassSourceRejections':sum(v.get('native4xReview',{}).get('status')=='rejected-source-match'for v in work.values()),'nativePassOutputRejections':sum(v.get('native4xReview',{}).get('status')=='rejected-output'for v in work.values())};(P/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
innov=[]
for p in sorted((R/'content/innovations').glob('*.json')):
 d=json.loads(p.read_text());innov.append(f"| {d['name']['en']} | {'Draft — suitable standalone official photo unavailable'if d.get('draft')else'Published; contact form (no exact catalog match verified)'} | [Official source]({d['sourceUrl']}) |")
text=f'''# Innovations and image-quality report

Product data and catalog numbers are unchanged: **810 product JSON records**,
verified byte-for-byte against the snapshot taken before this batch.

## Innovations

| Product | Status and destination | Source |
|---|---|---|
{chr(10).join(innov)}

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
| Replaced from original vector PDF, no generative processing | {counts['replaced-from-pdf']} |
| New 4× Real-ESRGAN from a matching preserved native original | {counts['native-realesrgan-4x']} |
| New 2× Real-ESRGAN from a reviewed preserved composite/photo | {counts['realesrgan-2x-from-reviewed-composite']} |
| Other new 2–4× Real-ESRGAN enhancements | {counts['new-realesrgan-upscale']} |
| Existing 2× outputs refreshed but no further accepted enhancement | {counts['cached-realesrgan-refreshed']} |
| Source illustrations retained unchanged for better artwork | {counts['unresolved']} |
| Reviewed photos restored after a silhouette/crop mismatch | {counts['unresolved-cutout-geometry']} |
| Adequate-size sparse/soft artwork retained after review | {counts['reviewed-native']} |
| Category derivatives regenerated from updated sources | {counts['generated-derivative']} |

An additional **{len(editorial)} published Innovations image** received the
documented enhancement above. Total newly enhanced images: **{fresh}**.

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
| Unique image URLs | {before['summary']['uniqueImages']} | {after['summary']['uniqueImages']} |
| Flagged raster assets, including logos | {initial} | {final} |
| Flagged content images, excluding logos | {before['summary']['flaggedByKind']['photograph/product']} | {len(remaining)} |

Remaining content images: **{small} below 1200px** on the long side;
**{low} with Laplacian variance below 80** (these groups overlap).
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
'''
(P/'REPORT.md').write_text(text);print(json.dumps(summary,indent=2))
