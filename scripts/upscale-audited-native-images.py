#!/usr/bin/env python3
"""One native-source x4plus pass for the existing small catalog cutouts.
The saved quality-audit-before snapshot is the comparison baseline. Product
JSON is read only; model outputs are accepted only after source comparison.
"""
import argparse,collections,hashlib,json,os,pathlib,subprocess,time
import cv2,numpy as np
from PIL import Image,ImageFilter
parser=argparse.ArgumentParser();parser.add_argument('--composites',action='store_true');args=parser.parse_args()
R=pathlib.Path(__file__).resolve().parents[1];P=R/'reports/image-quality';D=json.loads((P/'processing.json').read_text());sourcefile=P/'native-source-map.json';S=json.loads(sourcefile.read_text());
if args.composites:S={src:d['backup']for src,d in D.items()if d['status']in ['cached-realesrgan-refreshed','replaced-from-original']}
W=pathlib.Path('/private/tmp/xpmed-reviewed-composites'if args.composites else'/private/tmp/xpmed-native-4x');I=W/'input';O=W/'output';I.mkdir(parents=True,exist_ok=True);O.mkdir(exist_ok=True);mapping={};cv2.setNumThreads(1)
B='/private/tmp/xpmed-image-tools/realesrgan/realesrgan-ncnn-vulkan-v0.2.0-macos/realesrgan-ncnn-vulkan';M='/private/tmp/xpmed-realesrgan/models'
def flat(im):
 im=im.convert('RGBA');bg=Image.new('RGBA',im.size,'white');bg.alpha_composite(im);return bg.convert('RGB')
def crop(im):
 a=np.array(flat(im));ys,xs=np.where(a.min(2)<244)
 if not len(xs):return im
 return im.crop((max(0,int(xs.min())-4),max(0,int(ys.min())-4),min(im.width,int(xs.max())+5),min(im.height,int(ys.max())+5)))
def err(a,b):
 a=np.array(flat(crop(a)).resize((192,192)));b=np.array(flat(crop(b)).resize((192,192)));return float(np.abs(a.astype(float)-b).mean())
def save_progress():
 q=P/'processing.tmp';q.write_text(json.dumps(D,ensure_ascii=False,indent=2)+'\n');os.replace(q,P/'processing.json')
for src,p in S.items():
 if D[src].get('status')in ['native-realesrgan-4x','realesrgan-2x-from-reviewed-composite']:continue
 native=Image.open(R/p).convert('RGBA');baseline=Image.open(R/D[src]['backup']).convert('RGBA');inputScale=.5 if args.composites and D[src]['status']=='cached-realesrgan-refreshed'else 1
 if inputScale==.5:native=native.resize((max(1,round(native.width*.5)),max(1,round(native.height*.5))),Image.Resampling.LANCZOS)
 error=err(native,baseline)
 # Rotated source placements must match the reviewed presentation orientation.
 choices=[native]if args.composites else[native,native.transpose(Image.Transpose.ROTATE_90),native.transpose(Image.Transpose.ROTATE_180),native.transpose(Image.Transpose.ROTATE_270)];native=min(choices,key=lambda a:err(a,baseline));error=err(native,baseline)
 if error>22:D[src]['native4xReview']={'status':'rejected-source-match','error':error,'nativeSource':p};continue
 native=crop(native);key=hashlib.sha256(src.encode()).hexdigest()[:20];inp=I/(key+'.png');out=O/(key+'.png');mapping[key]={'src':src,'native':native,'path':p,'input':inp,'output':out,'nativeSize':list(native.size),'sourceError':error,'inputScale':inputScale}
 if not out.exists():flat(native).save(inp)
