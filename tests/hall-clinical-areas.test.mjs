import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadSystems,listing,legacyListing} from '../src/catalog-data.mjs';
import {classifySystem,clinicalAreas} from '../src/clinical-taxonomy.mjs';
import {productAreas,inArea,selectCatalog} from '../src/catalog-engine.js';
import {hallAreaAssignments} from '../src/hall-clinical-areas.mjs';
const systems=(await loadSystems()).filter(s=>s.category==='hall-powered-instruments');
const expected={
 'hall-e-burs':['spine','neurosurgery','ent'],
 'hall-e9000-system':['spine','neurosurgery','ent'],
 'hall-e9005-ent-shaver-blades':['ent'],
 'hall-osteon-burs':['ent'],
 'hall-osteon':['ent'],
 'hall-sternum-saw-blades':['general-surgery'],
 'hall-sternum-saws':['general-surgery'],
 'hall-ultrapower-burs':['spine','neurosurgery','ent'],
};
test('The eight previously unplaced HALL products follow the contents-page indications',()=>{
 for(const [slug,areas]of Object.entries(expected))assert.deepEqual(classifySystem(systems.find(s=>s.slug===slug)).areas,areas,slug);
 assert.equal(systems.length,30);assert.equal(Object.keys(hallAreaAssignments).length,30);
 for(const system of systems){const t=classifySystem(system);assert.equal(t.area,t.areas[0]);assert.equal(t.areas.length,new Set(t.areas).size);for(const area of t.areas)assert.ok(clinicalAreas[area].subcategories.includes(t.subcategory),system.slug+'/'+area);}
});
test('Arthroplasty blades and shared equipment have primary Trauma and reviewed secondary areas',()=>{
 for(const slug of ['hall-pro-blades','hall-intrex-blade-system','hall-m-class-blades','hall-classic-blades','hall-large-bone-knee-blades','hall-stryker-compatible-replacement-blades','hall-large-bone-oscillating-blades','hall-large-bone-reciprocating-blades'])assert.deepEqual(hallAreaAssignments[slug],['trauma','joint-replacement']);
 for(const slug of ['hall-batteries-and-accessories','hall-electric-consoles-and-accessories'])assert.deepEqual(hallAreaAssignments[slug],['trauma','joint-replacement','spine','neurosurgery','ent','general-surgery']);
});
test('Memberships survive both catalog adapters and browser filtering counts each product once',()=>{
 const products=systems.map(listing).map(legacyListing);
 const tiles=products.map(p=>({name:p.name_en,keywords:'',facets:{area:productAreas(p),subcategory:[p.taxonomySubcategory],brand:[p.brand],type:[p.productType],specialty:p.specialty}}));
 const ent=selectCatalog(tiles,{filters:{area:['ent']}});assert.equal(ent.total,8);assert.equal(ent.counts.area.get('ent'),8);
 const union=selectCatalog(tiles,{filters:{area:['ent','neurosurgery']}});assert.equal(union.total,8);
 assert.equal(new Set(union.matches).size,union.total);
 assert.equal(products.filter(p=>inArea(p,'neurosurgery')).length,5);
});
test('RU/EN primary and secondary area pages contain the placed HALL products and full catalog stays at 810',async()=>{
 const index=JSON.parse(await readFile('dist/catalog-index.json','utf8'));assert.equal(index.length,810);
 for(const prefix of ['', '/en'])for(const [slug,areas]of Object.entries(expected))for(const area of areas){
  const base='dist'+prefix+'/catalog/'+area+'/';
  const html=await readFile(base+'index.html','utf8');let fragment='';try{fragment=await readFile(base+'catalog-products.html','utf8');}catch(error){if(error.code!=='ENOENT')throw error;}
  assert.ok((html+fragment).includes(prefix+'/catalog/conmed/'+slug+'/'),area+'/'+slug);
 }
 for(const area of ['neurosurgery','ent']){const html=await readFile('dist/catalog/'+area+'/index.html','utf8');assert.ok(html.includes('id="catalog-products"'));assert.ok(html.includes('src="/catalog.js"'));}
});
