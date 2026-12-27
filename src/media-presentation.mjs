import {readFileSync,existsSync} from 'node:fs';
let dimensions;
export function mediaDimensions(src){
 if(!dimensions){const file=new URL('./media-dimensions.json',import.meta.url);dimensions=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};}
 return dimensions[src];
}
export function registerMediaDimensions(src,size){mediaDimensions('');dimensions[src]=size;}
// All updates are confined to the in-memory rendering copy. Source product
// records, catalog numbers and source evidence remain byte-for-byte unchanged.
export function applyMediaDimensions(system){
 const sizes={...system.imageDimensions};
 function visit(value){
  if(Array.isArray(value))return value.map(visit);
  if(!value||typeof value!=='object')return value;
  const result=Object.fromEntries(Object.entries(value).map(([k,v])=>[k,visit(v)]));
  const src=typeof result.src==='string'?result.src:typeof result.image==='string'?result.image:null;
  if(src&&mediaDimensions(src)){const size=mediaDimensions(src);sizes[src]=size;if(result.src)Object.assign(result,size);}
  for(const entry of Object.values(result))if(typeof entry==='string'&&mediaDimensions(entry))sizes[entry]=mediaDimensions(entry);
  return result;
 }
 const copy=visit(system);copy.imageDimensions=sizes;return copy;
}
export function constrainImageMarkup(html){
 return html.replace(/<img\b[^>]*>/g,tag=>{
  const src=/\bsrc="([^"]+)"/.exec(tag)?.[1],size=mediaDimensions(src);if(!size)return tag;
  const heightFallback=/class="[^"]*\bsp-image\b/.test(tag)?'440px':'100%';
  const cap=`max-width:min(100%,${size.width}px);max-height:min(100%,${size.height}px,var(--image-height,${heightFallback}));--native-w:${size.width}px;--native-h:${size.height}px`;
  tag=tag.replace(/\s(?:width|height)="[^"]*"/g,'');
  if(/\sstyle="/.test(tag))tag=tag.replace(/\sstyle="([^"]*)"/,(_,style)=>` style="${style};${cap}"`);
  else tag=tag.replace(/>$/,` style="${cap}">`);
  return tag.replace(/>$/,` width="${size.width}" height="${size.height}">`);
 });
}
