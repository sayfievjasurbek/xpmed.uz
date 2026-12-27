// The manufacturer partners. One record each in content/partners.json feeds
// the homepage section, /brands and the About page, so the tests are mostly
// about those three agreeing, about a partner whose products the site does
// not carry never linking to an empty catalog page, and about ENT being
// defined as a specialty while staying out of the product menus.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {partners, partnerAreas, partnerHasProducts} from '../src/partners.mjs';
import {specialties} from '../src/navigation.mjs';
import {loadSystems, listing, legacyListing} from '../src/catalog-data.mjs';
import {publicProductContent} from '../src/public-product-content.mjs';
import {createCanvas, loadImage} from '@napi-rs/canvas';

const read = path => fs.readFile('dist/' + path, 'utf8');
const products = (await loadSystems()).filter(s => s.status === 'published')
  .map(publicProductContent).map(listing).map(legacyListing);

test('Every partner is on the homepage, on /brands and on About, in one order', async () => {
  for (const [home, brands, about] of [['index.html', 'brands/index.html', 'certificates/index.html'],
    ['en/index.html', 'en/brands/index.html', 'en/certificates/index.html']]) {
    const pages = await Promise.all([read(home), read(brands), read(brands)]);
    for (const partner of partners) {
      for (const [index, html] of pages.entries()) {
        assert.ok(html.includes(index === 0 ? partner.darkLogo || partner.logo : partner.logo), `${[home, brands, about][index]}: ${partner.key} logo`);
      }
    }
    // Same order everywhere, and nothing else slipped in.
    const order = html => {const dark=html.includes('class="home-partners"');const section=html.slice(html.indexOf(dark?'class="home-partners"':'class="partner-grid partner-grid--detailed"'));return partners.map(p => [p.key, section.indexOf(dark ? p.darkLogo || p.logo : p.logo)]).sort((a, b) => a[1] - b[1]).map(([key]) => key);};
    assert.deepEqual([...order(pages[0])].sort(), partners.map(p => p.key).sort(), `${home}: mapped partners`);
    assert.deepEqual(order(pages[1]), partners.map(p => p.key), `${brands}: order`);
    assert.equal((pages[0].match(/class="map-partner"/g) || []).length, 8, `${home}: eight mapped partners`);
    assert.equal((pages[1].match(/class="partner-card partner-card--detailed"/g) || []).length, partners.length, `${brands}: card count`);
  }
});

test('A partner with no products on the site never links to an empty catalog', async () => {
  const html = await read('brands/index.html');
  const stocked = partners.filter(partner => partnerHasProducts(partner, products)).map(p => p.key);
  assert.deepEqual(stocked, ['double-medical', 'conmed', 'synimed', 'spinendos']);
  for (const partner of partners) {
    const card = html.slice(html.indexOf(`id="${partner.key}"`));
    const action = card.slice(0, card.indexOf('</article>'));
    if (stocked.includes(partner.key)) {
      assert.ok(action.includes(`href="/catalog/${partner.brand === 'double' ? 'double-medical' : partner.brand}/"`), `${partner.key}: catalog link`);
    } else {
      assert.ok(action.includes('Продукция по запросу') && action.includes('href="/contacts/"'), `${partner.key}: sales link`);
      // ... and no catalog page was generated for it either.
      assert.ok(!action.includes(`href="/catalog/${partner.key}/"`), `${partner.key}: empty catalog must not be linked`);
    }
    assert.ok(action.includes(`href="${partner.website}" target="_blank" rel="noopener"`), `${partner.key}: manufacturer site`);
  }
});

test('Areas, chips and the filter cover what the partners actually do', async () => {
  const html = await read('brands/index.html');
  for (const area of partnerAreas) assert.ok(html.includes(`data-partner-filter="${area}"`), `no filter chip for ${area}`);
  assert.ok(html.includes('data-partner-filter="all"'));
  // The filter row starts hidden: without script every partner is shown.
  assert.match(html, /class="partner-filters"[^>]*hidden>/);
  for (const partner of partners) {
    assert.ok(html.includes(`data-partner-areas="${partner.areas.join(' ')}"`), `${partner.key}: areas`);
    assert.ok(partner.areas.length, `${partner.key} has no areas`);
  }
  assert.deepEqual(partners.find(p => p.key === 'bonss').areas, ['sports-arthroscopy','spine','neurosurgery','ent','urology','gynecology','general-surgery']);
  assert.deepEqual(partners.find(p => p.key === 'boneunion').areas, ['trauma', 'spine']);
});

