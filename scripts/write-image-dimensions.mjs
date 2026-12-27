// Build-time image metadata uses only Node dependencies installed by npm ci.
// Read headers rather than decoding thousands of full-size product images.
import {readdir,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {imageSizeFromFile} from 'image-size/fromFile';
const projectRoot=fileURLToPath(new URL('../',import.meta.url));
const locations=[['public/images/products','/images/products'],['src/assets/home','/assets/home'],['content/home','/home'],['content/innovations/images','/editorial/innovations']];
const raster=/\.(?:png|webp|jpe?g)$/i;
export async function collectMediaDimensions(root=projectRoot){
 const files=[];
 async function walk(directory,prefix){
  let entries;try{entries=await readdir(directory,{withFileTypes:true});}catch(error){if(error.code==='ENOENT')return;throw error;}
  for(const entry of entries.sort((a,b)=>a.name.localeCompare(b.name))){
   if(entry.name.startsWith('_originals'))continue;
   const file=path.join(directory,entry.name),url=prefix+'/'+entry.name;
   if(entry.isDirectory())await walk(file,url);
   else if(entry.isFile()&&raster.test(entry.name))files.push({file,url});
  }
 }
 for(const [directory,prefix]of locations)await walk(path.join(root,directory),prefix);
 const dimensions={},skipped=[];let cursor=0;
 async function worker(){
  while(cursor<files.length){
   const {file,url}=files[cursor++];
   try{
    const result=await imageSizeFromFile(file);
    let {width,height}=result;
    if([5,6,7,8].includes(result.orientation))[width,height]=[height,width];
    if(!Number.isFinite(width)||!Number.isFinite(height)||width<1||height<1)throw Error('Invalid image dimensions');
    dimensions[url]={width,height};
   }catch(error){skipped.push({file:url,reason:error.message});}
  }
 }
 await Promise.all(Array.from({length:16},worker));
 return {dimensions:Object.fromEntries(Object.entries(dimensions).sort(([a],[b])=>a.localeCompare(b))),skipped:skipped.sort((a,b)=>a.file.localeCompare(b.file))};
}
export async function writeMediaDimensions(root=projectRoot){
 const result=await collectMediaDimensions(root),destination=path.join(root,'src/media-dimensions.json');
 await mkdir(path.dirname(destination),{recursive:true});
 await writeFile(destination,JSON.stringify(result.dimensions)+'\n');
 return result;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const result=await writeMediaDimensions();
 console.log(`Presentation image dimensions ${Object.keys(result.dimensions).length}; skipped ${result.skipped.length}`);
}
