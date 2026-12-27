"""Apply one navy/teal LUT and export four silent 7s H.264 hero clips."""
import argparse,json,subprocess
from pathlib import Path
parser=argparse.ArgumentParser();parser.add_argument('--ffmpeg',required=True);parser.add_argument('--only-lights',action='store_true');args=parser.parse_args()
root=Path(__file__).resolve().parents[2];out=root/'content/home/hero';out.mkdir(parents=True,exist_ok=True)
lut=out/'navy-teal.cube';n=17
lines=['TITLE "XPmed Navy Teal"','LUT_3D_SIZE 17','DOMAIN_MIN 0 0 0','DOMAIN_MAX 1 1 1']
for bi in range(n):
 for gi in range(n):
  for ri in range(n):
   rgb=[ri/(n-1),gi/(n-1),bi/(n-1)];lum=sum(v*w for v,w in zip(rgb,[.2126,.7152,.0722]));base=[lum+(v-lum)*.82 for v in rgb];shadow=(1-lum)**2
   values=[(base[0]-.5)*1.04+.5-.035*shadow,(base[1]-.5)*1.04+.5+.012*shadow,(base[2]-.5)*1.04+.5+.04*shadow]
   lines.append(' '.join(f'{max(0,min(1,v)):.6f}'for v in values))
lut.write_text('\n'.join(lines)+'\n')
jobs=[('01-operating-team','/private/tmp/xpmed-premium-team.mp4',2,True),('02-or-lights','/private/tmp/xpmed-lights-raw.mp4',0,False),('03-gloved-instruments','/private/tmp/xpmed-premium-hands.mp4',5,True),('04-spine-model','/private/tmp/xpmed-spine-raw.mp4',0,False)]
manifest=json.loads((out/'clips.json').read_text()) if args.only_lights else []
if args.only_lights: jobs=[job for job in jobs if job[0]=='02-or-lights']
for name,source,start,slow in jobs:
 target=out/(name+'.mp4')
 filters=('setpts=1.25*PTS,'if slow else '')+"scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=25,lut3d=content/home/hero/navy-teal.cube,eq=brightness=-0.035:contrast=1.06,vignette=angle=PI/6"
 subprocess.run([args.ffmpeg,'-y','-ss',str(start),'-i',source,'-t','7','-vf',filters,'-an','-map_metadata','-1','-c:v','libx264','-preset','medium','-crf','21','-maxrate','2600k','-bufsize','3600k','-pix_fmt','yuv420p','-movflags','+faststart',str(target)],cwd=root,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 if target.stat().st_size>=3_000_000:raise RuntimeError('Clip exceeds 3 MB: '+name)
 subprocess.run([args.ffmpeg,'-y','-ss','1','-i',str(target),'-frames:v','1','-q:v','2',str(out/(name+'.jpg'))],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 entry={'src':'/home/hero/'+name+'.mp4','poster':'/home/hero/'+name+'.jpg','duration':7,'bytes':target.stat().st_size,'width':1920,'height':1080,'codec':'h264','audio':False}
 if args.only_lights: manifest[1]=entry
 else: manifest.append(entry)
 print(name,f'{target.stat().st_size/1_000_000:.2f} MB',flush=True)
(out/'clips.json').write_text(json.dumps(manifest,indent=2)+'\n')
# A single consistent poster shared by the desktop and mobile layouts.
(out/'poster.jpg').write_bytes((out/'01-operating-team.jpg').read_bytes())
