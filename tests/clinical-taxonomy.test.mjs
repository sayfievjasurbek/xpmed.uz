import {productAreas} from '../src/catalog-engine.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {loadSystems,systemRoute} from '../src/catalog-data.mjs';
import {areaKeys,areaRoute,classifySystem,clinicalAreas} from '../src/clinical-taxonomy.mjs';

const systems=(await loadSystems()).filter(system=>system.status==='published');

test('Every published system belongs to one or more of eleven clinical areas, a subcategory and a product type',()=>{
  assert.equal(areaKeys.length,11);
  for(const system of systems){
    const taxonomy=classifySystem(system);
    assert(areaKeys.includes(taxonomy.area),system.slug);
    assert(clinicalAreas[taxonomy.area].subcategories.includes(taxonomy.subcategory),system.slug);
    assert(['implants','instruments','equipment'].includes(taxonomy.type),system.slug);
  }
  assert.equal(systems.length,810);
});

test('Area, subcategory and brand pages are bilingual and use clean routes',async()=>{
  for(const lang of ['ru','en'])for(const area of areaKeys){
    await fs.access('dist'+areaRoute(lang,area)+'index.html');
    for(const subcategory of clinicalAreas[area].subcategories){
      const count=systems.filter(system=>{const taxonomy=classifySystem(system);return productAreas(taxonomy).includes(area)&&taxonomy.subcategory===subcategory}).length;
      if(count)await fs.access('dist'+areaRoute(lang,area,subcategory)+'index.html');
    }
  }
  for(const path of ['dist/brands/index.html','dist/en/brands/index.html'])await fs.access(path);
});

test('Mega-menu is area-led, counted and product breadcrumbs follow the taxonomy',async()=>{
  for(const [lang,prefix] of [['ru','dist'],['en','dist/en']]){
    const home=await fs.readFile(prefix+'/index.html','utf8');
    assert.equal((home.match(/role="tab" aria-controls="area-panel-/g)||[]).length,11);
    assert.equal((home.match(/class="area-menu__header"/g)||[]).length,11);
    assert(home.includes(lang==='ru'?'Продукция по запросу':'Products on request'));
    assert(home.includes((lang==='ru'?'Каталоги PDF':'PDF catalogs')));
    assert(home.includes((lang==='ru'?'Бренды':'Brands')));
    const product=systems.find(system=>system.slug==='cynthia-knee-system');
    const html=await fs.readFile('dist'+systemRoute(product,lang)+'index.html','utf8');
    const taxonomy=classifySystem(product);
    assert(html.includes(areaRoute(lang,taxonomy.area)));
    assert(html.includes(areaRoute(lang,taxonomy.area,taxonomy.subcategory)));
  }
});

test('Legacy category query URLs have permanent redirects to the clinical areas',async()=>{
  const redirects=await fs.readFile('dist/_redirects','utf8');
  for(const [legacy,area] of [['trauma-implants','trauma'],['spine-implants','spine'],['shoulder-arthroscopy','sports-arthroscopy'],['hall-powered-instruments','trauma']]){
    assert(redirects.includes(`/catalog/?category=${legacy} /catalog/${area}/ 301`));
    assert(redirects.includes(`/en/catalog/?category=${legacy} /en/catalog/${area}/ 301`));
  }
});

test('All bilingual area pages have real descriptions and complete implant-first pagination',async()=>{
 const {subcategoryRank}=await import('../src/clinical-taxonomy.mjs');
 for(const lang of ['ru','en'])for(const area of areaKeys){
  const base='dist'+areaRoute(lang,area);
  const html=await fs.readFile(base+'index.html','utf8');
  const description=clinicalAreas[area].description[lang];
  assert.ok(description.length>clinicalAreas[area].label[lang].length+15);
  assert.ok(html.includes(description),`${lang}/${area}: missing description`);
  const groupRanks=clinicalAreas[area].subcategories.map(subcategoryRank);
  assert.deepEqual(groupRanks,[...groupRanks].sort(),area+' subgroup order');
  let rest='';try{rest=await fs.readFile(base+'catalog-products.html','utf8');}catch(e){if(e.code!=='ENOENT')throw e;}
  const tiles=[...(html+rest).matchAll(/<article class="product-tile"([\s\S]*?)<\/article>/g)].map(m=>m[1]);
  const members=systems.filter(s=>productAreas(classifySystem(s)).includes(area));
  assert.equal(tiles.length,members.length,area+' tile count');
  const urls=tiles.map(t=>t.match(/class="product-tile__link"/)&&t.match(/<a href="([^"]+)"/)[1]);
  assert.equal(new Set(urls).size,members.length,area+' no pagination duplicates');
  for(const s of members)assert.ok(urls.includes(systemRoute(s,lang)),area+'/'+s.slug);
  const ranks=tiles.map(t=>{
   const sub=t.match(/data-subcategory="([^"]*)"/)[1],type=t.match(/data-type="([^"]*)"/)[1];
   return subcategoryRank(sub)===2?2:type==='implants'?0:type==='equipment'?2:1;
  });
  assert.deepEqual(ranks,[...ranks].sort(),area+' product order');
 }
});
