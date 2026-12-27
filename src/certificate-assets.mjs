// Ship original documents byte-for-byte. PDF thumbnails are separate,
// full-page raster previews; source PDFs/images are never rewritten.
import path from 'node:path';
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createCanvas} from '@napi-rs/canvas';
export async function prepareCertificateAssets(record,output,root='content/certificates'){
 const copy=async(source,url)=>{const target=new URL('.'+url,output);await mkdir(new URL('.',target),{recursive:true});await copyFile(source,target);};
 if(record.file){
  const source=path.join(root,record.file),bytes=await readFile(source);
  if(record.sha256&&createHash('sha256').update(bytes).digest('hex')!==record.sha256)throw Error(`Certificate original changed: ${record.id}`);
  await copy(source,record.originalUrl);
  if(record.file.endsWith('.pdf')){
   if(bytes.subarray(0,4).toString()!=='%PDF')throw Error(`Certificate is not a PDF: ${record.id}`);
   const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
   const pdf=await getDocument({data:new Uint8Array(bytes),useSystemFonts:true}).promise;
   try{
    const page=await pdf.getPage(1),size=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(720/size.width,1100/size.height)});
    const canvas=createCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height));
    const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    await page.render({canvasContext:ctx,viewport}).promise;
    const target=new URL('.'+record.image,output);await mkdir(new URL('.',target),{recursive:true});await writeFile(target,await canvas.encode('webp',88));
   }finally{await pdf.destroy();}
  }
 }
 // Retain the three pre-existing previews and viewer assets without conversion.
 for(const asset of [record.image,record.document].filter(Boolean)){
  if(asset===record.originalUrl||record.file?.endsWith('.pdf')&&asset===record.image)continue;
  const dropped=path.join(root,path.basename(asset));
  await copy(asset.startsWith('/images/certificates/')&&existsSync(dropped)?dropped:path.resolve('public','.'+asset),asset);
 }
}
