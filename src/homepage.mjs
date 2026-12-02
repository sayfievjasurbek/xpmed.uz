import {CONTACT_DIALOG_ID} from './contact-panel.mjs';
import { brandCatalogRoute, catalogRoute, destination, contact } from './navigation.mjs';
import { icon } from './icons.mjs';
import { escape } from './html.mjs';
import { areaKeys, areaRoute, productCount, taxonomyLabel } from './clinical-taxonomy.mjs';
import { orderedBrands } from './site-settings.mjs';
import { brandName } from './i18n/discovery.mjs';
import { brandMarks } from './brand-media.mjs';
import { partners, renderPartnerCard } from './partners.mjs';

const assets = '/assets/home/';
const videoIds = ['E3vn7Gq2PFI', 'mHY8uwnrGh4'];

// The product chosen to represent each clinical area: the sharpest, most
// recognisable item rather than the first in the list. A tile image is never
// below this width; an area with nothing that large falls back to its best
// image on a soft gradient instead.
const MIN_TILE_IMAGE_WIDTH = 800;
const areaShowcase = {
  'joint-replacement': 'cynthia-knee-system',
  trauma: 'distal-femoral-locking-plate-instrument-set',
  spine: 'hobbit-5-5-6-0-instrument-set',
  'sports-arthroscopy': 'hip-arthroscopy-anchors',
  'endoscopy-visualization': 'camera-systems',
  'general-surgery': 'airseal-intelligent-flow-system',
  'powered-instruments': 'hall-sternum-saws',
  'bone-cements': 'synicem-bone-cements',
};

// The manufacturer behind each area, named on the tile. The catalogue's full
// legal names are too long for one line, so the tile uses the trading name.
const shortBrand = {'double-medical': 'Double Medical', double: 'Double Medical', biotechni: 'BIOTECHNI'};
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
  const members = products.filter(product => product.area === area);
  const size = product => product.imageDimensions?.[product.image] || {};
  const curated = members.find(product => product.slug === areaShowcase[area]);
  const widest = members
    .filter(product => product.imageType === 'cutout' && (size(product).width || 0) >= MIN_TILE_IMAGE_WIDTH)
    .sort((a, b) => (size(b).width * size(b).height) - (size(a).width * size(a).height));
  const pick = (curated && (size(curated).width || 0) >= MIN_TILE_IMAGE_WIDTH ? curated : widest[0])
    || [...members].sort((a, b) => (size(b).width || 0) - (size(a).width || 0))[0];
  if (!pick?.image) return null;
  const {width = 0, height = 0} = size(pick);
  return {src: pick.image, width, height, soft: width < MIN_TILE_IMAGE_WIDTH};
}

const textLink = (href, label) => `<a class="text-link" href="${escape(href)}">${escape(label)}${icon('circleArrow')}</a>`;
const textLinkDialog = (dialog, label) => `<button class="text-link" type="button" data-open="${dialog}" aria-haspopup="dialog">${escape(label)}${icon('circleArrow')}</button>`;

function thumbnail(index, copy) {
  const { caption } = copy.testimonials[index];
  const video = videoIds[index];
  const href = `https://www.youtube.com/watch?v=${video}`;
  return `<div class="video-frame" data-video-frame>
    <a class="video-frame__play" href="${href}" data-testimonial="${video}"
       data-video-title="${escape(caption)}" data-watch-label="${escape(copy.watchOnYoutube)}"
       aria-label="${escape(copy.play + ' · ' + caption)}">
      <img src="${assets}testimonial-${index + 1}.webp" alt="" width="480" height="270" loading="lazy" decoding="async">
      <span class="play-icon" aria-hidden="true">${icon('play')}</span>
    </a>
  </div>`;
}

