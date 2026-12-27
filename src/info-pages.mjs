import {renderEventsPage} from './editorial-sections.mjs';
import {renderCertificatesPage} from './certificates-page.mjs';
import {CONTACT_DIALOG_ID} from './contact-panel.mjs';
import {renderClients, renderCertificates} from './about-sections.mjs';
import {brandCatalogRoute, contact, destination, socialLinks} from './navigation.mjs';
import {orderedBrands} from './site-settings.mjs';
import {renderBrandMark} from './brand-media.mjs';
import {partners, partnerAreas, areaLabel, partnerProductLink, renderPartnerCard} from './partners.mjs';
import {brandName} from './i18n/discovery.mjs';
import {escape} from './html.mjs';

const phones = () => contact.phones.map(({label,tel}) => `<a href="tel:${tel}">${escape(label)}</a>`).join('');
const address = t => t.address.map(escape).join(', ');
const map = (t) => {
  const {latitude,longitude} = contact.coordinates;
  const bbox = [longitude - 0.007, latitude - 0.004, longitude + 0.007, latitude + 0.004].join('%2C');
  return `<div class="info-map"><iframe title="${escape(t.info.mapTitle)}" src="https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&amp;layer=mapnik&amp;marker=${latitude}%2C${longitude}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe><a class="text-link" href="https://www.openstreetmap.org/?mlat=${latitude}&amp;mlon=${longitude}#map=17/${latitude}/${longitude}" target="_blank" rel="noopener">${escape(t.info.mapLink)} ↗</a></div>`;
};

export function renderInfoPage(lang,t,products,scope,siteData={}) {
  if(scope==='events-page')return renderEventsPage(lang,siteData.editorial?.events);
  if(scope==='certificates-page')return renderCertificatesPage(lang,t,siteData.certificates);
  const c=t.info,about=scope==='about-page',brandsPage=scope==='brands-page',notFound=scope==='not-found',title=notFound?c.notFoundTitle:about?c.aboutTitle:brandsPage?c.brandsPageTitle:c.contactsTitle,description=notFound?c.notFoundDescription:about?c.aboutDescription:brandsPage?c.brandsPageDescription:c.contactsDescription;
  if(notFound)return `<section class="info-hero sp-dark hex-pattern"><div class="container"><p class="eyebrow">404</p><h1>${escape(title)}</h1><p>${escape(description)}</p><a class="button" href="${escape(destination('catalog',lang))}">${escape(c.notFoundAction)}</a></div></section>`;
  const social=Object.entries(socialLinks).map(([key,url])=>`<li>${url?`<a href="${escape(url)}" target="_blank" rel="noopener">${escape(t.platforms[key])}</a>`:`<span>${escape(t.platforms[key])} · ${escape(c.socialPending)}</span>`}</li>`).join('');
  // The same seven manufacturers the homepage and /brands show, from
  // content/partners.json, so the three lists cannot disagree.
  const brands=partners.map(partner=>`<a class="logo-card info-brand" href="${escape(partnerProductLink(lang,t,partner,products).href)}" title="${escape(partner.name)}"><img src="${escape(partner.logo)}"${partner.light?' class="is-light-mark"':''} alt="${escape(partner.name)}" loading="lazy" decoding="async"><span class="info-brand__go" aria-hidden="true">↗</span></a>`).join('');
  if(brandsPage){
    // Every manufacturer, from content/partners.json - including the ones
    // whose products the site does not carry, which link to the sales desk
    // rather than to an empty catalog page.
    const chips = [['all', c.partnersFilterAll ?? t.partners.filterAll], ...partnerAreas.map(area => [area, areaLabel(lang, t, area)])]
      .map(([value, label], index) => `<button class="partner-filter${index ? '' : ' is-active'}" type="button" data-partner-filter="${escape(value)}" aria-pressed="${!index}">${escape(label)}</button>`).join('');
    return `<section class="info-hero sp-dark hex-pattern"><div class="container"><p class="eyebrow">XPMED</p><h1>${escape(title)}</h1><p>${escape(description)}</p></div></section>
    <section class="section brands-page"><div class="container">
      <div class="partner-filters" role="group" aria-label="${escape(t.partners.filterLabel)}" data-partner-filters hidden>${chips}</div>
      <div class="partner-grid partner-grid--detailed">${partners.map((partner, index) =>
        renderPartnerCard(lang, t, partner, products, {index, detailed: true})).join('')}</div>
    </div></section>`;
  }

  return `<section class="info-hero sp-dark hex-pattern"><div class="container"><p class="eyebrow">XPMED</p><h1>${escape(title)}</h1><p>${escape(description)}</p></div></section>
  ${about?`<section class="info-story section"><div class="container info-story-grid"><div><p class="eyebrow">XPMED</p><h2>${escape(c.storyTitle)}</h2><p>${escape(c.story)}</p></div><img src="/assets/home/mission-clinicians.webp" alt="${escape(t.homepage.mission.image)}" loading="lazy" decoding="async"></div></section>
  <section class="section info-brands"><div class="container"><p class="eyebrow">XPMED</p><h2>${escape(c.brandsTitle)}</h2><p>${escape(c.brandsDescription)}</p><div class="info-brand-grid">${brands}</div></div></section>
  ${renderClients(lang,t,siteData.clients)}
  ${renderCertificates(lang,t,siteData.certificates)}`
  :`<section class="section info-contacts" id="partnership"><div class="container info-contact-grid"><div><h2>${escape(c.partnershipTitle)}</h2><p>${escape(c.partnershipText)}</p><dl><dt>${escape(c.addressLabel)}</dt><dd>${address(t)}</dd><dt>${escape(c.phonesLabel)}</dt><dd class="info-phone-list">${phones()}</dd><dt>${escape(c.emailLabel)}</dt><dd><a href="mailto:${contact.email}">${contact.email}</a></dd><dt>${escape(c.websiteLabel)}</dt><dd><a href="${contact.website}">www.xpmed.uz</a></dd><dt>${escape(c.hoursLabel)}</dt><dd>${t.homepage.office.schedule.map(escape).join('<br>')}</dd></dl><ul class="info-socials">${social}</ul></div>${map(t)}</div></section>`}`;
}
