// The conferences page: a hub header and one block per conference, ICOST
// being the only one so far. Worth guarding: both routes carry the hub and
// every section of each conference, the copy is translated rather than
// duplicated, every link out points at that conference's own site, the
// artwork is in the build rather than 404ing, and the old /icost/ address
// still leads here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import ruAll from '../src/i18n/conferences-ru.mjs';
import enAll from '../src/i18n/conferences-en.mjs';

const ru = ruAll.items[0];
const en = enAll.items[0];

const page = lang => fs.readFile(`dist${lang === 'en' ? '/en' : ''}/conferences/index.html`, 'utf8');
const sections = ['conference-intro', 'conference-hero', 'conference-about', 'conference-tracks', 'conference-edition', 'conference-partners'];

test('Both conference routes are built with every section and the closing band', async () => {
  for (const lang of ['ru', 'en']) {
    const html = await page(lang);
    for (const section of sections) assert.ok(html.includes(section), `${lang}: ${section} is missing`);
    assert.ok(html.includes('data-cta-band'), `${lang}: no closing band`);
    assert.ok(!html.includes('undefined'), `${lang}: the page rendered "undefined"`);
    assert.ok(html.includes('/conferences.css'), `${lang}: the stylesheet is not linked`);
    assert.equal((html.match(/class="conference-track"/g) || []).length, 3, `${lang}: three tracks`);
    // The hub header is the page's own; each conference is a section under it.
    assert.ok(html.includes(`<h1 id="conferences-title">`), `${lang}: no hub heading`);
    assert.ok(html.includes(`id="${ruAll.items[0].id}"`), `${lang}: the conference has no anchor`);
  }
});

test('Every page links to the conferences from the navigation and the footer', async () => {
  for (const [lang, home, route, label] of [['ru', 'dist/index.html', '/conferences/', 'Конференции'], ['en', 'dist/en/index.html', '/en/conferences/', 'Conferences']]) {
    const html = await fs.readFile(home, 'utf8');
    assert.match(html, new RegExp(`class="nav-trigger[^"]*" href="${route}">${label}`), `${lang}: top-level navigation link`);
    assert.ok(html.split('<footer').pop().includes(`href="${route}"`), `${lang}: footer link`);
    // ICOST sits after the Academy in the navigation, as asked.
    assert.ok(html.indexOf(`href="${route}">${label}`) > html.indexOf(`href="${route.replace('conferences', 'academy')}"`), `${lang}: order`);
  }
  const sitemap = await fs.readFile('dist/sitemap.xml', 'utf8');
  for (const route of ['/conferences/', '/en/conferences/']) assert.ok(sitemap.includes('https://www.xpmed.uz' + route), route);
  // The page moved; the address it moved from still has to lead here.
  for (const [from, to] of [['icost/', 'conferences/'], ['en/icost/', 'en/conferences/']]) {
    const stub = await fs.readFile(`dist/${from}index.html`, 'utf8');
    assert.match(stub, new RegExp(`url=/${to}`), `${from}: no redirect`);
    assert.match(stub, /name="robots" content="noindex/, `${from}: the stub should not be indexed`);
  }
  const vercel = JSON.parse(await fs.readFile('vercel.json', 'utf8'));
  for (const from of ['/icost', '/icost/', '/en/icost', '/en/icost/']) {
    const redirect = vercel.redirects.find(entry => entry.source === from);
    assert.ok(redirect?.permanent, `${from}: no permanent redirect in vercel.json`);
    assert.equal(redirect.destination, from.replace('icost', 'conferences'));
  }
  assert.ok(!sitemap.includes('/icost/'), 'the old address is still in the sitemap');
});

test('Copy is translated, and the shape matches between the languages', () => {
  assert.equal(ruAll.items.length, enAll.items.length);
  assert.notEqual(ruAll.hub.title, enAll.hub.title, 'the hub header was left untranslated');
  assert.equal(ru.tracks.items.length, 3);
  assert.deepEqual(en.tracks.items.map(t => t.id), ru.tracks.items.map(t => t.id));
  assert.deepEqual(en.about.points.length, ru.about.points.length);
  assert.deepEqual(en.edition.links.map(l => l.path), ru.edition.links.map(l => l.path));
  for (const [key, pair] of [['hero.subtitle', [ru.hero.subtitle, en.hero.subtitle]],
    ['about.intro', [ru.about.intro, en.about.intro]], ['cta.title', [ru.cta.title, en.cta.title]]]) {
    assert.notEqual(pair[0], pair[1], `${key} was left untranslated`);
    assert.ok(/[а-яё]/i.test(pair[0]), `${key} is not Russian`);
    assert.ok(!/[а-яё]/i.test(pair[1]), `${key} still has Russian in the English copy`);
  }
});

test('Links out go to the congress site, and the facts match what it says', async () => {
  for (const lang of ['ru', 'en']) {
    const html = await page(lang);
    assert.ok(html.includes('href="https://www.xpmed-icost.com" target="_blank" rel="noopener"'), `${lang}: hero link`);
    for (const path of ['/program', '/speakers', '/abstracts']) {
      assert.ok(html.includes(`href="https://www.xpmed-icost.com${path}" target="_blank" rel="noopener"`), `${lang}: ${path}`);
    }
    // Every external link opens in a new tab with noopener, none point at xpmed.uz pages.
    for (const match of html.matchAll(/<a[^>]+href="(https:\/\/www\.xpmed-icost\.com[^"]*)"([^>]*)>/g)) {
      assert.match(match[2], /target="_blank" rel="noopener"/, `${lang}: ${match[1]} is not a safe external link`);
    }
  }
  assert.equal(ru.edition.date, '1 мая 2026');
  assert.equal(en.edition.date, '1 May 2026');
  assert.ok(ru.edition.ordinal.startsWith('3'), 'the 2026 congress was the third');
});

test('The congress artwork is in the build', async () => {
  const html = await page('ru');
  const sources = [...html.matchAll(/<img[^>]+src="(\/images\/icost\/[^"]+)"/g)].map(m => m[1]);
  // hero, three tracks, the venue, and twelve partners twice over in the marquee.
  assert.equal(new Set(sources).size, 17, `expected 17 distinct files, found ${new Set(sources).size}`);
  for (const src of new Set(sources)) await fs.access('dist' + src);
});
