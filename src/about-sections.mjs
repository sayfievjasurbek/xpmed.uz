import {certificateCategories} from './certificate-categories.mjs';
import {brandName} from './i18n/discovery.mjs';
// Clients and certificates for the About page. Both read their records from
// content/, so adding a clinic or replacing a certificate is a data change
// plus a run of scripts/prepare-brand-assets.py — no template edits.
import {readdir, readFile} from 'node:fs/promises';
import path from 'node:path';
import {CONTACT_DIALOG_ID} from './contact-panel.mjs';
import {escape as e} from './html.mjs';
import {renderBrandMark} from './brand-media.mjs';

const SAFE_ID = /^[a-z0-9][a-z0-9-]*$/;

export const clientLogo = id => `/images/clients/${id}.webp`;
export const certificateThumb = id => `/images/certificates/${id}.webp`;
export const certificateDocument = id => `/catalogs/certificates/${id}/source.pdf`;

export async function loadAboutData(root = 'content') {
  const clients = JSON.parse(await readFile(path.join(root, 'clients.json'), 'utf8'));
  for (const client of clients) {
    if (!SAFE_ID.test(client.id || '')) throw Error(`Unsafe client id: ${client.id}`);
    for (const lang of ['ru', 'en']) if (!client.name?.[lang]?.trim()) throw Error(`Client ${client.id} is missing name.${lang}`);
  }

  const directory = path.join(root, 'certificates');
  const names = (await readdir(directory)).filter(name => name.endsWith('.json')).sort();
  const certificates = [];
  for (const name of names) {
    const record = JSON.parse(await readFile(path.join(directory, name), 'utf8'));
    if (!SAFE_ID.test(record.id || '') || `${record.id}.json` !== name) throw Error(`Certificate id does not match its file: ${name}`);
    if (!(typeof record.number==='string'&&record.number.trim()) && !(record.number===null&&record.numberStatus==='redacted')) throw Error(`Certificate ${record.id} is missing its number`);
    if (record.registeredAt && !/^\d{4}-\d{2}-\d{2}$/.test(record.registeredAt)) throw Error(`Certificate ${record.id} needs registeredAt as YYYY-MM-DD`);
    if(!certificateCategories.some(c=>c.key===record.category))throw Error(`Certificate ${record.id} has an unknown category`);
    if(!record.brand?.trim())throw Error(`Certificate ${record.id} needs a brand`);
    record.product=record.title||record.product;
    record.holder??={ru:brandName(record.brand),en:brandName(record.brand)};
    if(record.file){
      if(!/^[a-z0-9][a-z0-9-]*\.(?:pdf|jpg|jpeg|png|webp)$/.test(record.file))throw Error(`Certificate ${record.id} needs a safe local file`);
      record.originalUrl='/certificates/'+record.file;
      if(record.file.endsWith('.pdf')){record.document=record.originalUrl;record.image='/images/certificates/'+record.id+'.webp';}
      else record.image??=record.originalUrl;
    }
    if(!record.image || !/^(?:\/(?:images\/certificates|certificates)\/)?[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp)$/.test(record.image))throw Error(`Certificate ${record.id} needs a safe local image`);
    if(!record.image.startsWith('/'))record.image='/images/certificates/'+record.image;
    if(record.document && !/^\/(?:catalogs\/certificates\/[a-z0-9-]+\/source|certificates\/[a-z0-9-]+)\.pdf$/.test(record.document))throw Error(`Certificate ${record.id} has an unsafe document path`);
    for(const key of ['issuedAt','validFrom','expiresAt','retrievedAt'])if(record[key]!=null && (!/^\d{4}-\d{2}-\d{2}$/.test(record[key])||!Number.isFinite(Date.parse(record[key]))||new Date(record[key]).toISOString().slice(0,10)!==record[key]))throw Error(`Certificate ${record.id} has an invalid ${key}`);
    for(const key of ['sourceUrl','fileUrl'])if(record[key]!=null){let url;try{url=new URL(record[key]);}catch{}if(!url||!['https:','http:'].includes(url.protocol))throw Error(`Certificate ${record.id} has an unsafe ${key}`);}
    if(record.sha256&&!/^[a-f0-9]{64}$/.test(record.sha256))throw Error(`Certificate ${record.id} has an invalid sha256`);
    if(record.issuer)for(const lang of ['ru','en'])if(!record.issuer[lang]?.trim())throw Error(`Certificate ${record.id} is missing issuer.${lang}`);
    if(record.issuedAt&&record.expiresAt&&record.expiresAt<record.issuedAt)throw Error(`Certificate ${record.id} expires before issue`);
    for (const field of ['holder', 'product']) {
      for (const lang of ['ru', 'en']) if (!record[field]?.[lang]?.trim()) throw Error(`Certificate ${record.id} is missing ${field}.${lang}`);
    }
    certificates.push(record);
  }
  certificates.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  const today=new Date().toISOString().slice(0,10);
  const visible=certificates.filter(record=>!record.supersededBy && !(record.expiresAt&&record.expiresAt<today&&record.series&&certificates.some(newer=>newer.id!==record.id&&newer.series===record.series&&newer.brand===record.brand&&newer.category===record.category&&(newer.issuedAt||newer.registeredAt||newer.validFrom||'')>(record.issuedAt||record.registeredAt||record.validFrom||''))));
  return {clients, certificates:visible};
}

