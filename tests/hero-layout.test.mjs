import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import ru from '../src/i18n/ru.mjs';import en from '../src/i18n/en.mjs';
import {escape} from '../src/html.mjs';

test('Bilingual hero has accessible word spans, exact supporting copy, working links and bottom controls',async()=>{
 for(const [lang,t]of [['ru',ru],['en',en]]){
  const prefix=lang==='en'?'/en':'';
  const html=await fs.readFile(`dist${prefix}/index.html`,'utf8');
  const hero=html.slice(html.indexOf('<section class="home-hero"'),html.indexOf('<section class="section home-mission"'));
  assert.match(hero,/class="container hero-content"/);
  assert.ok(hero.includes('XPMED MEDICAL COMPANY'));
  assert.ok(hero.includes(`aria-label="${escape(t.homepage.hero.title)}"`));
  const words=[...hero.matchAll(/class="hero-word(?: hero-word--accent)?"[^>]*>(.*?)<\/span>/g)].map(m=>m[1]);
  assert.equal(words.join(' '),t.homepage.hero.title);
  assert.ok(hero.includes(`class="hero-word hero-word--accent" style="--word-index:${words.length-1}" aria-hidden="true">${lang==='ru'?'будущее':'Future'}</span>`));
  assert.ok(hero.includes(escape(t.homepage.hero.description)));
  assert.match(hero,new RegExp(`class="hero-button hero-button--primary" href="${prefix}/catalog/"`));
  assert.match(hero,new RegExp(`class="hero-button hero-button--outline" href="${prefix}/brands/"`));
  const bar=hero.slice(hero.indexOf('class="hero-bottom-bar"'));
  for(const fact of t.homepage.hero.facts)assert.ok(bar.includes(fact));
  assert.equal((bar.match(/data-hero-step=/g)||[]).length,4);
  assert.ok(bar.includes('data-hero-pause'));
  assert.match(hero,/class="hero-scroll" aria-hidden="true"/);
 }
});

test('The active sequence has no implant/plate shot and retains all four silent clips',async()=>{
 const clips=JSON.parse(await fs.readFile('content/home/hero/clips.json','utf8'));
 assert.equal(clips.length,4);
 assert.equal(clips[1].src,'/home/hero/02-or-lights.mp4');
 assert.ok(clips.every(c=>!c.src.includes('implant')&&!c.src.includes('plate')));
 const source=await fs.readFile('scripts/hero-render/scene.html','utf8');
 assert.doesNotMatch(source,/new THREE\.ExtrudeGeometry\(plate/);
 await assert.rejects(fs.access('dist/home/hero/02-titanium-implant.mp4'));
});