print('Verified native inputs',len(mapping),flush=True);start=time.time();log=(P/('reviewed-composite-inference.log'if args.composites else'native-4x-inference.log')).open('w');process=subprocess.Popen([B,'-i',str(I),'-o',str(O),'-m',M,'-n','realesrgan-x4plus','-s','4','-t','512','-j','2:2:2'],stdout=log,stderr=log);pending=dict(mapping);accepted=0;rejected=0;exitScans=0
while pending:
 for key,a in list(pending.items()):
  f=a['output']
  if not f.exists():continue
  try:
   enhanced=Image.open(f).convert('RGBA');enhanced.load()
  except Exception:continue # Writer may still be saving the file.
  if enhanced.size!=(a['native'].width*4,a['native'].height*4):continue
  error=err(a['native'],enhanced)
  if error>18:
   D[a['src']]['native4xReview']={'status':'rejected-output','error':error,'nativeSource':a['path']};rejected+=1
  else:
   targetScale=4 if not args.composites or a['inputScale']==.5 else 2
   if targetScale==2:enhanced=enhanced.resize((a['native'].width*2,a['native'].height*2),Image.Resampling.LANCZOS)
   alpha=a['native'].getchannel('A').resize(enhanced.size,Image.Resampling.LANCZOS);enhanced=enhanced.convert('RGB').filter(ImageFilter.UnsharpMask(radius=.65,percent=45,threshold=3)).convert('RGBA');enhanced.putalpha(alpha);pixels=np.array(enhanced);candidate=((pixels[:,:,:3].min(2)>247)|(pixels[:,:,3]<4)).astype('uint8');candidate=cv2.erode(candidate,np.ones((3,3),np.uint8),borderType=cv2.BORDER_REPLICATE);_,labels=cv2.connectedComponents(candidate,8);edge=set(np.concatenate([labels[0],labels[-1],labels[:,0],labels[:,-1]]));edge.discard(0);pixels[np.isin(labels,list(edge)),3]=0;enhanced=Image.fromarray(pixels);box=enhanced.getchannel('A').getbbox()
   if box:enhanced=enhanced.crop(box)
   output=Image.new('RGBA',(enhanced.width+64,enhanced.height+64));output.alpha_composite(enhanced,(32,32));dest=R/'public'/a['src'].lstrip('/');tmp=dest.with_suffix('.quality-tmp.webp');output.save(tmp,quality=90,method=4);os.replace(tmp,dest);previous=D[a['src']];D[a['src']]={**previous,'status':'realesrgan-2x-from-reviewed-composite'if args.composites else'native-realesrgan-4x','priorPass':previous['status'],'nativeSource':a['path'],'nativeSourceSize':a['nativeSize'],'afterSize':list(output.size),'model':'realesrgan-x4plus','scale':2 if args.composites else 4,'modelInputScaleFromPreservedFile':a['inputScale'],'comparisonError':error,'sourceComparisonError':a['sourceError'],'unsharpMask':{'radius':.65,'percent':45,'threshold':3},'quality':90,'cutout':'Manufacturer alpha preserved where present; border-connected paper re-key.','outputSha256':hashlib.sha256(dest.read_bytes()).hexdigest()};accepted+=1
  del pending[key]
  # Outputs are reproducible and large; final WebP plus preserved originals
  # and weight/source hashes are the retained artifacts.
  f.unlink(missing_ok=True);a['input'].unlink(missing_ok=True)
  if (accepted+rejected)%50==0:save_progress();print('Native 4x',accepted,'accepted',rejected,'rejected;',len(pending),'remaining; seconds',round(time.time()-start),flush=True)
 if process.poll()is not None:
  exitScans+=1
  if pending and exitScans<3:
   time.sleep(.2);continue
  # A failed model invocation must never cause unprocessed files to be marked
  # as enhanced. Keep prior accepted outputs and record all remaining work.
  if pending:
   for a in pending.values():D[a['src']]['native4xReview']={'status':'inference-incomplete','exitCode':process.returncode}
  break
 time.sleep(.2)
process.wait();save_progress();print('Finished',accepted,rejected,'pending',len(pending),'exit',process.returncode,'seconds',round(time.time()-start),flush=True)