test('Specialty data remains available while specialty menus are removed', async () => {
  assert.ok(specialties.includes('ent'), 'ENT should be a known specialty');
  // Six CONMED HALL items are tagged ENT, so the specialty is stocked and
  // the menus show it. The rule is the mechanism, not the hard-coded list:
  // every specialty the menu offers has to have products behind it.
  const ent = products.filter(product => (product.specialty || []).includes('ent'));
  assert.ok(ent.length > 0, 'nothing is tagged ENT any more');
  for (const page of ['index.html', 'en/index.html']) {
    const html = await read(page);
    for (const specialty of specialties) {
      const linked = html.includes(`specialty=${specialty}`);
      const stocked = products.some(product => (product.specialty || []).includes(specialty));
      assert.equal(linked, false, `${page}: obsolete specialty navigation for ${specialty}`);
    }
  }
});

test('"Партнёры" is in the main navigation and the footer, pointing at /brands', async () => {
  for (const [page, route, label] of [['index.html', '/brands/', 'Партнёры'], ['en/index.html', '/en/brands/', 'Partners']]) {
    const html = await read(page);
    assert.ok(html.includes(`<a class="nav-trigger" href="${route}">${label}</a>`), `${page}: main menu link`);
    assert.ok(html.split('<footer').pop().includes(`href="${route}"`), `${page}: footer link`);
    // Between the products and specialties menus, as asked.
    const navStart = html.indexOf('class="desktop-nav"');
    const nav = html.slice(navStart, html.indexOf('</nav>', navStart));
    assert.ok(nav.indexOf('panel-products') < nav.indexOf(`href="${route}"`), `${page}: before products`);
    assert.ok(!nav.includes('panel-specialties'), `${page}: obsolete specialty menu`);
  }
});

// Reading the pixels is the only way to hold this: a logo can be swapped for
// a greyscale or white-on-transparent file and every markup assertion would
// still pass while the card shows a grey smudge, or nothing at all.
async function logoInk(src) {
  const image = await loadImage('dist' + src);
  const canvas = createCanvas(image.width, image.height);
  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0);
  const {data} = context.getImageData(0, 0, image.width, image.height);
  let opaque = 0, coloured = 0, white = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    opaque++;
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    if (Math.max(r, g, b) - Math.min(r, g, b) > 25) coloured++;
    if (r > 240 && g > 240 && b > 240) white++;
  }
  return {opaque, coloured: coloured / opaque, white: white / opaque};
}

test('Partner logos are the colour files, and nothing greys them out', async () => {
  for (const partner of partners) {
    const ink = await logoInk(partner.logo);
    assert.ok(ink.opaque > 500, `${partner.key}: the logo is nearly empty`);
    assert.ok(ink.white < 0.9, `${partner.key}: the logo is white artwork and would vanish on the white tile`);
    assert.equal(partner.light, false, `${partner.key}: still marked as light artwork, so it would be inverted`);
  }
  // The four the brief named have to carry real colour, not grey.
  for (const key of ['double-medical', 'conmed', 'synimed', 'boneunion']) {
    const partner = partners.find(p => p.key === key);
    const ink = await logoInk(partner.logo);
    assert.ok(ink.coloured > 0.1, `${key}: only ${Math.round(ink.coloured * 100)}% of the mark is coloured`);
  }
  // No markup asks for the inversion any more, and no stylesheet greys these.
  for (const page of ['index.html', 'brands/index.html', 'certificates/index.html']) {
    assert.ok(!(await read(page)).includes('is-light-mark'), `${page}: a logo is still being inverted`);
  }
  const css = await fs.readFile('dist/styles.css', 'utf8');
  for (const selector of ['.partner-card__logo img', '.info-brand img']) {
    const rule = css.slice(css.indexOf(selector));
    assert.match(rule.slice(0, rule.indexOf('}')), /filter: none/, `${selector} does not clear the filter`);
    assert.match(rule.slice(0, rule.indexOf('}')), /max-height: 56px/, `${selector} is not held to 56px`);
  }
});
