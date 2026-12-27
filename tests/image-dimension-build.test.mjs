import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createCanvas} from '@napi-rs/canvas';
import {writeMediaDimensions} from '../scripts/write-image-dimensions.mjs';

test('Node-only image metadata handles deployment inputs without Pillow or a local venv',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'xpmed-node-images-'));
 try{
  const canvas=createCanvas(37,23);canvas.getContext('2d').fillRect(0,0,37,23);
  const fixtures=[['public/images/products/test/photo.png','image/png'],['src/assets/home/photo.webp','image/webp'],['content/home/about.jpg','image/jpeg'],['content/innovations/images/photo.webp','image/webp']];
  for(const [name,type]of fixtures){await mkdir(path.dirname(path.join(root,name)),{recursive:true});await writeFile(path.join(root,name),canvas.toBuffer(type));}
  // Legacy reference/backups must never become production metadata inputs.
  for(const directory of ['_originals','_originals_before_native_correction']){
   await mkdir(path.join(root,'public/images/products/test',directory));await writeFile(path.join(root,'public/images/products/test',directory,'ignored.png'),'not an image');
  }
  await writeFile(path.join(root,'content/home/broken.jpg'),'not an image');
  const result=await writeMediaDimensions(root);
  assert.deepEqual(Object.keys(result.dimensions),['/assets/home/photo.webp','/editorial/innovations/photo.webp','/home/about.jpg','/images/products/test/photo.png']);
  for(const size of Object.values(result.dimensions))assert.deepEqual(size,{width:37,height:23});
  assert.equal(result.skipped.length,1);assert.equal(result.skipped[0].file,'/home/broken.jpg');
  const first=await readFile(path.join(root,'src/media-dimensions.json'),'utf8');await writeMediaDimensions(root);assert.equal(await readFile(path.join(root,'src/media-dimensions.json'),'utf8'),first);
 }finally{await rm(root,{recursive:true,force:true});}
});
