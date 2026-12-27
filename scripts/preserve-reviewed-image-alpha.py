#!/usr/bin/env python3
"""Preserve reviewed white device parts when a paper cutout removes them.
Uses only the saved pre-change pixels/matte, aligned to the enhanced whole
product. A mismatched silhouette is retained at the reviewed source size.
"""
import collections,concurrent.futures,hashlib,json,pathlib,os
import numpy as np
from PIL import Image,ImageFilter
R=pathlib.Path(__file__).resolve().parents[1];P=R/'reports/image-quality';D=json.loads((P/'processing.json').read_text());results={}
def repair(pair):
 src,d=pair
 if not d.get('backup')or d.get('reviewedAlphaPreserved')or d['status']in ['replaced-from-pdf','unresolved','reviewed-native','generated-derivative']:return src,None
 p=R/('src'if src.startswith('/assets/')else'public')/src.lstrip('/');base=Image.open(R/d['backup']).convert('RGBA');current=Image.open(p).convert('RGBA')
 if base.getchannel('A').getextrema()[0]==255:return src,None
 b=np.array(base.getchannel('A'));c=np.array(current.getchannel('A'));yb,xb=np.where(b>16);yc,xc=np.where(c>16)
 if not len(xb)or not len(xc):return src,None
 bb=(int(xb.min()),int(yb.min()),int(xb.max())+1,int(yb.max())+1);cb=(int(xc.min()),int(yc.min()),int(xc.max())+1,int(yc.max())+1);bw,bh=bb[2]-bb[0],bb[3]-bb[1];cw,ch=cb[2]-cb[0],cb[3]-cb[1];aspectError=abs((cw/ch)/(bw/bh)-1)
 if aspectError>.08:
  # The source/native crop can differ legitimately from a reviewed composite.
  # Keep the reviewed device whole rather than stretching its silhouette.
  base.save(p,quality=90,method=4);return src,{'reviewedAlphaPreserved':True,'alphaRepair':'Restored reviewed image; enhanced crop aspect did not match the reviewed whole product.','alphaAspectError':aspectError,'priorEnhancementStatus':d['status'],'status':'unresolved-cutout-geometry','afterSize':list(base.size),'outputSha256':hashlib.sha256(p.read_bytes()).hexdigest()}
 source=base.crop(bb).resize((cw,ch),Image.Resampling.LANCZOS);sa=np.array(source.getchannel('A'));ca=c[cb[1]:cb[3],cb[0]:cb[2]];lost=((sa>220)&(ca<128));loss=float(lost.sum()/max(1,(sa>220).sum()))
 if loss<.003:return src,None
 patch=current.crop(cb);ar=np.array(patch);original=np.array(source);missing=(sa.astype('int16')>ca.astype('int16')+24)
 # WebP may discard RGB under fully transparent pixels. Restore those colors
 # from the real pre-change photograph, never synthesize replacement parts.
 ar[missing,:3]=original[missing,:3];ar[:,:,3]=sa;patch=Image.fromarray(ar);out=Image.new('RGBA',current.size);out.alpha_composite(patch,(cb[0],cb[1]));out.save(p,quality=90,method=4)
 return src,{'reviewedAlphaPreserved':True,'alphaRepair':'Reviewed pre-change manufacturer/rembg matte aligned to the enhanced product; removed white highlights/thin parts restored from original pixels.','alphaLostFractionBeforeRepair':loss,'alphaAspectError':aspectError,'outputSha256':hashlib.sha256(p.read_bytes()).hexdigest()}
with concurrent.futures.ThreadPoolExecutor(max_workers=4)as pool:
 for n,(src,record)in enumerate(pool.map(repair,D.items()),1):
  if record:results[src]=record;D[src].update(record)
  if n%500==0:print('Alpha QA',n,'repairs',len(results),flush=True)
(P/'alpha-preservation.json').write_text(json.dumps(results,indent=2)+'\n');(P/'processing.json').write_text(json.dumps(D,ensure_ascii=False,indent=2)+'\n');print('Alpha review complete',len(results),dict(collections.Counter(v.get('status','matte-restored')for v in results.values())),flush=True)
