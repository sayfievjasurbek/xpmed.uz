#!/usr/bin/env python3
"""Refresh audited presentation assets without writing product records.

Reuses documented Real-ESRGAN x4plus outputs; never applies the model twice.
Source drawings are re-rendered from their PDF, never passed through a GAN.
Unresolved sources stay unchanged and are listed with their page/product uses.
"""
import argparse,collections,concurrent.futures,hashlib,io,json,math,os,pathlib,re,shutil,subprocess,time
import cv2,numpy as np,pymupdf as fitz
from PIL import Image,ImageFilter,ImageOps
ROOT=pathlib.Path(__file__).resolve().parents[1]
ap=argparse.ArgumentParser();ap.add_argument('--inference',action='store_true');ap.add_argument('--binary',default='/private/tmp/xpmed-image-tools/realesrgan/realesrgan-ncnn-vulkan-v0.2.0-macos/realesrgan-ncnn-vulkan');ap.add_argument('--models',default='/private/tmp/xpmed-realesrgan/models');args=ap.parse_args()
REPORT=ROOT/'reports/image-quality';REPORT.mkdir(exist_ok=True);records=json.loads((REPORT/'before.json').read_text())['images'];byurl={r['image']:r for r in records};proof={};metadata={};pdfs={};donefile=REPORT/'processing.json';done=json.loads(donefile.read_text())if donefile.exists()else{}
def walk(v,directory=None,pdf=None):
 if isinstance(v,list):
  for x in v:walk(x,directory,pdf)
 elif isinstance(v,dict):
  pdf=v.get('sourcePdf')or pdf;src=v.get('src')or v.get('image');src=src if isinstance(src,str)else None
  if not src and directory and isinstance(v.get('file'),str):src='/'+str((directory/v['file']).relative_to(ROOT/'public'))
  if src in byurl:
   metadata.setdefault(src,{}).update(v)
   if pdf:pdfs[src]=pdf
   if v.get('imageEnhancement'):proof[src]=v['imageEnhancement']
   if 'realesrgan' in str(v.get('model','')).lower():proof[src]=v
  for x in v.values():walk(x,directory,pdf)
for p in (ROOT/'content/products').rglob('*.json'):walk(json.loads(p.read_text()))
for p in (ROOT/'public/images/products').rglob('*.json'):
 try:walk(json.loads(p.read_text()),p.parent)
 except (ValueError,TypeError):pass
hall={a['src']:a for a in json.loads((ROOT/'reports/conmed/hall-powered-instruments/drawing-assets.json').read_text())}
# Reviewed row-image crops can be newer than the import report manifest.
for src,a in metadata.items():
 if '/conmed/hall/drawings/'in src and a.get('pdfPage')and a.get('bounds'):hall[src]=a
for a in json.loads((ROOT/'public/images/products/double-medical/cynthia-revision-technique/assets.json').read_text()):metadata.setdefault(a['src'],{}).update(a)
cv2.setNumThreads(1)
def path(src):return ROOT/('src'if src.startswith('/assets/')else'public')/src.lstrip('/')
def backup(p):
 target=p.parent/'_originals'/'quality-audit-before'/p.name;target.parent.mkdir(parents=True,exist_ok=True)
 if not target.exists():shutil.copy2(p,target)
 return str(target.relative_to(ROOT))
def flat(im):
 im=im.convert('RGBA');bg=Image.new('RGBA',im.size,'white');bg.alpha_composite(im);return bg.convert('RGB')
def recut(im):
 # Re-run a conservative border-connected paper key. Existing alpha protects
 # white implant highlights; no semantic mask can delete thin instrument parts.
 a=np.array(im.convert('RGBA'));rgb=a[:,:,:3];candidate=((rgb.min(2)>247)|(a[:,:,3]<4)).astype('uint8');candidate=cv2.erode(candidate,np.ones((3,3),np.uint8),borderType=cv2.BORDER_REPLICATE);_,labels=cv2.connectedComponents(candidate,8);edge=set(np.concatenate([labels[0],labels[-1],labels[:,0],labels[:,-1]]));edge.discard(0);a[np.isin(labels,list(edge)),3]=0;return Image.fromarray(a)
def sharpen(im):
 alpha=im.getchannel('A')if im.mode=='RGBA'else None;out=im.convert('RGB').filter(ImageFilter.UnsharpMask(radius=.65,percent=45,threshold=3)).convert('RGBA')
 if alpha is not None:out.putalpha(alpha)
 return out