export function renderHomepage(lang, t, products) {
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
      .filter(area => scope.some(product => product.area === area))
      .map((area, index) => {
        const members = scope.filter(product => product.area === area);
        const art = areaArtwork(area, scope);
        const names = brand === ALL_BRANDS ? tileBrands(members) : [];
        const shown = names.slice(0, 2);
        const rest = names.length - shown.length;
        // In brand mode the tile goes straight to that brand's products in
        // the area; the brand name under the title would only repeat the tab.
        const href = brand === ALL_BRANDS
          ? areaRoute(lang, area)
          : brandCatalogRoute(lang, brand) + '?area=' + encodeURIComponent(area) + '#catalog-results';
        return `<a class="area-tile" href="${escape(href)}" style="--tile-index:${index}">
      <span class="area-tile__index" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
      <span class="area-tile__art${art?.soft ? ' area-tile__art--soft' : ''}">${art ? `<img src="${escape(art.src)}" alt="" width="${art.width}" height="${art.height}" loading="lazy" decoding="async">` : ''}</span>
      <span class="area-tile__name">${escape(taxonomyLabel(lang, area))}</span>
      ${names.length ? `<span class="area-tile__brands">${shown.map(escape).join('<i aria-hidden="true">·</i>')}${rest ? `<i aria-hidden="true">·</i>+${rest}` : ''}</span>` : ''}
      <span class="area-tile__foot">
        <span class="area-tile__count">${escape(productCount(lang, members.length))}</span>
        <span class="area-tile__go" aria-hidden="true">${escape(copy.areasView)} →</span>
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

  return `<section class="home-hero" aria-labelledby="hero-title">
      <div class="hero-collage" aria-hidden="true">
        <div class="hero-collage__panel hero-collage__panel--room">
          <img src="${assets}surgery-suite.webp" alt="">
        </div>
        <div class="hero-collage__panel hero-collage__panel--surgeon">
          <img src="${assets}operating-room.webp" alt="" fetchpriority="high">
        </div>
        <div class="hero-collage__panel hero-collage__panel--devices">
          <img src="${assets}hero-devices.webp" alt="">
        </div>
      </div>
      <div class="container">
        <h1 id="hero-title">${escape(copy.hero.title)}</h1>
      </div>
    </section>

    <section class="section home-mission" aria-labelledby="mission-title">
      <div class="container home-split" data-reveal>
        <div class="home-split__copy">
          <h2 id="mission-title">${escape(copy.mission.title)}</h2>
          <p>${escape(copy.mission.description)}</p>
          <a class="button" href="${escape(destination('company', lang))}">${escape(copy.mission.action)}</a>
        </div>
        <img class="mission-photo" src="${assets}mission-clinicians.webp" alt="${escape(copy.mission.image)}" loading="lazy" decoding="async">
      </div>
    </section>

    <section class="section home-feature hex-pattern" aria-labelledby="video-feature-title">
      <div class="container home-split home-split--video" data-reveal>
        ${thumbnail(0, copy)}
        <div class="home-split__copy">
          <h2 id="video-feature-title">${escape(copy.videoFeature.title)}</h2>
          <p>${escape(copy.videoFeature.description)}</p>
          <div class="feature-actions">
            <button type="button" class="button" data-open="testimonials-dialog" aria-haspopup="dialog">${escape(copy.videoFeature.more)}</button>
            <a class="button" href="${escape(destination('catalog', lang))}">${escape(copy.videoFeature.catalog)}</a>
          </div>
        </div>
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

    <section class="home-partners" aria-labelledby="home-partners-title" data-reveal-section>
      <div class="container">
        <p class="eyebrow">${escape(t.partners.eyebrow)}</p>
        <h2 id="home-partners-title">${escape(t.partners.homeTitle)}</h2>
        <p class="home-partners__lead">${escape(t.partners.lead)}</p>
        <div class="partner-grid">${partners.map((partner, index) =>
          renderPartnerCard(lang, t, partner, products, {index})).join('')}</div>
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

export function renderHomeDialogs(t) {
  const copy = t.homepage;
  return `<dialog id="testimonials-dialog" class="dialog media-dialog" aria-labelledby="testimonials-title">
    <div class="dialog-heading">
      <h2 id="testimonials-title">${escape(copy.testimonialsTitle)}</h2>
      <button class="icon-button" type="button" data-close autofocus aria-label="${escape(t.close)}">${icon('close')}</button>
    </div>
    <div class="testimonial-grid">${copy.testimonials.map(({ title, caption }, index) => `<article>
      ${thumbnail(index, copy)}
      <h3>${escape(title)}</h3>
      <p>${escape(caption)}</p>
    </article>`).join('')}</div>
  </dialog>`;
}
