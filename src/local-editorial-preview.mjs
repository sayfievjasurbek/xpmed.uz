// Imported only by the loopback preview server, never by the production build.
import {readFile} from 'node:fs/promises';
import {render} from './render.mjs';
import ru from './i18n/ru.mjs';
import en from './i18n/en.mjs';
import {legacyListing} from './catalog-data.mjs';
import {loadAboutData} from './about-sections.mjs';
import {loadEditorialData} from './editorial-data.mjs';
export async function renderLocalEditorialPreview(pathname){
 const lang=pathname.startsWith('/en/')?'en':'ru',other=lang==='ru'?'en':'ru',translations={ru,en};
 const [index,about,editorial,catalogs]=await Promise.all([
  readFile('dist/catalog-index.json','utf8').then(JSON.parse),loadAboutData(),loadEditorialData({includeDrafts:true}),readFile('dist/catalog-library-index.json','utf8').then(JSON.parse),
 ]);
 return render(lang,translations[lang],new Date().getUTCFullYear(),index.map(legacyListing),pathname.includes('/events/')?'events-page':null,{lang:other,t:translations[other]},null,{...about,catalogs,editorial});
}
