import {escape} from './html.mjs';
import {icon} from './icons.mjs';

// The congress partners, in the order the congress site lists them. The
// artwork is in content/icost/partners/, normalised by
// scripts/prepare-icost-assets.py; a logo that is missing is simply left out
// rather than leaving a hole in the marquee.
const PARTNERS = [
  ['bns-neo-science', 'BNS Neo Science'],
  ['conmed', 'CONMED'],
  ['double-medical', 'Double Medical'],
  ['spinendos', 'SPINENDOS'],
  ['synimed', 'Synimed'],
  ['bonss', 'BONSS'],
  ['bojin', 'Bojin'],
  ['xishan', 'Xishan'],
  ['spine-infinity', 'Spine Infinity'],
  ['rsnpmcn', 'РСНПМЦН'],
  ['wfns-spine-committee', 'WFNS Spine Committee'],
  ['uzspine', 'UzSpine'],
];

const image = name => `/images/icost/${name}.webp`;

export function renderIcostPage(lang, t) {
  const c = t.icost;

  const points = c.about.points.map((point, index) => `<li style="--point-index:${index}">
    <span class="icost-point__icon">${icon(['award', 'spark', 'book'][index] || 'award')}</span>
    <strong>${escape(point.title)}</strong>
    <span>${escape(point.text)}</span>
  </li>`).join('');

  const tracks = c.tracks.items.map((track, index) => `<article class="icost-track" style="--track-index:${index}">
    <img class="icost-track__photo" src="${image('track-' + track.id)}" alt="${escape(track.image)}" loading="lazy" decoding="async">
    <div class="icost-track__body">
      <h3>${escape(track.name)}</h3>
      <p>${escape(track.lead)}</p>
      <ul>${track.topics.map(topic => `<li>${escape(topic)}</li>`).join('')}</ul>
    </div>
  </article>`).join('');

  // Each marquee row carries the set twice so the -50% translation loops.
  const card = (id, name, clone) => `<figure class="logo-card client-card icost-partner"${clone ? ' aria-hidden="true"' : ''} title="${escape(name)}">
      <img src="${image('partners/' + id)}" alt="${clone ? '' : escape(name)}" loading="lazy" decoding="async">
    </figure>`;
  const set = clone => `<div class="client-marquee__set"${clone ? ' aria-hidden="true" data-marquee-clone' : ''}>${PARTNERS.map(([id, name]) => card(id, name, clone)).join('')}</div>`;

  return `<section class="icost-hero sp-dark" aria-labelledby="icost-title">
    <img class="icost-hero__photo" src="${image('hero')}" alt="" fetchpriority="high">
    <div class="container icost-hero__inner">
      <p class="eyebrow">${escape(c.hero.eyebrow)}</p>
      <h1 id="icost-title">${escape(c.hero.title)}</h1>
      <p class="icost-hero__subtitle">${escape(c.hero.subtitle)}</p>
      <p class="icost-hero__motto">${escape(c.hero.motto)}</p>
      <a class="button" href="${escape(c.site)}" target="_blank" rel="noopener">${escape(c.siteAction)} →</a>
    </div>
  </section>

  <section class="section icost-about" aria-labelledby="icost-about-title" data-reveal-section>
    <div class="container">
      <p class="eyebrow">${escape(c.about.eyebrow)}</p>
      <h2 id="icost-about-title">${escape(c.about.title)}</h2>
      <p class="icost-about__intro">${escape(c.about.intro)}</p>
      <ul class="icost-points">${points}</ul>
    </div>
  </section>

  <section class="section sp-dark icost-tracks" aria-labelledby="icost-tracks-title" data-reveal-section>
    <div class="container">
      <p class="eyebrow">${escape(c.tracks.eyebrow)}</p>
      <h2 id="icost-tracks-title">${escape(c.tracks.title)}</h2>
      <div class="icost-track-grid">${tracks}</div>
    </div>
  </section>

  <section class="section icost-edition" aria-labelledby="icost-edition-title" data-reveal-section>
    <div class="container icost-edition__grid">
      <div>
        <p class="eyebrow">${escape(c.edition.eyebrow)}</p>
        <h2 id="icost-edition-title">${escape(c.edition.title)}</h2>
        <ol class="icost-timeline">
          <li>
            <span class="icost-timeline__ordinal">${escape(c.edition.ordinal)}</span>
            <strong>${escape(c.edition.date)} · ${escape(c.edition.venue)}</strong>
            <p>${escape(c.edition.text)}</p>
            <span class="icost-timeline__links">${c.edition.links.map(link =>
              `<a href="${escape(c.site + link.path)}" target="_blank" rel="noopener">${escape(link.label)} ↗</a>`).join('')}</span>
          </li>
        </ol>
      </div>
      <img class="icost-edition__photo" src="${image('edition')}" alt="${escape(c.edition.image)}" loading="lazy" decoding="async">
    </div>
  </section>

  <section class="section icost-partners" aria-labelledby="icost-partners-title" data-reveal-section>
    <div class="container icost-partners__head">
      <p class="eyebrow">${escape(c.partners.eyebrow)}</p>
      <h2 id="icost-partners-title">${escape(c.partners.title)}</h2>
      <p>${escape(c.partners.text)}</p>
    </div>
    <div class="client-marquee">
      <div class="client-marquee__row"><div class="client-marquee__track">${set(false)}${set(true)}</div></div>
    </div>
  </section>`;
}
