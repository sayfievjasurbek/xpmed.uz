import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {loadSystems} from '../src/catalog-data.mjs';
import {partnerBrands,assertPartnerCatalog} from '../src/catalog-policy.mjs';
const retired=JSON.parse(await fs.readFile('content/catalog-retirements.json','utf8'));

test('The active catalog contains only partner brands, including restored legacy partner products',async()=>{
 const systems=await loadSystems();
 assert.equal(systems.length,810);
 assertPartnerCatalog(systems);
 assert.throws(()=>assertPartnerCatalog([{brand:'ge-healthcare',slug:'oec-elite'}]),/Non-partner/);
 for(const s of systems){
  assert.ok(partnerBrands.includes(s.brand));
 }
 assert.equal(retired.length,4);
 assert.equal(retired.filter(r=>r.reason.startsWith('Legacy')).length,0);
 for(const r of retired){await assert.rejects(fs.access(`content/products/${r.brand}/${r.slug}.json`));await fs.access(r.archive);}
});

test('Retired current URLs and aliases have direct bilingual 301s to live category pages',async()=>{
 const redirects=await fs.readFile('dist/_redirects','utf8');
 const config=JSON.parse(await fs.readFile('vercel.json','utf8'));
 for(const r of retired)for(const {from,to:original}of r.redirects){
  const to=original.replace('/catalog/endoscopy-visualization/','/catalog/general-surgery/');
  assert.ok(redirects.includes(`${from} ${to} 301\n`),from);
  for(const source of [from,from.replace(/\/$/,'')])assert.ok(config.redirects.some(v=>v.source===source&&v.destination===to&&v.statusCode===301),source);
  await fs.access(`dist${to}index.html`);
  await assert.rejects(fs.access(`dist${from}index.html`));
  if(Object.values(r.urls).includes(from))assert.equal(from.startsWith('/en/'),to.startsWith('/en/'),from);
 }
});

test('Retired products disappear from indexes, sitemap, navigation, filters and brand pages',async()=>{
 const index=JSON.parse(await fs.readFile('dist/catalog-index.json','utf8'));
 const search=JSON.parse(await fs.readFile('dist/search-index.json','utf8'));
 const sitemap=await fs.readFile('dist/sitemap.xml','utf8');
 assert.equal(index.length,810);
 for(const r of retired){
  assert.ok(!index.some(p=>p.brand===r.brand&&p.slug===r.slug));
  assert.ok(!search.items.some(i=>i.url.startsWith(r.urls.ru)));
  for(const url of Object.values(r.urls))assert.ok(!sitemap.includes('https://www.xpmed.uz'+url+'</loc>'));
 }
 for(const prefix of ['', 'en/'])for(const page of ['index.html','catalog/index.html','brands/index.html']){
  const html=await fs.readFile('dist/'+prefix+page,'utf8');
  assert.doesNotMatch(html,/BIOTECHNI|GE HealthCare|ge-healthcare|biotechni/);
 }
});

test('Five partner originals and M-Link relation are restored exactly, with live product URLs',async()=>{
 const restored=JSON.parse(await fs.readFile('reports/catalog-cleanup/restored-products.json','utf8'));
 const redirects=await fs.readFile('dist/_redirects','utf8');
 const config=JSON.parse(await fs.readFile('vercel.json','utf8'));
 assert.equal(restored.length,5);
 for(const r of restored){
  assert.deepEqual(await fs.readFile(`content/products/${r.brand}/${r.slug}.json`),await fs.readFile(r.archive));
  for(const url of Object.values(r.urls)){
   await fs.access(`dist${url}index.html`);
   assert.ok(!redirects.split('\n').some(line=>line.startsWith(url+' ')),url);
   assert.ok(!config.redirects.some(v=>v.source===url||v.source===url.replace(/\/$/,'')),url);
  }
  for(const {from,to}of r.redirects)assert.ok(!redirects.includes(`${from} ${to} 301`),from);
 }
 assert.deepEqual(await fs.readFile('content/products/double-medical/m-link-all-inside-meniscal-repair-system.json'),await fs.readFile('reports/catalog-cleanup/m-link-before-reference-cleanup.json'));
});

test('Bone cements category again shows both Synimed products in Russian and English',async()=>{
 const index=JSON.parse(await fs.readFile('dist/catalog-index.json','utf8'));
 const products=index.filter(p=>p.area==='bone-cements');
 assert.deepEqual(products.map(p=>p.slug).sort(),['synicem-bone-cements','synicem-vertebroplasty-cannula']);
 for(const prefix of ['', 'en/']){
  const html=await fs.readFile(`dist/${prefix}catalog/bone-cements/index.html`,'utf8');
  for(const p of products)assert.ok(html.includes(`href="/${prefix}catalog/synimed/${p.slug}/"`),p.slug);
 }
});
