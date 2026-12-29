import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import ru from '../src/i18n/ru.mjs';
import en from '../src/i18n/en.mjs';
import {escape} from '../src/html.mjs';

test('Bilingual homepage has poster-first video, exact mission paragraphs, and eight approved figures',async()=>{
 for(const [lang,t]of [['ru',ru],['en',en]]){
  const html=await readFile(`dist/${lang==='en'?'en/':''}index.html`,'utf8');
  assert.ok(html.includes(`<h1 id="hero-title" aria-label="${escape(t.homepage.hero.title)}">`));
  assert.match(html, /<video[^>]*muted autoplay loop playsinline[^>]*preload="none"[^>]*poster="\/home\/hero\/hero-xpmed-poster.jpg"/);
  assert.match(html,/data-mobile-src="\/home\/hero\/hero-xpmed-mobile.mp4"/);
  assert.doesNotMatch(html,/<source src=/);
  const mission=html.match(/<section class="section home-mission"[\s\S]*?<\/section>/)?.[0]||'';
  assert.ok(mission.includes(`<h2>${escape(t.homepage.mission.title)}</h2>`));
  assert.ok(mission.includes(escape(t.homepage.mission.eyebrow)));
  for(const copy of [t.homepage.mission.description,t.homepage.mission.education])assert.ok(mission.includes(`<p>${escape(copy)}</p>`));
  assert.deepEqual([...html.matchAll(/data-home-count="(\d+)"/g)].map(m=>Number(m[1])),[10,8,100,300,7000,3000,50,200]);
  assert.equal((html.match(/class="number-tile"/g)||[]).length,8);
  assert.ok(html.includes('aria-label="7 000+"'));
  for(const label of t.homepage.stats)assert.ok(html.includes(escape(label)));
 }
 await stat('dist/home/hero/hero-xpmed-poster.jpg');
});

test('Map includes eight partner connections, the five countries, and a mobile list',async()=>{
 for(const prefix of ['', 'en/']){
  const html=await readFile(`dist/${prefix}index.html`,'utf8');
  assert.equal((html.match(/class="map-partner"/g)||[]).length,8);
  assert.equal((html.match(/class="map-connection"/g)||[]).length,8);
  for(const name of ['Double Medical','Xishan','BONSS','Boneunion Medical','BNS','CONMED','Synimed','SPINENDOS'])assert.ok(html.includes(`alt="${name}"`));
  assert.match(html,/map-pin--home/);
 }
 const css=await readFile('dist/homepage.css','utf8');
 assert.match(css,/@media \(prefers-reduced-motion: reduce\)/);
 assert.match(css,/\.map-partners \{ display: grid/);
 assert.match(css,/grid-template-columns: repeat\(4,minmax\(0,1fr\)\)/);
 const js=await readFile('dist/home.js','utf8');
 assert.doesNotMatch(js,/testimonials\.addEventListener/);
 assert.match(js,/counterObserver\.unobserve\(target\)/);
 assert.match(js,/mapObserver\.disconnect\(\)/);
});

test('Old company figures have been removed from About and Academy',async()=>{
 for(const lang of ['', 'en/'])for(const page of ['certificates','academy']){
  const html=await readFile(`dist/${lang}${page}/index.html`,'utf8');
  assert.doesNotMatch(html,/>8\+<|>500\+<|>7000\+<|8\+ years|8\+ лет/);
 }
});