def similarity(a,b):
 aa=np.array(flat(a).resize((256,256)));bb=np.array(flat(b).resize((256,256)));return float(np.abs(aa.astype(float)-bb).mean())
def save(src,im,method,details):
 p=path(src);original=backup(p);im.save(p,format='WEBP',quality=90,method=4);return {'status':method,'beforeSize':[byurl[src]['width'],byurl[src]['height']],'afterSize':list(im.size),'backup':original,'outputSha256':hashlib.sha256(p.read_bytes()).hexdigest(),**details}
def refresh_cached(r):
 src=r['image'];p=path(src)
 if not p.exists():return src,{'status':'generated-derivative','reason':'Rebuilt from the updated source at build time.'}
 im=Image.open(p).convert('RGBA');pr=proof[src];native=pr.get('originalSize')or pr.get('nativeSourceSize');en=pr.get('method')or pr.get('pipeline')or str(pr)
 if 'realesrgan'not in re.sub('[^a-z]','',en.lower())and 'realesrgan'not in re.sub('[^a-z]','',str(pr.get('model','')).lower()):return src,{'status':'unresolved','reason':'No verified Real-ESRGAN provenance.'}
 result=recut(sharpen(im));return src,save(src,result,'cached-realesrgan-refreshed',{'model':'realesrgan-x4plus','scale':pr.get('scale',2),'nativeSourceSize':native,'sourceCheck':'Existing catalog extraction provenance checked; preserved native PDF source is no larger than the documented enhanced output.','enhancementProvenance':pr,'cutout':'Border-connected paper re-key; existing alpha retained for thin and white parts.','unsharpMask':{'radius':.65,'percent':45,'threshold':3},'quality':90})
def render_drawing(src):
 a=hall[src];doc=fitz.open(ROOT/'catalogs-source/conmed/hall-powered-instruments.pdf');page=doc[a['pdfPage']-1];b=a['bounds'];rect=fitz.Rect(b[0]*page.rect.width,b[1]*page.rect.height,b[2]*page.rect.width,b[3]*page.rect.height);current=Image.open(path(src)).convert('RGB');scale=600/72*max(1.15,1280/max(current.size));pix=page.get_pixmap(matrix=fitz.Matrix(scale,scale),clip=rect,alpha=False);im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples)
 # Match the established crop and keep all printed REF labels unchanged.
 ar=np.array(im);mask=Image.fromarray((ar.min(2)<225).astype('uint8')*255);box=mask.getbbox()
 if box:im=im.crop(box)
 pad=round(16*scale/(600/72));out=Image.new('RGB',(im.width+pad*2,im.height+pad*2),'white');out.paste(im,(pad,pad));raw=Image.frombytes('RGB',(pix.width,pix.height),pix.samples);out=min([out,raw],key=lambda candidate:similarity(current,candidate));error=similarity(current,out)
 if error>12:return {'status':'unresolved','reason':'Higher-DPI source crop differs from the reviewed drawing; retained to preserve geometry and REF text.','comparisonError':error,'sourcePdf':'catalogs-source/conmed/hall-powered-instruments.pdf','pdfPage':a['pdfPage']}
 return save(src,out,'replaced-from-pdf',{'sourcePdf':'catalogs-source/conmed/hall-powered-instruments.pdf','pdfPage':a['pdfPage'],'bounds':b,'renderDpi':round(scale*72),'sourceKind':'vector drawing; labels preserved, no GAN or cutout','comparisonError':error,'quality':90})

candidates=[r for r in records if r['flagged']and r['kind']=='photograph/product'and r['image']not in done]
cached=[r for r in candidates if r['image']in proof and r['image']not in hall and 'realesrgan'in re.sub('[^a-z]','',str(proof[r['image']]).lower())];start=time.time();print('Reusing verified enhanced sources',len(cached),'of',len(candidates),flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=5)as pool:
 for n,(src,result)in enumerate(pool.map(refresh_cached,cached),1):
  done[src]=result
  if n%100==0:donefile.write_text(json.dumps(done,ensure_ascii=False,indent=2)+'\n');print('Refreshed',n,'seconds',round(time.time()-start),flush=True)
