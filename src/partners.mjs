// The manufacturer partners, from content/partners.json. The homepage
// section, /brands and the About page all render from here, so the three
// lists cannot drift apart: adding a manufacturer is one record in the JSON.
import {readFileSync} from 'node:fs';
import {brandCatalogRoute, destination} from './navigation.mjs';
import {taxonomyLabel} from './clinical-taxonomy.mjs';
import {escape} from './html.mjs';
import {icon} from './icons.mjs';

const data = JSON.parse(readFileSync(new URL('../content/partners.json', import.meta.url), 'utf8'));

export const partners = data.order.map(key => {
  const record = data.partners[key];
  if (!record) throw new Error(`content/partners.json lists "${key}" in order but has no record for it`);
  return {key, ...record};
});

// Every area any partner works in, in taxonomy order where possible, with
// ENT last: it has no products yet, so it is not a clinical-taxonomy area.
export const partnerAreas = [...new Set(partners.flatMap(partner => partner.areas))]
  .sort((a, b) => (a === 'ent') - (b === 'ent'));

// ENT is a specialty rather than a clinical area of the product taxonomy -
// the site carries no ENT products yet - and the chip wants the short form,
// not the full "Оториноларингология (ЛОР)" the specialty menus use.
export const areaLabel = (lang, t, area) => area === 'ent' ? t.partners.areaEnt : taxonomyLabel(lang, area);

export const partnerHasProducts = (partner, products) =>
  Boolean(partner.brand) && products.some(product => product.brand === partner.brand);

const chip = (lang, t, partner, area) => `<span class="partner-card__chip">${escape(
  partner.focus && partner.areas.length === 1 ? partner.focus[lang] : areaLabel(lang, t, area))}</span>`;

// Partners whose products the site does not carry link to the sales desk
// instead of an empty catalog page.
export function partnerProductLink(lang, t, partner, products) {
  return partnerHasProducts(partner, products)
    ? {href: brandCatalogRoute(lang, partner.brand), label: t.partners.products}
    : {href: destination('contacts', lang), label: t.partners.onRequest};
}

export function renderPartnerCard(lang, t, partner, products, {index = 0, detailed = false} = {}) {
  const link = partnerProductLink(lang, t, partner, products);
  // A card on the homepage is itself a link to the partner on /brands; the
  // cards on /brands carry their own two links instead.
  const [open, close] = detailed
    ? [`<article class="partner-card partner-card--detailed" id="${escape(partner.key)}"`, '</article>']
    : [`<a class="partner-card" href="${escape(destination('brands', lang) + '#' + partner.key)}"`, '</a>'];
  const logo = `<span class="partner-card__logo"><img src="${escape(partner.logo)}"${partner.light ? ' class="is-light-mark"' : ''}
      alt="${escape(partner.name)}" loading="lazy" decoding="async"></span>`;
  return `${open} style="--card-index:${index}" data-partner-areas="${escape(partner.areas.join(' '))}">
    ${logo}
    <h3>${escape(partner.name)}</h3>
    <p class="partner-card__country">${escape(partner.country[lang])}</p>
    ${detailed ? `<p class="partner-card__text">${escape(partner.description[lang])}</p>` : ''}
    <div class="partner-card__chips">${partner.areas.map(area => chip(lang, t, partner, area)).join('')}</div>
    ${detailed
      ? `<div class="partner-card__actions">
          <a class="text-link" href="${escape(link.href)}">${escape(link.label)}${icon('circleArrow')}</a>
          <a class="partner-card__site" href="${escape(partner.website)}" target="_blank" rel="noopener">${escape(t.partners.website)} ↗</a>
        </div>`
      : `<span class="partner-card__more" aria-hidden="true">${escape(t.partners.more)} →</span>`}
  ${close}`;
}
