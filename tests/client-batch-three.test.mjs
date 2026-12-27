import {escape} from '../src/html.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {areaKeys,areaManufacturers,classifySystem} from '../src/clinical-taxonomy.mjs';
import {areaIcon,areaIconPaths} from '../src/area-icons.mjs';
import {certificateCategories} from '../src/certificate-categories.mjs';
import {loadAboutData} from '../src/about-sections.mjs';
import {loadSystems} from '../src/catalog-data.mjs';
const read=p=>readFile('dist/'+p,'utf8');

test('The eleven clinical areas retain the exact approved order and manufacturer memberships',()=>{
 assert.deepEqual(areaKeys,['trauma','joint-replacement','sports-arthroscopy','spine','neurosurgery','ent','urology','gynecology','general-surgery','pain-management','bone-cements']);
 assert.deepEqual(Object.values(areaManufacturers),[['double','boneunion','conmed'],['double','synimed','conmed'],['conmed','double','bonss','xishan'],['double','spinendos','bonss','xishan','boneunion','synimed','conmed'],['double','xishan','bns','synimed','bonss','conmed'],['bonss','conmed'],['bonss'],['bonss'],['conmed','xishan','bonss'],['bns'],['synimed']]);
 assert.deepEqual(Object.keys(areaIconPaths),areaKeys);
 for(const area of areaKeys){const svg=areaIcon(area);assert.match(svg,/viewBox="0 0 24 24"/);assert.match(svg,/stroke="currentColor" stroke-width="1.5"/);assert.match(svg,/stroke-linecap="round"/);assert.ok(areaIconPaths[area].length>35);}
});

test('Empty clinical areas show their manufacturers and contact actions without catalog grids or filter scripts',async()=>{
 for(const prefix of ['', 'en/'])for(const area of ['urology','gynecology','pain-management']){
  const html=await read(prefix+'catalog/'+area+'/index.html');
  assert.ok(html.includes(prefix?'Products on request':'Продукция по запросу'));
  assert.match(html,/data-open="contact-dialog"/);assert.ok(!html.includes('id="catalog-products"'));assert.ok(!html.includes('src="/catalog.js"'));
  for(const brand of areaManufacturers[area])assert.ok(html.toLowerCase().includes(brand==='double'?'double medical':brand));
 }
});

test('Visualization and HALL classifications use indications, including the resolved HALL placements',async()=>{
 const systems=await loadSystems();const lookup=slug=>classifySystem(systems.find(s=>s.slug===slug));
 assert.equal(lookup('conmed-arthroscopes').area,'sports-arthroscopy');assert.equal(lookup('cannulas').area,'sports-arthroscopy');
 assert.equal(lookup('camera-systems').area,'general-surgery');assert.equal(lookup('hd-laparoscopes').area,'general-surgery');
 assert.deepEqual(lookup('hall-large-bone-knee-blades').areas,['trauma','joint-replacement']);assert.equal(lookup('hall-pin-and-wire-drivers').area,'trauma');
 assert.equal(systems.filter(s=>!classifySystem(s).area).length,0);
});

test('The bilingual certificate library places all three existing documents in category 02 and preserves the viewer',async()=>{
 for(const prefix of ['', 'en/']){
  const html=await read(prefix+'certificates/index.html');
  assert.equal((html.match(/class="certificate-category section"/g)||[]).length,6);
  assert.equal((html.match(/class="certificate-card"/g)||[]).length,13);
  const registration=html.slice(html.indexOf('id="uzbekistan-registration"'),html.indexOf('id="iso"'));
  assert.equal((registration.match(/data-open-pdf=/g)||[]).length,3);
  for(const category of certificateCategories)assert.ok(html.includes(escape(category[prefix?'en':'ru'])));
  assert.equal((html.match(/class="certificate-request"/g)||[]).length,2);
 }
});

test('A new certificate needs only its JSON and image, with no Ministry-specific metadata',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'xpmed-certificate-'));
 try{
  await mkdir(path.join(root,'certificates'));await writeFile(path.join(root,'clients.json'),'[]');
  const file=path.join(root,'certificates','example-iso.json');
  const record={id:'example-iso',category:'iso',brand:'bns',number:'TEST-ISO',title:{ru:'Тестовый документ',en:'Test document'},image:'example-iso.png'};
  await writeFile(file,JSON.stringify(record));const {certificates}=await loadAboutData(root);
  assert.equal(certificates[0].image,'/images/certificates/example-iso.png');assert.equal(certificates[0].holder.en,'BNS');
  await writeFile(file,JSON.stringify({...record,category:'unreviewed'}));await assert.rejects(loadAboutData(root),/unknown category/);
  await writeFile(file,JSON.stringify({...record,image:'../../escape.png'}));await assert.rejects(loadAboutData(root),/safe local image/);
 }finally{await rm(root,{recursive:true,force:true});}
});

test('Retired About and clinical-area URLs have direct 301 destinations in both languages',async()=>{
 const rules=await read('_redirects');const sitemap=await read('sitemap.xml');
 for(const pre of ['', '/en']){
  assert.ok(rules.includes(`${pre}/about/ ${pre}/ 301`));
  assert.ok(rules.includes(`${pre}/catalog/powered-instruments/ ${pre}/catalog/trauma/ 301`));
  assert.ok(rules.includes(`${pre}/catalog/endoscopy-visualization/ ${pre}/catalog/general-surgery/ 301`));
  assert.ok(rules.includes(`${pre}/catalog/endoscopy-visualization/scopes/ ${pre}/catalog/sports-arthroscopy/scopes/ 301`));
  assert.ok(!sitemap.includes('https://www.xpmed.uz'+pre+'/about/</loc>'));
  assert.ok(sitemap.includes('https://www.xpmed.uz'+pre+'/certificates/</loc>'));
 }
});
