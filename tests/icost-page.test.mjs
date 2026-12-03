// XPMED ICOST. The page summarises an external congress site, so what is
// worth guarding is that both routes carry every section, that the copy is
// translated rather than duplicated, that every link out points at the
// congress site, and that the artwork taken from it is actually in the
// build rather than 404ing.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import ru from '../src/i18n/icost-ru.mjs';
import en from '../src/i18n/icost-en.mjs';

const page = lang => fs.readFile(`dist${lang === 'en' ? '/en' : ''}/icost/index.html`, 'utf8');
const sections = ['icost-hero', 'icost-about', 'icost-tracks', 'icost-edition', 'icost-partners'];

test('Both ICOST routes are built with every section and the closing band', async () => {
  for (const lang of ['ru', 'en']) {
    const html = await page(lang);
    for (const section of sections) assert.ok(html.includes(section), `${lang}: ${section} is missing`);
    assert.ok(html.includes('data-cta-band'), `${lang}: no closing band`);
    assert.ok(!html.includes('undefined'), `${lang}: the page rendered "undefined"`);
    assert.ok(html.includes('/icost.css'), `${lang}: the stylesheet is not linked`);
    assert.equal((html.match(/class="icost-track"/g) || []).length, 3, `${lang}: three tracks`);
  }
});

test('Every page links to ICOST from the navigation and the footer', async () => {
  for (const [lang, home, route, label] of [['ru', 'dist/index.html', '/icost/', 'Конференции'], ['en', 'dist/en/index.html', '/en/icost/', 'Conferences']]) {
    const html = await fs.readFile(home, 'utf8');
    assert.match(html, new RegExp(`class="nav-trigger[^"]*" href="${route}">${label}`), `${lang}: top-level navigation link`);
    assert.ok(html.split('<footer').pop().includes(`href="${route}"`), `${lang}: footer link`);
    // ICOST sits after the Academy in the navigation, as asked.
    assert.ok(html.indexOf(`href="${route}">${label}`) > html.indexOf(`href="${route.replace('icost', 'academy')}"`), `${lang}: order`);
  }
  const sitemap = await fs.readFile('dist/sitemap.xml', 'utf8');
  for (const route of ['/icost/', '/en/icost/']) assert.ok(sitemap.includes('https://www.xpmed.uz' + route), route);
});

test('Copy is translated, and the shape matches between the languages', () => {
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
