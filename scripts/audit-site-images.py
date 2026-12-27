#!/usr/bin/env python3
"""Audit raster images actually used on product/catalog/home pages; no changes."""
import argparse,json,re,pathlib,concurrent.futures,collections,hashlib,csv
from html.parser import HTMLParser
import cv2,numpy as np
from PIL import Image,ImageOps
ROOT=pathlib.Path(__file__).resolve().parents[1]
ap=argparse.ArgumentParser();ap.add_argument('--output',default='reports/image-quality/before.json');ap.add_argument('--threshold',type=float,default=80);args=ap.parse_args()
products={};image_products=collections.defaultdict(list)
def add_product_images(value,product):
 if isinstance(value,str)and value.startswith('/')and re.search(r'\.(?:png|webp|jpe?g)$',value,re.I):
  for key in [value,'/assets/catalog/category-'+hashlib.sha1(value.encode()).hexdigest()[:12]+'.webp']:
   if product not in image_products[key]:image_products[key].append(product)
 elif isinstance(value,list):
  for entry in value:add_product_images(entry,product)
 elif isinstance(value,dict):
  for entry in value.values():add_product_images(entry,product)
for p in (ROOT/'content/products').rglob('*.json'):
 s=json.loads(p.read_text());products['/catalog/'+s['brand']+'/'+s['slug']+'/']={'slug':s['slug'],'brand':s['brand'],'name':s['name']};add_product_images(s,products['/catalog/'+s['brand']+'/'+s['slug']+'/'])
usage=collections.defaultdict(list)
class Images(HTMLParser):
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  for field in (['src']if tag=='img'else['poster']if tag=='video'else[]):
   src=a.get(field,'').split('?')[0]
   if src.startswith('/') and re.search(r'\.(?:png|webp|jpe?g|svg)$',src,re.I):
    info={'page':self.page,'product':self.product,'alt':a.get('alt',''),'class':a.get('class','')}
    if info not in usage[src]:usage[src].append(info)
for p in sorted((ROOT/'dist').rglob('index.html')):
 page='/'+str(p.relative_to(ROOT/'dist')).removesuffix('index.html');base=page[3:]if page.startswith('/en/')else page
 if base!='/' and not base.startswith('/catalog/'):continue
 parser=Images();parser.page=page;parser.product=products.get(base);parser.feed(p.read_text())
# CSS-backed masthead marks and page decorations are also listed, but separated
# from clinical photography because variance is not a blur detector for logos.
cssrefs=set()
for p in (ROOT/'dist').glob('*.css'):
 cssrefs.update(re.findall(r'url\([\"\']?(/[^)\"\']+\.(?:png|webp|jpe?g|svg))[\"\']?\)',p.read_text()))
for src in cssrefs:usage[src].append({'page':'/ (CSS; shared catalog layout)','product':None,'alt':'','class':'css-image'})
def measure(it):
 src,uses=it;p=ROOT/'dist'/src.lstrip('/');record={'image':src,'uses':uses,'associatedProducts':image_products.get(src,[])}
 if p.suffix.lower()=='.svg':return {**record,'kind':'vector','flagged':False,'reasons':[]}
 try:
  with Image.open(p)as original:
   im=ImageOps.exif_transpose(original).convert('RGBA');w,h=im.size;a=np.asarray(im);alpha=a[:,:,3];rgb=a[:,:,:3];fg=(alpha>220)&(rgb.min(axis=2)<244)
   ys,xs=np.where(fg)
   if len(xs)>20:rgb=rgb[ys.min():ys.max()+1,xs.min():xs.max()+1];mask=fg[ys.min():ys.max()+1,xs.min():xs.max()+1].astype(np.uint8)
   else:mask=np.ones(rgb.shape[:2],np.uint8)
   scale=min(1,512/max(rgb.shape[:2]));sz=(max(1,round(rgb.shape[1]*scale)),max(1,round(rgb.shape[0]*scale)))
   rgb=cv2.resize(rgb,sz,interpolation=cv2.INTER_AREA);mask=cv2.resize(mask,sz,interpolation=cv2.INTER_NEAREST)
   gray=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY);lap=cv2.Laplacian(gray,cv2.CV_64F);interior=cv2.erode(mask,np.ones((3,3),np.uint8))>0
   variance=float(lap[interior].var())if interior.sum()>20 else float(lap.var())
   kind='source-reference'if src.startswith('/catalogs/')else'interface/logo'if re.search(r'(?:^|/|[-_])(?:logo|brand|favicon|icon)(?:[-_./]|$)|/partners/|/clients/',src,re.I)else'photograph/product'
   reasons=[]
   if max(w,h)<1200:reasons.append('long-side-under-1200')
   if variance<args.threshold:reasons.append('low-laplacian-variance')
   record.update(kind=kind,width=w,height=h,longSide=max(w,h),laplacianVariance=round(variance,3),flagged=bool(reasons),reasons=reasons,sha256=hashlib.sha256(p.read_bytes()).hexdigest())
 except Exception as e:record.update(kind='unreadable',flagged=True,reasons=['unreadable'],error=str(e))
 return record
cv2.setNumThreads(1)
with concurrent.futures.ThreadPoolExecutor(max_workers=6)as pool:records=list(pool.map(measure,sorted(usage.items())))
counts=collections.Counter(r['kind']for r in records);flagged=[r for r in records if r['flagged']]
result={'method':{'minimumLongSide':1200,'laplacianThreshold':args.threshold,'metric':'Foreground ROI, at most 512px long-side, Laplacian variance on eroded foreground; screening flag, not proof of optical blur.','scope':'All img/video poster and CSS raster references on generated RU/EN home and catalog/product pages. Certificate, Academy and conference content is excluded.'},'summary':{'uniqueImages':len(records),'flagged':len(flagged),'byKind':dict(counts),'flaggedByKind':dict(collections.Counter(r['kind']for r in flagged))},'images':records}
out=ROOT/args.output;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
with out.with_suffix('.csv').open('w',newline='')as f:
 writer=csv.writer(f);writer.writerow(['image','width','height','laplacian_variance','kind','reasons','page','brand','product'])
 for r in flagged:
  for use in r['uses']:
   p=use.get('product')or{};associated=r.get('associatedProducts',[]);writer.writerow([r['image'],r.get('width'),r.get('height'),r.get('laplacianVariance'),r['kind'],';'.join(r['reasons']),use['page'],p.get('brand','')or' | '.join(sorted({a['brand']for a in associated})),p.get('name',{}).get('en','')or' | '.join(a['name']['en']for a in associated)])
print(json.dumps(result['summary']),flush=True)
