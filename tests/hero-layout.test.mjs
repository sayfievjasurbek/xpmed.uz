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
  assert.doesNotMatch(bar,/hero-facts|10 лет опыта|10 years of experience/);
  assert.equal((bar.match(/data-hero-step=/g)||[]).length,1);
  assert.ok(bar.includes('data-hero-pause'));
  assert.match(hero,/class="hero-scroll" aria-hidden="true"/);
 }
});

test('The hero keeps the requested horizontal navy gradient and cover crop',async()=>{
 const css=await fs.readFile('dist/homepage.css','utf8');
 assert.ok(css.includes('linear-gradient(90deg, rgba(0,20,27,.85) 0%, rgba(0,20,27,.6) 35%, rgba(0,20,27,0) 65%)'));
 assert.match(css,/object-fit: cover/);
});
