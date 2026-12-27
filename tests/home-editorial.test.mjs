import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,mkdir,writeFile,rm,access} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {editorialToday,splitEvents,publishedItems} from '../src/editorial-engine.js';
import {loadEditorialData,editorialLink,copyInnovationAssets} from '../src/editorial-data.mjs';
import {renderInnovations,renderUpcomingEvents,renderEventsPage} from '../src/editorial-sections.mjs';
import {renderLocalEditorialPreview} from '../src/local-editorial-preview.mjs';
const event=(id,start,end=start)=>({id,startDate:start,endDate:end,title:{ru:'Событие '+id,en:'Event '+id},city:{ru:'Ташкент',en:'Tashkent'},venue:{ru:'Площадка',en:'Venue'},type:'course',link:'/academy/'});

test('Published innovations have official provenance; drafts and example events remain preview-only',async()=>{
 const production=await loadEditorialData(),preview=await loadEditorialData({includeDrafts:true});
 assert.equal(production.innovations.length,3);assert.equal(production.events.length,0);assert.equal(production.preview,false);
 assert.equal(preview.innovations.length,4);assert.equal(preview.events.length,1);
 assert.ok(production.innovations.every(i=>!i.draft&&i.sourceUrl.startsWith('https://www.double-medical.com/')));assert.equal(preview.innovations.filter(i=>i.draft).length,1);assert.ok(preview.events.every(i=>i.draft));
 assert.deepEqual(publishedItems([{id:'draft',draft:true},{id:'live',draft:false}]).map(i=>i.id),['live']);
});
test('Production homepages publish verified innovations and omit draft events; /events has bilingual empty states',async()=>{
 for(const prefix of ['', '/en']){
  const home=await readFile('dist'+prefix+'/index.html','utf8'),page=await readFile('dist'+prefix+'/events/index.html','utf8');
  assert.ok(home.includes('class="home-innovations'));assert.ok(!home.includes('class="home-events'));
  assert.ok(home.includes('data-innovation-id="robot-assisted-surgery"'));assert.ok(!home.includes('data-innovation-id="3d-acetabular-cup"'));assert.equal((home.match(/data-innovation-id=/g)||[]).length,3);assert.ok(home.includes('class="innovation-card__more" data-open="contact-dialog"'));assert.ok(!page.includes('icost-example'));
  assert.ok(page.includes(prefix?'New events will be announced soon':'Новые события скоро будут объявлены'));
  assert.ok(page.includes(prefix?'Past events':'Прошедшие события'));assert.ok(!page.includes('src="/catalog.js"'));
  assert.ok(!page.includes('content="noindex,nofollow"'));assert.ok(!page.includes('undefined'));
  assert.ok(page.includes(prefix?'/events/" lang="ru"':'/en/events/" lang="en"'));
 }
 await assert.rejects(access('dist/editorial/innovations/robot-assisted-surgery.svg'));
 const sitemap=await readFile('dist/sitemap.xml','utf8');assert.ok(sitemap.includes('https://www.xpmed.uz/events/'));assert.ok(sitemap.includes('https://www.xpmed.uz/en/events/'));
});
test('Local RU/EN preview contains labelled placeholders in the requested homepage positions',async()=>{
 for(const route of ['/','/en/']){
  const html=await renderLocalEditorialPreview(route);
  assert.equal((html.match(/data-innovation-id=/g)||[]).length,4);assert.equal((html.match(/data-event-id=/g)||[]).length,1);
  assert.ok(html.indexOf('home-mission')<html.indexOf('home-innovations'));assert.ok(html.indexOf('home-innovations')<html.indexOf('home-numbers'));
  assert.ok(html.indexOf('class="home-events')<html.indexOf('class="home-partners'));
  assert.ok(html.includes('content="noindex,nofollow"'));assert.ok(html.includes(route==='/en/'?'Draft · placeholder':'Черновик · пример'));
  assert.ok(html.includes(route==='/en/'?'/en/conferences/#icost':'/conferences/#icost'));
 }
});
test('Event selection uses inclusive end dates and Tashkent midnight, with stable next-four order',()=>{
 assert.equal(editorialToday(new Date('2027-01-01T18:59:59Z')),'2027-01-01');assert.equal(editorialToday(new Date('2027-01-01T19:00:00Z')),'2027-01-02');
 const events=[event('old','2026-12-01'),event('ongoing','2026-12-31','2027-01-02'),event('c','2027-01-05'),event('b','2027-01-04'),event('a','2027-01-03'),event('d','2027-01-06')];
 const {upcoming,past}=splitEvents(events,'2027-01-02');assert.deepEqual(upcoming.slice(0,4).map(e=>e.id),['ongoing','a','b','c']);assert.deepEqual(past.map(e=>e.id),['old']);
 assert.ok(splitEvents(events,'2027-01-03').past.some(e=>e.id==='ongoing'));
 const html=renderUpcomingEvents('en',events,'2027-01-02');assert.equal((html.match(/data-event-row/g)||[]).length,5);assert.equal((html.match(/ hidden/g)||[]).length,1);
 assert.equal(renderUpcomingEvents('ru',[event('old','2020-01-01')],'2027-01-01'),'');
 const page=renderEventsPage('en',events,'2027-01-02');assert.ok(page.includes('data-events-past'));assert.ok(page.includes('Event old'));
});
test('Innovation selection prioritizes the featured item, caps at four and escapes supplied content',async()=>{
 const {innovations}=await loadEditorialData({includeDrafts:true});const list=innovations.map((i,n)=>({...i,id:'slot-'+n,featured:n===2,name:{ru:'<unsafe>',en:'<unsafe>'}}));
 list.push({...list[0],id:'fifth'});const html=renderInnovations('en',list);
 assert.equal((html.match(/data-innovation-id=/g)||[]).length,4);assert.ok(html.indexOf('slot-2')<html.indexOf('slot-0'));assert.ok(html.includes('&lt;unsafe&gt;'));assert.ok(!html.includes('<unsafe>'));
 assert.equal(renderInnovations('en',[]),'');
});
test('Content validation rejects bad dates and unsafe links, and local images are build-copyable',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'xpmed-editorial-'));
 try{
  await mkdir(path.join(root,'events'));await mkdir(path.join(root,'innovations/images'),{recursive:true});
  const source=path.join(root,'events/example.json'),valid={...event('example','2027-05-01'),draft:false};
  await writeFile(source,JSON.stringify({...valid,endDate:'2027-02-31'}));await assert.rejects(loadEditorialData({root}),/invalid event dates/);
  await writeFile(source,JSON.stringify({...valid,link:'javascript:alert(1)'}));await assert.rejects(loadEditorialData({root}),/unsafe link/);
  await writeFile(source,JSON.stringify(valid));assert.equal((await loadEditorialData({root})).events.length,1);
  assert.equal(editorialLink('//evil.test/'),false);assert.equal(editorialLink('/\\evil'),false);assert.equal(editorialLink('https://example.com/course'),true);
  const image='/editorial/innovations/test.svg',svg='<svg xmlns="http://www.w3.org/2000/svg"/>';
  await writeFile(path.join(root,'innovations/images/test.svg'),svg);await mkdir(path.join(root,'output'));
  await copyInnovationAssets([{image}],new URL('file://'+root+'/output/'),root);assert.equal(await readFile(path.join(root,'output'+image),'utf8'),svg);
 }finally{await rm(root,{recursive:true,force:true});}
});
