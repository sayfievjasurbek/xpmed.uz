#!/usr/bin/env python3
"""Prepare verified manufacturer photos; never generate product designs."""
import os,pathlib,json
R=pathlib.Path(__file__).resolve().parents[1];os.chdir(R);os.environ['U2NET_HOME']=str(R/'.rembg-models/models/u2net');os.environ['OMP_NUM_THREADS']='1'
import cv2,numpy as np
from rembg import remove,new_session
from PIL import Image,ImageFilter
P=R/'content/innovations';session=new_session('u2net',providers=['CPUExecutionProvider'])
for id in ['3d-interbody-cage','future-innovation']:
 source=P/'images/_originals'/(id+'.png');im=Image.open(source).convert('RGB')
 if id=='3d-interbody-cage':im=Image.open(P/'images/_originals/3d-interbody-cage-realesrgan-4x.png').convert('RGB').resize((2160,2160),Image.Resampling.LANCZOS).filter(ImageFilter.UnsharpMask(radius=.65,percent=45,threshold=3))
 out=remove(im,session=session).convert('RGBA');alpha=np.array(out.getchannel('A'));rgb=np.array(im);gray=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY)
 # Preserve thin metallic shafts that a semantic mask can miss. Smooth floor
 # shadows have no strong edges and remain removed.
 edge=cv2.magnitude(cv2.Sobel(gray,cv2.CV_32F,1,0),cv2.Sobel(gray,cv2.CV_32F,0,1));hard=((edge>35)&(rgb.min(2)<220)).astype('uint8')*255;hard=cv2.dilate(hard,np.ones((3,3),np.uint8));alpha=np.maximum(alpha,hard)if id=='future-innovation'else alpha;out.putalpha(Image.fromarray(alpha));out.save(P/'images'/(id+'.webp'),quality=90,method=6)
 datafile=P/(id+'.json');data=json.loads(datafile.read_text());data['backgroundRemoval']='U2NET cutout, thin-shaft edge preservation, source compared visually';datafile.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n');print(id,out.size,flush=True)
