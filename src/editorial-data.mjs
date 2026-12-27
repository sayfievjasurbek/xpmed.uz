import {readdir,readFile,access,copyFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {publishedItems} from './editorial-engine.js';
const safeId=/^[a-z0-9][a-z0-9-]*$/;
const bilingual=(value,field,id)=>{for(const lang of ['ru','en'])if(typeof value?.[lang]!=='string'||!value[lang].trim())throw Error(`${id}: ${field}.${lang} is required`);};
const isDate=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
export function editorialLink(value){
 if(typeof value!=='string'||!value||/[\x00-\x20\\]/.test(value))return false;
 if(value.startsWith('/')&&!value.startsWith('//'))return true;
 try{return ['https:','http:'].includes(new URL(value).protocol);}catch{return false;}
}
export function innovationImageSource(image,root='content'){
 if(/^\/editorial\/innovations\/[a-zA-Z0-9_-]+\.(?:svg|png|jpg|jpeg|webp)$/.test(image))return path.join(root,'innovations/images',path.basename(image));
 if(/^\/(?:images|assets)\/[a-zA-Z0-9_/-]+\.(?:svg|png|jpg|jpeg|webp)$/.test(image)&&!image.includes('..'))return (image.startsWith('/assets/')?'src':'public')+image;
 throw Error(`Unsafe innovation image: ${image}`);
}
async function readRecords(directory){
 let names;try{names=await readdir(directory);}catch(error){if(error.code==='ENOENT')return [];throw error;}
 const items=[];
 for(const name of names.filter(n=>n.endsWith('.json')).sort()){
  const item=JSON.parse(await readFile(path.join(directory,name),'utf8'));item.id??=name.slice(0,-5);
  if(!safeId.test(item.id)||item.id+'.json'!==name)throw Error(`Editorial id does not match ${name}`);
  if(item.draft!==undefined&&typeof item.draft!=='boolean')throw Error(`${item.id}: draft must be boolean`);
  if(!editorialLink(item.link))throw Error(`${item.id}: unsafe link`);
  items.push(item);
 }
 return items;
}
export async function loadEditorialData({root='content',includeDrafts=false}={}){
 const innovations=await readRecords(path.join(root,'innovations')),events=await readRecords(path.join(root,'events'));
 for(const item of innovations){
  bilingual(item.name,'name',item.id);bilingual(item.text,'text',item.id);
  if(!Number.isFinite(item.order)||typeof item.featured!=='boolean')throw Error(`${item.id}: order and featured are required`);
  await access(innovationImageSource(item.image,root));
 }
 for(const item of events){
  bilingual(item.title,'title',item.id);bilingual(item.city,'city',item.id);bilingual(item.venue,'venue',item.id);
  if(!['conference','course','workshop'].includes(item.type))throw Error(`${item.id}: unsupported event type`);
  if(!isDate(item.startDate)||!isDate(item.endDate)||item.endDate<item.startDate)throw Error(`${item.id}: invalid event dates`);
 }
 return {innovations:publishedItems(innovations,includeDrafts).sort((a,b)=>a.order-b.order||a.id.localeCompare(b.id)),events:publishedItems(events,includeDrafts),preview:includeDrafts};
}
export async function copyInnovationAssets(items,output,root='content'){
 for(const item of items){
  const target=new URL('.'+item.image,output);await mkdir(new URL('.',target),{recursive:true});
  await copyFile(innovationImageSource(item.image,root),target);
 }
}
