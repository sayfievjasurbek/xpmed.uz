import {escape} from './html.mjs';
import {icon} from './icons.mjs';

// The conferences page. A short hub header, then one block per conference:
// its hero, what it is about, its symposium tracks, its past editions and
// its partners. ICOST is the only one so far, and a second conference is a
// second record in src/i18n/conferences-{ru,en}.mjs - no change here.

// The congress partners, in the order the congress site lists them. The
// artwork is in content/icost/partners/, normalised by
// scripts/prepare-icost-assets.py.
const PARTNERS = {
  icost: [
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
  ],
};

const image = (conference, name) => `/images/${conference}/${name}.webp`;

function renderConference(lang, t, conference) {
  const id = conference.id;
  const partners = PARTNERS[id] || [];

  const points = conference.about.points.map((point, index) => `<li style="--point-index:${index}">
    <span class="conference-point__icon">${icon(['award', 'spark', 'book'][index] || 'award')}</span>
    <strong>${escape(point.title)}</strong>
    <span>${escape(point.text)}</span>
  </li>`).join('');

  const tracks = conference.tracks.items.map((track, index) => `<article class="conference-track" style="--track-index:${index}">
    <img class="conference-track__photo" src="${image(id, 'track-' + track.id)}" alt="${escape(track.image)}" loading="lazy" decoding="async">
    <div class="conference-track__body">
      <h4>${escape(track.name)}</h4>
      <p>${escape(track.lead)}</p>
      <ul>${track.topics.map(topic => `<li>${escape(topic)}</li>`).join('')}</ul>
    </div>
  </article>`).join('');

  // Each marquee row carries the set twice so the -50% translation loops.
  const card = (logo, name, clone) => `<figure class="logo-card client-card conference-partner"${clone ? ' aria-hidden="true"' : ''} title="${escape(name)}">
      <img src="${image(id, 'partners/' + logo)}" alt="${clone ? '' : escape(name)}" loading="lazy" decoding="async">
    </figure>`;
  const set = clone => `<div class="client-marquee__set"${clone ? ' aria-hidden="true" data-marquee-clone' : ''}>${partners.map(([logo, name]) => card(logo, name, clone)).join('')}</div>`;

  return `<section class="conference-hero sp-dark" id="${escape(id)}" aria-labelledby="${escape(id)}-title">
    <img class="conference-hero__photo" src="${image(id, 'hero')}" alt="" loading="lazy" decoding="async">
    <div class="container conference-hero__inner">
      <p class="eyebrow">${escape(conference.hero.eyebrow)}</p>
      <h2 id="${escape(id)}-title">${escape(conference.hero.title)}</h2>
      <p class="conference-hero__subtitle">${escape(conference.hero.subtitle)}</p>
      <p class="conference-hero__motto">${escape(conference.hero.motto)}</p>
      <a class="button" href="${escape(conference.site)}" target="_blank" rel="noopener">${escape(conference.siteAction)} →</a>
    </div>
  </section>

  <section class="section conference-about" data-reveal-section>
    <div class="container">
      <p class="eyebrow">${escape(conference.about.eyebrow)}</p>
      <h3>${escape(conference.about.title)}</h3>
      <p class="conference-about__intro">${escape(conference.about.intro)}</p>
      <ul class="conference-points">${points}</ul>
    </div>
  </section>

  <section class="section sp-dark conference-tracks" data-reveal-section>
    <div class="container">
      <p class="eyebrow">${escape(conference.tracks.eyebrow)}</p>
      <h3>${escape(conference.tracks.title)}</h3>
      <div class="conference-track-grid">${tracks}</div>
    </div>
  </section>

  <section class="section conference-edition" data-reveal-section>
    <div class="container conference-edition__grid">
      <div>
        <p class="eyebrow">${escape(conference.edition.eyebrow)}</p>
        <h3>${escape(conference.edition.title)}</h3>
        <ol class="conference-timeline">
          <li>
            <span class="conference-timeline__ordinal">${escape(conference.edition.ordinal)}</span>
            <strong>${escape(conference.edition.date)} · ${escape(conference.edition.venue)}</strong>
            <p>${escape(conference.edition.text)}</p>
            <span class="conference-timeline__links">${conference.edition.links.map(link =>
              `<a href="${escape(conference.site + link.path)}" target="_blank" rel="noopener">${escape(link.label)} ↗</a>`).join('')}</span>
          </li>
        </ol>
      </div>
      <img class="conference-edition__photo" src="${image(id, 'edition')}" alt="${escape(conference.edition.image)}" loading="lazy" decoding="async">
    </div>
  </section>

  ${partners.length ? `<section class="section conference-partners" data-reveal-section>
    <div class="container conference-partners__head">
      <p class="eyebrow">${escape(conference.partners.eyebrow)}</p>
      <h3>${escape(conference.partners.title)}</h3>
      <p>${escape(conference.partners.text)}</p>
    </div>
    <div class="client-marquee">
      <div class="client-marquee__row"><div class="client-marquee__track">${set(false)}${set(true)}</div></div>
    </div>
  </section>` : ''}`;
}

export function renderConferencesPage(lang, t) {
  const c = t.conferences;
  return `<section class="conference-intro sp-dark hex-pattern" aria-labelledby="conferences-title">
    <div class="container">
      <p class="eyebrow">${escape(c.hub.eyebrow)}</p>
      <h1 id="conferences-title">${escape(c.hub.title)}</h1>
      <p class="conference-intro__text">${escape(c.hub.intro)}</p>
      ${c.items.length > 1 ? `<nav class="conference-jump" aria-label="${escape(c.hub.eyebrow)}">${c.items.map(item =>
        `<a href="#${escape(item.id)}">${escape(item.title)}</a>`).join('')}</nav>` : ''}
    </div>
  </section>

  ${c.items.map(item => renderConference(lang, t, item)).join('')}`;
}