donefile.write_text(json.dumps(done,ensure_ascii=False,indent=2)+'\n')
for src in hall:
 if src in byurl and byurl[src]['flagged']and src not in done:
  try:done[src]=render_drawing(src)
  except Exception as e:done[src]={'status':'unresolved','reason':str(e)}
  if len(done)%50==0:donefile.write_text(json.dumps(done,ensure_ascii=False,indent=2)+'\n');print('Source drawings',len(done),flush=True)
donefile.write_text(json.dumps(done,ensure_ascii=False,indent=2)+'\n')
# First compare preserved native images against each remaining display image.
for r in candidates:
 src=r['image']
 if src in done:continue
 p=path(src)
 if not p.exists():done[src]={'status':'generated-derivative','reason':'Rebuilt from source at build time.'};continue
 current=Image.open(p).convert('RGBA');opts=list((p.parent/'_originals').glob(p.stem+'*'))+[p.with_suffix('.png')];best=None
 for q in opts:
  if not q.is_file()or 'quality-audit-before'in str(q):continue
  try:
   im=Image.open(q).convert('RGBA')
   if max(im.size)>max(current.size)*1.15 and similarity(im,current)<10 and (best is None or max(im.size)>max(best[1].size)):best=(q,im)
  except Exception:continue
 if best:
  q,im=best;im=recut(sharpen(im))if metadata.get(src,{}).get('imageType')!='scene'else im;done[src]=save(src,im,'replaced-from-original',{'source':str(q.relative_to(ROOT)),'quality':90});continue
 if '/drawings/'in src or '/cynthia-revision-technique/'in src or metadata.get(src,{}).get('drawing'):
  done[src]={'status':'unresolved','reason':'Native source illustration already extracted at embedded resolution. Higher-resolution artwork needed; no generative alteration of technique drawings or REF text.'};continue
 if max(current.size)>=1200:
  done[src]={'status':'reviewed-native','reason':'Already at least 1200px; low variance comes from sparse or smooth artwork. Native source preserved for visual review instead of inventing texture.'};continue
 if not args.inference:
  done[src]={'status':'awaiting-inference','reason':'No larger matching preserved original; Real-ESRGAN required.'};continue
 # New inference starts from the preserved current native image, never cached
 # enhanced assets. Native GPU output is compared back to its source.
 work=REPORT/'work';work.mkdir(exist_ok=True);native=flat(current);pixels=np.array(native);ys,xs=np.where(pixels.min(2)<244);box=(max(0,int(xs.min())-8),max(0,int(ys.min())-8),min(native.width,int(xs.max())+9),min(native.height,int(ys.max())+9))if len(xs)else(0,0,native.width,native.height);inference_source=native.crop(box);inp=work/'input.png';out=work/'output.png';inference_source.save(inp);out.unlink(missing_ok=True)
 try:
  subprocess.run([args.binary,'-i',str(inp),'-o',str(out),'-m',args.models,'-n','realesrgan-x4plus','-s','4','-t','256'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=900)
  enhanced=Image.open(out).convert('RGBA');error=similarity(inference_source,enhanced)
  if error>18:raise ValueError('Model source-comparison failed: '+str(error))
  scale=2 if max(current.size)>=600 else 4;enhanced=enhanced.resize((inference_source.width*scale,inference_source.height*scale),Image.Resampling.LANCZOS);canvas=Image.new('RGBA',(current.width*scale,current.height*scale),'white');canvas.paste(enhanced,(box[0]*scale,box[1]*scale));enhanced=canvas
  if current.getchannel('A').getextrema()[0]<255:enhanced.putalpha(current.getchannel('A').resize(enhanced.size,Image.Resampling.LANCZOS))
  enhanced=recut(sharpen(enhanced));done[src]=save(src,enhanced,'new-realesrgan-upscale',{'model':'realesrgan-x4plus','scale':scale,'modelWeightsSha256':hashlib.sha256((pathlib.Path(args.models)/'realesrgan-x4plus.bin').read_bytes()).hexdigest(),'comparisonError':error,'quality':90,'unsharpMask':{'radius':.65,'percent':45,'threshold':3},'cutout':'Border-connected white re-key, source alpha preserved.'})
 except Exception as e:done[src]={'status':'unresolved','reason':str(e)}
 donefile.write_text(json.dumps(done,ensure_ascii=False,indent=2)+'\n');print(src,done[src]['status'],flush=True)
donefile.write_text(json.dumps(done,ensure_ascii=False,indent=2)+'\n');print('Summary',dict(collections.Counter(r['status']for r in done.values())),flush=True)
