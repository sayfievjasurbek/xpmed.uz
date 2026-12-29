import {numberIcon} from './number-icons.mjs';
import {mediaDimensions} from './media-presentation.mjs';
import {renderInnovations,renderUpcomingEvents} from './editorial-sections.mjs';
import {inArea,productAreas} from './catalog-engine.js';
import {areaIcon} from './area-icons.mjs';
import {renderClients} from './about-sections.mjs';
import {areaManufacturers,manufacturerName,onRequest} from './clinical-taxonomy.mjs';
import {CONTACT_DIALOG_ID} from './contact-panel.mjs';
import { brandCatalogRoute, catalogRoute, destination, contact } from './navigation.mjs';
import { icon } from './icons.mjs';
import { escape } from './html.mjs';
import { areaKeys, areaRoute, productCount, taxonomyLabel } from './clinical-taxonomy.mjs';
import { orderedBrands } from './site-settings.mjs';
import { brandName } from './i18n/discovery.mjs';
import { brandMarks } from './brand-media.mjs';
import {renderPartnerMap} from './partner-map.mjs';

import {existsSync, readFileSync} from 'node:fs';

const assets = '/assets/home/';
const heroMedia = '/home/hero/';
const requestAreaImages = JSON.parse(readFileSync(new URL('../content/home/area-images.json', import.meta.url), 'utf8'));

const artworkCache = new Map();
function sharpArtwork(src, dimensions) {
  dimensions=mediaDimensions(src)||dimensions;
  if (artworkCache.has(src)) return artworkCache.get(src);
  let best = {src, ...dimensions};
  const png = src.replace(/\.webp$/, '.png');
  const file = new URL('../public' + png, import.meta.url);
  if (png !== src && existsSync(file)) {
    const bytes = readFileSync(file);
    if (bytes.length >= 24 && bytes.subarray(1, 4).toString() === 'PNG') {
      const width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20);
      if (width * height > (dimensions.width || 0) * (dimensions.height || 0)) best = {src: png, width, height};
    }
  }
  artworkCache.set(src, best);
  return best;
}

// The product chosen to represent each clinical area: the sharpest, most
// recognisable item rather than the first in the list. Reviewed choices can
// be smaller than the fallback threshold; real dimensions cap their display.
const MIN_TILE_IMAGE_WIDTH = 800;
const areaShowcase = {
  'joint-replacement': ['cynthia-knee-system', 'hall-electric-consoles-and-accessories'],
  trauma: ['distal-radius-locking-plate-ii-twin-hole', 'hall-micropower-plus'],
  spine: ['hobbit-spine-system', 'hall-e9000-system', 'working-tubes'],
  'sports-arthroscopy': ['anchor-3-3mm-poplok-single-strand-2-hifi', 'knee-repair-and-reconstruction-system'],
  neurosurgery: 'hall-e9000-system',
  ent: 'hall-e9000-system',
  'general-surgery': 'airseal-intelligent-flow-system',
  'bone-cements': 'synicem-bone-cements',
};

// The manufacturer behind each area, named on the tile. The catalogue's full
// legal names are too long for one line, so the tile uses the trading name.
const shortBrand = {'double-medical': 'Double Medical', double: 'Double Medical'};
const tileBrands = members => orderedBrands(members.map(p => p.brand)
  .filter(brand => brand && !['unassigned', 'unspecified'].includes(brand)))
  .map(brand => shortBrand[brand] || brandName(brand));

// The brands with a tab of their own. Everything else is behind "Другие",
// so adding a brand to the row is one edit here.
const PRIMARY_BRAND_TABS = ['double', 'conmed', 'synimed', 'spinendos'];
const ALL_BRANDS = 'all';
const brandLabel = brand => shortBrand[brand] || brandName(brand);
const productBrands = products => orderedBrands(products.map(p => p.brand)
  .filter(brand => brand && !['unassigned', 'unspecified'].includes(brand)));