const registeredOn = (iso, lang) =>
  new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-GB', {day: 'numeric', month: 'long', year: 'numeric'})
    .format(new Date(`${iso}T00:00:00Z`)).replace(/\s*г\.$/, '');

export function renderClients(lang, t, clients = []) {
  if (!clients.length) return '';
  const c = t.info;
  const card = (client, clone) =>
    `<figure class="logo-card client-card"${clone ? ' aria-hidden="true"' : ''} title="${e(client.name[lang])}">` +
    `<img src="${e(clientLogo(client.id))}" alt="${clone ? '' : e(client.name[lang])}" width="360" height="150" loading="lazy" decoding="async">` +
    `</figure>`;
  // Each row carries the set twice so the -50% translation loops seamlessly.
  const row = (list, modifier, hidden) =>
    `<div class="client-marquee__row${modifier}"${hidden ? ' aria-hidden="true"' : ''}>` +
    `<div class="client-marquee__track">` +
    `<div class="client-marquee__set">${list.map(client => card(client, hidden)).join('')}</div>` +
    `<div class="client-marquee__set" aria-hidden="true" data-marquee-clone>${list.map(client => card(client, true)).join('')}</div>` +
    `</div></div>`;

  return `<section class="section info-clients" id="clients">
    <div class="container info-clients__head">
      <p class="eyebrow">XPMED</p>
      <h2>${e(c.clientsTitle)}</h2>
      <p>${e(c.clientsDescription)}</p>
    </div>
    <div class="client-marquee" role="group" aria-label="${e(c.clientsTitle)}">
      ${row(clients, '', false)}
      ${row([...clients].reverse(), ' client-marquee__row--reverse', true)}
    </div>
  </section>`;
}

export function renderCertificates(lang, t, certificates = []) {
  if (!certificates.length) return '';
  const c = t.info;
  const cards=certificates.map(record=>renderCertificateCard(lang,t,record)).join('');

  return `<section class="section info-certificates" id="certificates">
    <div class="container">
      <p class="eyebrow">XPMED</p>
      <h2>${e(c.certificatesTitle)}</h2>
      <p class="info-certificates__intro">${e(c.certificatesDescription)}</p>
      <div class="certificate-grid">${cards}</div>
      <div class="certificate-request">
        <p>${e(c.certificatesNote)}</p>
        <button class="button" type="button" data-open="${CONTACT_DIALOG_ID}" aria-haspopup="dialog">${e(c.requestDocuments)}</button>
      </div>
    </div>
  </section>`;
}

export function renderCertificateCard(lang,t,record){
 const c=t.info,ru=lang==='ru';
 const number=record.number||(ru?'Номер скрыт в источнике':'Number redacted in source');
 const title=`${number} · ${record.holder[lang]}`,file=record.document||record.originalUrl||record.image;
 const opener=record.document?`data-open-pdf="${e(file)}" data-pdf-title="${e(title)}" data-pdf-page="1"`:`data-open-certificate="${e(file)}" data-certificate-title="${e(title)}"`;
 const expired=Boolean(record.expiresAt&&record.expiresAt<new Date().toISOString().slice(0,10));
 const date=record.issuedAt||record.registeredAt||record.validFrom;
 const dateLabel=record.category==='fda'?(ru?'Дата решения FDA':'FDA decision date'):record.issuedAt?(ru?'Дата выдачи':'Issue date'):record.registeredAt?c.certificateRegistered:(ru?'Действует с':'Valid from');
 const meta=(label,value)=>`<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`;
 return `<article class="certificate-card" data-certificate-id="${e(record.id)}"><a class="certificate-card__frame" href="${e(file)}" ${opener} target="_blank" rel="noopener" aria-label="${e(c.openCertificate+': '+title)}"><img src="${e(record.image)}" alt="${e(c.certificateAlt+': '+number)}" width="720" height="1018" loading="lazy" decoding="async"><span class="certificate-card__zoom" aria-hidden="true">${e(c.openCertificate)} ↗</span></a><div class="certificate-card__body"><span class="certificate-card__brand">${renderBrandMark(record.brand,record.holder[lang],e)}</span><p class="certificate-card__number">${e(number)}</p><h3>${e(record.product[lang])}</h3>${expired?`<p class="certificate-card__status is-expired">${ru?'Срок действия истёк · архивный документ':'Expired · archived document'}</p>`:''}<dl class="certificate-card__meta">${meta(c.certificateHolder,record.holder[lang])}${record.issuer?meta(ru?'Выдан':'Issuer',record.issuer[lang]):''}${date?meta(dateLabel,registeredOn(date,lang)):''}${meta(ru?'Срок действия до':'Valid until',record.expiresAt?registeredOn(record.expiresAt,lang):(ru?'В документе не указан':'Not stated in the document'))}</dl>${record.sourceNote?`<p class="certificate-card__note">${e(record.sourceNote[lang])}</p>`:''}${record.sourceUrl?`<a class="text-link certificate-card__source" href="${e(record.sourceUrl)}" target="_blank" rel="noopener">${record.category==='fda'?(ru?'Запись FDA':'FDA record'):(ru?'Официальный источник':'Official source')} ↗</a>`:''}</div></article>`;
}
