import {partners} from './partners.mjs';
import {escape as e} from './html.mjs';
const entries=[
 ['conmed','usa',140,36],['synimed','france',380,36],['spinendos','germany',620,36],['double-medical','china',860,36],
 ['bns','china',140,550],['bonss','china',380,550],['xishan','china',620,550],['boneunion','china',860,550],
];
const countries={usa:{x:228,y:205,ru:'США',en:'USA'},france:{x:506,y:183,ru:'Франция',en:'France'},germany:{x:528,y:172,ru:'Германия',en:'Germany'},china:{x:790,y:219,ru:'Китай',en:'China'},uzbekistan:{x:678,y:202,ru:'Узбекистан',en:'Uzbekistan'}};
export function renderPartnerMap(lang){
 const title=lang==='ru'?'Мировые технологии — в Узбекистане':'Global expertise, connected to Uzbekistan';
 const logos=entries.map(([key,country,x,y],index)=>{
  const p=partners.find(p=>p.key===key)||{name:'BNS',logo:'/images/academy/partners/bns-neo-science.webp'};
  return `<a class="map-partner" href="${lang==='en'?'/en':''}/brands/${'#'+key}" style="--logo-x:${x/10}%;--logo-y:${y/6}%" aria-label="${e(p.name+' · '+countries[country][lang])}"><img src="${e(p.darkLogo||p.logo)}"${p.darkNegative?' class="is-negative-mark"':''} alt="${e(p.name)}" loading="lazy" decoding="async"><span>${e(p.name)}<small>${e(countries[country][lang])}</small></span></a>`;
 }).join('');
 const lines=entries.map(([key,country,x,y],index)=>{const pin=countries[country];return `<path class="map-connection" pathLength="1" style="--line-delay:${index*110}ms" d="M${x} ${y<300?y+42:y-42} Q${x} ${pin.y+ (y<300?-70:120)} ${pin.x} ${pin.y}"/>`;}).join('');
 return `<div class="partner-map" data-partner-map><svg class="partner-map__drawing" viewBox="0 0 1000 600" role="img" aria-label="${e(title)}"><image href="/home/world-map.svg" width="1000" height="600"/>${lines}${Object.entries(countries).map(([key,p])=>`<g class="map-pin${key==='uzbekistan'?' map-pin--home':''}"><circle cx="${p.x}" cy="${p.y}" r="${key==='uzbekistan'?7:4}"/><text x="${p.x+(key==='france'?-10:10)}" y="${p.y+(key==='france'?20:key==='germany'?-15:5)}"${key==='france'?' text-anchor="end"':''}>${e(p[lang])}</text></g>`).join('')}</svg><div class="map-partners">${logos}</div></div>`;
}