function areaArtwork(area, products) {
  const members = products.filter(product => inArea(product,area) && product.slug !== 'distal-femoral-locking-plate-instrument-set');
  const size = product => product.imageDimensions?.[product.image] || {};
  const choices = [areaShowcase[area]].flat();
  const curated = choices.map(slug => members.find(product => product.slug === slug)).find(Boolean);
  const widest = members
    .filter(product => product.imageType === 'cutout' && (size(product).width || 0) >= MIN_TILE_IMAGE_WIDTH)
    .sort((a, b) => (size(b).width * size(b).height) - (size(a).width * size(a).height));
  const pick = (curated || widest[0])
    || [...members].sort((a, b) => (size(b).width || 0) - (size(a).width || 0))[0];
  if (!pick?.image) return null;
  const {width = 0, height = 0} = size(pick);
  const artwork = sharpArtwork(pick.image, {width, height});
  return {...artwork, soft: artwork.width < MIN_TILE_IMAGE_WIDTH};
}

const textLink = (href, label) => `<a class="text-link" href="${escape(href)}">${escape(label)}${icon('circleArrow')}</a>`;
const textLinkDialog = (dialog, label) => `<button class="text-link" type="button" data-open="${dialog}" aria-haspopup="dialog">${escape(label)}${icon('circleArrow')}</button>`;

