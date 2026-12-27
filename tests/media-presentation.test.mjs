import test from 'node:test';
import assert from 'node:assert/strict';
import {applyMediaDimensions,constrainImageMarkup,registerMediaDimensions} from '../src/media-presentation.mjs';
test('Decoded dimensions cap rendered images without mutating source product records',()=>{
 const src='/images/products/test-small.webp';registerMediaDimensions(src,{width:320,height:180});
 const system={heroImage:src,gallery:[{src,width:999,height:999}],imageDimensions:{[src]:{width:999,height:999}},refCodes:['001-REF']};const before=JSON.stringify(system),copy=applyMediaDimensions(system);
 assert.equal(JSON.stringify(system),before);assert.deepEqual(copy.refCodes,['001-REF']);assert.deepEqual(copy.imageDimensions[src],{width:320,height:180});assert.equal(copy.gallery[0].width,320);
 const html=constrainImageMarkup(`<img src="${src}" width="999" height="999" style="object-fit:contain">`);
 assert.ok(html.includes('max-width:min(100%,320px)'));assert.ok(html.includes('max-height:min(100%,180px,var(--image-height,100%))'));assert.ok(html.includes('object-fit:contain'));assert.ok(html.includes('width="320" height="180"'));assert.ok(!html.includes('999'));
 assert.equal(constrainImageMarkup('<img src="/unknown.svg">'),'<img src="/unknown.svg">');
});
