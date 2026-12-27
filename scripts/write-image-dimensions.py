#!/usr/bin/env python3
"""Write presentation-only dimensions; product records are never modified."""
import json,pathlib
from PIL import Image
R=pathlib.Path(__file__).resolve().parents[1];data={}
for root,prefix in [(R/'public/images/products','/images/products'),(R/'src/assets/home','/assets/home'),(R/'content/home','/home'),(R/'content/innovations/images','/editorial/innovations')]:
 for p in root.rglob('*'):
  if not p.is_file()or '_originals'in p.parts or p.suffix.lower()not in ['.png','.webp','.jpg','.jpeg']:continue
  try:
   with Image.open(p)as im:data[prefix+'/'+p.relative_to(root).as_posix()]={'width':im.width,'height':im.height}
  except Exception:continue
(R/'src/media-dimensions.json').write_text(json.dumps(data,separators=(',',':'))+'\n');print('Presentation image dimensions',len(data))
