import {escape as e} from './html.mjs';
import {splitEvents,editorialToday} from './editorial-engine.js';
export const editorialCopy=lang=>lang==='ru'?{
 innovations:'Новые технологии в хирургии',events:'Ближайшие конференции и курсы',allEvents:'Все события →',more:'Подробнее →',draft:'Черновик · пример',preview:'Локальный предпросмотр. Примеры не публикуются; даты и площадки условные.',pageTitle:'События',pageDescription:'Конференции, курсы и мастер-классы XPmed.',upcoming:'Ближайшие события',empty:'Новые события скоро будут объявлены',archive:'Прошедшие события',archiveEmpty:'Архив событий пока пуст',types:{conference:'Конференция',course:'Курс',workshop:'Мастер-класс'}
}:{
 innovations:'New technologies in surgery',events:'Upcoming conferences and courses',allEvents:'All events →',more:'Learn more →',draft:'Draft · placeholder',preview:'Local preview. Examples are not published; dates and venues are illustrative.',pageTitle:'Events',pageDescription:'XPmed conferences, courses and workshops.',upcoming:'Upcoming events',empty:'New events will be announced soon',archive:'Past events',archiveEmpty:'The events archive is empty',types:{conference:'Conference',course:'Course',workshop:'Workshop'}
};
export const localizedEditorialLink=(link,lang)=>lang==='en'&&link.startsWith('/')&&!link.startsWith('/en/')?'/en'+link:link;
const external=link=>/^https?:/.test(link)?' target="_blank" rel="noopener"':'';
const draftBadge=(item,copy)=>item.draft?`<span class="editorial-draft">${e(copy.draft)}</span>`:'';
const previewNotice=(items,copy)=>items.some(i=>i.draft)?`<p class="editorial-preview-note">${e(copy.preview)}</p>`:'';
export function renderInnovations(lang,items=[]){
 if(!items.length)return '';
 const c=editorialCopy(lang),featured=items.find(i=>i.featured)||items[0],selected=[featured,...items.filter(i=>i.id!==featured.id)].slice(0,4);
 const cards=selected.map((item,index)=>{
  const contact=item.contact===true,tag=contact?'div':'a';
  const attributes=contact?' class="innovation-card__body"':` href="${e(localizedEditorialLink(item.link,lang))}"${external(item.link)}`;
  const size=item.imageWidth&&item.imageHeight?` width="${item.imageWidth}" height="${item.imageHeight}" style="max-width:min(100%,${item.imageWidth}px);max-height:min(100%,${item.imageHeight}px)"`:'';
  const action=contact?`<button type="button" class="innovation-card__more" data-open="contact-dialog" aria-haspopup="dialog">${lang==='ru'?'Связаться с нами →':'Contact us →'}</button>`:`<span class="innovation-card__more">${e(c.more)}</span>`;
  return `<article class="innovation-card${index?'':' innovation-card--featured'}" data-innovation-id="${e(item.id)}"><${tag}${attributes}><div class="innovation-card__image"><img src="${e(item.image)}" alt="${e(item.name[lang])}"${size} loading="lazy" decoding="async"></div><div class="innovation-card__copy">${draftBadge(item,c)}<h3>${e(item.name[lang])}</h3><p>${e(item.text[lang])}</p>${action}</div></${tag}></article>`;
 }).join('');
 return `<section class="home-innovations section" aria-labelledby="innovations-title"><div class="container"><header class="editorial-heading"><p class="eyebrow">XPMED INNOVATIONS</p><h2 id="innovations-title">${e(c.innovations)}</h2>${previewNotice(selected,c)}</header><div class="innovation-grid" style="--innovation-rows:${Math.max(1,selected.length-1)}" aria-label="${e(c.innovations)}">${cards}</div></div></section>`;
}
const dateOf=iso=>new Date(iso+'T12:00:00Z');
export function renderEventRow(lang,item,{hidden=false}={}){
 const c=editorialCopy(lang),locale=lang==='ru'?'ru-RU':'en-GB',start=dateOf(item.startDate),end=dateOf(item.endDate);
 const month=new Intl.DateTimeFormat(locale,{month:'short',year:'numeric',timeZone:'UTC'}).format(start);
 const formatter=new Intl.DateTimeFormat(locale,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
 const range=item.startDate===item.endDate?formatter.format(start):formatter.formatRange(start,end);
 return `<li class="event-row" data-event-row data-event-id="${e(item.id)}" data-start-date="${e(item.startDate)}" data-end-date="${e(item.endDate)}"${hidden?' hidden':''}><a href="${e(localizedEditorialLink(item.link,lang))}"${external(item.link)}><time class="event-date" datetime="${e(item.startDate)}" aria-label="${e(range)}"><strong>${start.getUTCDate().toString().padStart(2,'0')}</strong><span>${e(month)}</span></time><span class="event-place"><strong>${e(item.city[lang])}</strong><span>${e(item.venue[lang])}</span></span><span class="event-copy">${draftBadge(item,c)}<span class="event-type">${e(c.types[item.type])}</span><span class="event-name">${e(item.title[lang])}</span><span class="event-range">${e(range)}</span></span><span class="event-more">${e(c.more)}</span></a></li>`;
}
export function renderUpcomingEvents(lang,events=[],today=editorialToday()){
 const {upcoming}=splitEvents(events,today);if(!upcoming.length)return '';
 const c=editorialCopy(lang);
 return `<section class="home-events section" aria-labelledby="upcoming-events-title" data-events-root data-events-limit="4"><div class="container"><header class="editorial-heading"><h2 id="upcoming-events-title">${e(c.events)}</h2>${previewNotice(upcoming,c)}</header><ul class="events-list" data-events-upcoming>${upcoming.map((item,i)=>renderEventRow(lang,item,{hidden:i>=4})).join('')}</ul><a class="text-link events-all" href="${lang==='en'?'/en':''}/events/">${e(c.allEvents)}</a></div></section>`;
}
export function renderEventsPage(lang,events=[],today=editorialToday()){
 const c=editorialCopy(lang),{upcoming,past}=splitEvents(events,today);
 return `<section class="info-hero sp-dark hex-pattern"><div class="container"><p class="eyebrow">XPMED</p><h1>${e(c.pageTitle)}</h1><p>${e(c.pageDescription)}</p></div></section><div class="events-page container" data-events-root>${previewNotice(events,c)}<section class="section" aria-labelledby="events-upcoming-title"><h2 id="events-upcoming-title">${e(c.upcoming)}</h2><p class="events-empty" data-events-empty${upcoming.length?' hidden':''}>${e(c.empty)}</p><ul class="events-list" data-events-upcoming>${upcoming.map(item=>renderEventRow(lang,item)).join('')}</ul></section><section class="section events-archive" aria-labelledby="events-archive-title"><h2 id="events-archive-title">${e(c.archive)}</h2><p class="events-empty" data-events-archive-empty${past.length?' hidden':''}>${e(c.archiveEmpty)}</p><ul class="events-list" data-events-past>${past.map(item=>renderEventRow(lang,item)).join('')}</ul></section></div>`;
}