export function renderHomepage(lang, t, products,siteData={}) {
  const copy = t.homepage;
  const certificateUrl = destination('certificates',lang);

  // One grid per brand plus the "all brands" grid. They are all rendered and
  // only one is shown: swapping a hidden grid in costs nothing, the images
  // below the fold are lazy anyway, and the page still works without
  // JavaScript because the brand bar is hidden until the script unhides it.
  const brands = productBrands(products);
  const brandTiles = (brand) => {
    const scope = brand === ALL_BRANDS ? products : products.filter(product => product.brand === brand);
    return areaKeys
      .filter(area => brand===ALL_BRANDS || areaManufacturers[area].includes(brand) || scope.some(product => inArea(product,area)))
      .map((area, index) => {
        const members = scope.filter(product => inArea(product,area));
        const requestImage = requestAreaImages[area];
        const art = areaArtwork(area, scope) || (!members.length && requestImage && (brand === ALL_BRANDS || brand === requestImage.brand)
          ? {src: requestImage.image, width: requestImage.width, height: requestImage.height} : null);
        const names = brand === ALL_BRANDS ? areaManufacturers[area].map(manufacturerName) : [];
        const shown = names;
        const rest = names.length - shown.length;
        // In brand mode the tile goes straight to that brand's products in
        // the area; the brand name under the title would only repeat the tab.
        const href = brand === ALL_BRANDS
          ? areaRoute(lang, area)
          : brandCatalogRoute(lang, brand) + '?area=' + encodeURIComponent(area) + '#catalog-results';
        if(!members.length)return `<article class="area-tile area-tile--request" style="--tile-index:${index}"><span class="area-tile__index" aria-hidden="true">${String(areaKeys.indexOf(area)+1).padStart(2,'0')}</span><span class="area-tile__art${art ? ' area-tile__art--product' : ''}">${art ? `<img src="${escape(art.src)}" alt="" width="${art.width}" height="${art.height}" loading="lazy" decoding="async">` : areaIcon(area)}</span>${art ? areaIcon(area) : ''}<a class="area-tile__name" href="${escape(areaRoute(lang,area))}">${escape(taxonomyLabel(lang,area))}</a><span class="area-tile__brands">${areaManufacturers[area].map(manufacturerName).map(escape).join(' · ')}</span><span class="area-tile__foot"><span class="area-tile__count">${escape(onRequest(lang))}</span><button class="area-tile__go" type="button" data-open="${CONTACT_DIALOG_ID}" aria-haspopup="dialog">${lang==='ru'?'Связаться':'Contact us'} →</button></span></article>`;
        return `<a class="area-tile${members.length?'':' area-tile--request'}" href="${escape(members.length?href:areaRoute(lang,area))}" style="--tile-index:${index}">
      <span class="area-tile__index" aria-hidden="true">${String(areaKeys.indexOf(area) + 1).padStart(2, '0')}</span>
      <span class="area-tile__art${art?.soft ? ' area-tile__art--soft' : ''}">${art ? `<img src="${escape(art.src)}" alt="" width="${art.width}" height="${art.height}" loading="lazy" decoding="async">` : areaIcon(area)}</span>
      ${areaIcon(area)}<span class="area-tile__name">${escape(taxonomyLabel(lang, area))}</span>
      ${names.length ? `<span class="area-tile__brands">${shown.map(escape).join(' · ')}${rest ? `<i aria-hidden="true">·</i>+${rest}` : ''}</span>` : ''}
      <span class="area-tile__foot">
        <span class="area-tile__count">${escape(members.length?productCount(lang, members.length):onRequest(lang))}</span>
        <span class="area-tile__go" aria-hidden="true">${escape(members.length?copy.areasView:(lang==='ru'?'Связаться':'Contact us'))} →</span>
      </span>
    </a>`;
      }).join('');
  };

  const filter = copy.brandFilter;
  const tabButton = (brand) => `<button class="brand-tab${brand === ALL_BRANDS ? ' is-active' : ''}" type="button" data-brand-tab="${escape(brand)}" aria-pressed="${brand === ALL_BRANDS}">${escape(brand === ALL_BRANDS ? filter.all : brandLabel(brand))}</button>`;
  const primary = brands.filter(brand => PRIMARY_BRAND_TABS.includes(brand));
  const others = brands.filter(brand => !PRIMARY_BRAND_TABS.includes(brand));
  const brandBar = `<div class="brand-tabs" role="group" aria-label="${escape(filter.label)}" data-brand-bar hidden>
      <div class="brand-tabs__row">
        ${[ALL_BRANDS, ...primary].map(tabButton).join('')}
        ${others.length ? `<details class="brand-tabs__more">
          <summary><span data-more-label>${escape(filter.more)}</span>${icon('down')}</summary>
          <div class="brand-tabs__menu">${others.map(tabButton).join('')}</div>
        </details>` : ''}
      </div>
      <span class="brand-tabs__underline" aria-hidden="true"></span>
    </div>`;

  // The white wordmark: three of the marks are white artwork already, the
  // rest are full colour and would disappear on this section, so they are
  // flattened to white rather than inverted, which would recolour them.
  const brandLines = brands.map(brand => {
    const profile = filter.profiles[brand] || {};
    const mark = brandMarks[brand];
    return `<div class="brand-line" data-brand-line="${escape(brand)}" hidden>
      ${mark ? `<img class="brand-line__mark${mark.light ? '' : ' is-dark-mark'}" src="${mark.file}" alt="${escape(brandName(brand))}" loading="lazy" decoding="async">`
        : `<strong class="brand-line__mark">${escape(brandLabel(brand))}</strong>`}
      <p>${[profile.country, profile.text].filter(Boolean).map(escape).join('<span aria-hidden="true"> · </span>')}</p>
      ${textLink(brandCatalogRoute(lang, brand), filter.allProducts)}
    </div>`;
  }).join('');

  const grids = [ALL_BRANDS, ...brands].map(brand =>
    `<div class="area-tiles" data-brand-tiles="${escape(brand)}"${brand === ALL_BRANDS ? '' : ' hidden'}>${brandTiles(brand)}</div>`).join('')

  return `<section class="home-hero" data-hero-sequence aria-labelledby="hero-title">
      <img class="home-hero__poster" src="${heroMedia}hero-xpmed-poster.jpg" alt="" fetchpriority="high" aria-hidden="true">
      <video class="home-hero__video" data-hero-video data-desktop-src="${heroMedia}hero-xpmed.mp4" data-mobile-src="${heroMedia}hero-xpmed-mobile.mp4" muted autoplay loop playsinline preload="none" poster="${heroMedia}hero-xpmed-poster.jpg" aria-hidden="true" tabindex="-1"><source type="video/mp4"></video>
      <div class="container hero-content"><div class="hero-copy">
        <p class="hero-eyebrow"><span aria-hidden="true"></span>${escape(copy.hero.eyebrow)}</p>
        <h1 id="hero-title" aria-label="${escape(copy.hero.title)}">${copy.hero.title.split(' ').map((word,index,words)=>`<span class="hero-word${index===words.length-1?' hero-word--accent':''}" style="--word-index:${index}" aria-hidden="true">${escape(word)}</span>`).join(' ')}</h1>
        <p class="hero-subline">${escape(copy.hero.description)}</p>
        <div class="hero-buttons"><a class="hero-button hero-button--primary" href="${catalogRoute(lang)}">${escape(copy.hero.viewProducts)}</a><a class="hero-button hero-button--outline" href="${destination('brands',lang)}">${escape(copy.hero.becomePartner)}</a></div>
      </div></div>
      <div class="hero-bottom-bar"><div class="container hero-bottom-inner">
        <div class="hero-playback"><div class="hero-progress" data-hero-progress role="progressbar" aria-label="${lang==='ru'?'Ход воспроизведения видео':'Video playback progress'}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="hero-progress__step" data-hero-step="0" aria-hidden="true"><span></span></span></div>
        <button class="hero-pause" data-hero-pause hidden type="button" aria-label="${lang==='ru'?'Приостановить видео':'Pause video'}" aria-pressed="false">Ⅱ</button></div>
      </div></div>
      <span class="hero-scroll" aria-hidden="true"><span></span></span>
    </section>

    <section class="section home-mission" aria-label="${lang==='ru'?'Миссия XPmed':'XPmed mission'}">
      <div class="container home-split" data-reveal>
        <div class="home-split__copy">
          <p class="eyebrow">${escape(copy.mission.eyebrow)}</p>
          <h2>${escape(copy.mission.title)}</h2>
          <p>${escape(copy.mission.description)}</p>
          <p>${escape(copy.mission.education)}</p>
        </div>
        <img class="mission-photo" src="${existsSync(new URL('../content/home/about.jpg',import.meta.url))?'/home/about.jpg':assets+'mission-clinicians.webp'}" alt="${escape(copy.mission.image)}" loading="lazy" decoding="async">
      </div>
    </section>

    ${renderInnovations(lang,siteData.editorial?.innovations)}

    <section class="home-numbers section" aria-labelledby="numbers-title">
      <div class="container numbers-layout">
        <header class="numbers-intro">
          <p class="eyebrow">${escape(copy.numbers.eyebrow)}</p>
          <h2 id="numbers-title">${escape(copy.numbers.title)}</h2>
          <p class="numbers-intro__line">${escape(copy.numbers.description)}</p>
        </header>
        <div class="number-grid">${[10,8,100,300,7000,3000,50,200].map((value,index)=>{const formatted=new Intl.NumberFormat(lang==='ru'?'ru-RU':'en-US',{useGrouping:true}).format(value).replace(/[,.\u00a0\u202f]/g,' ');const suffix=index<2?'':'+';return `<div class="number-tile" style="--number-index:${index}"><div class="number-tile__content">${numberIcon(index)}<strong aria-label="${formatted+suffix}"><span class="number-tile__value"><span data-home-count="${value}" aria-hidden="true">${formatted}</span><span class="number-tile__suffix" aria-hidden="true">${suffix}</span></span></strong><p>${escape(copy.stats[index])}</p></div></div>`;}).join('')}</div>
      </div>
    </section>

    <section class="home-areas" id="featured-products" aria-labelledby="products-title">
      <div class="container">
        <header class="home-areas__head">
          <p class="eyebrow">${escape(t.labels.products)}</p>
          <h2 id="products-title">${escape(copy.areasTitle)}</h2>
          ${textLink(catalogRoute(lang), copy.areasLink)}
        </header>
        ${brandBar}
        <div class="brand-lines">${brandLines}</div>
        ${grids}
      </div>
    </section>

    ${renderClients(lang,t,siteData.clients)}
    ${renderUpcomingEvents(lang,siteData.editorial?.events)}
    <section class="home-partners" aria-labelledby="home-partners-title" data-reveal-section>
      <div class="container">
        <p class="eyebrow">${escape(t.partners.eyebrow)}</p>
        <h2 id="home-partners-title">${escape(t.partners.homeTitle)}</h2>
        <p class="home-partners__lead">${escape(t.partners.lead)}</p>
        ${renderPartnerMap(lang)}
        ${textLink(destination('partners-page', lang), t.partners.all)}
      </div>
    </section>

    <section class="home-contact-strip"><div class="container">
      <p class="eyebrow">XPMED</p>
      <h2>${escape(t.labels.contacts)}</h2>
      <dl class="home-contact-strip__grid">
        <div><dt>${escape(t.info.addressLabel)}</dt><dd>${t.address.map(escape).join('<br>')}</dd></div>
        <div><dt>${escape(t.info.phonesLabel)}</dt><dd>${contact.phones.map(p=>`<a href="tel:${p.tel}">${escape(p.label)}</a>`).join('')}</dd></div>
        <div><dt>${escape(t.info.emailShortLabel)}</dt><dd><a href="mailto:${contact.email}">${contact.email}</a><span class="home-contact-strip__hours">${copy.office.schedule.map(escape).join('<br>')}</span></dd></div>
      </dl>
      <button class="button" type="button" data-open="${CONTACT_DIALOG_ID}" aria-haspopup="dialog">${escape(t.contactUs)}</button>
    </div></section>`;
}

export function renderHomeDialogs() { return ''; }
