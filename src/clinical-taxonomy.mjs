import {legacyCategoryAreas} from './catalog-engine.js';
export {legacyCategoryAreas,productAreas,inArea} from './catalog-engine.js';
import {hallAreaAssignments} from './hall-clinical-areas.mjs';
export const productTypes=['implants','instruments','equipment'];

// Client-approved order and manufacturer memberships; independent of product records.
export const clinicalAreas={
  "trauma": {
    "label": {
      "ru": "Травматология",
      "en": "Trauma"
    },
    "description": {
      "ru": "Пластины, винты и интрамедуллярные системы для фиксации переломов и восстановления костей.",
      "en": "Plates, screws and intramedullary systems for fracture fixation and bone reconstruction."
},
    "manufacturers": [
      "double",
      "boneunion"
    ],
    "subcategories": [
      "plates-fixation",
      "screws",
      "nails",
      "external-fixation",
      "pediatric",
      "patella",
      "instruments",
      "power-systems",
      "blades",
      "burs",
      "powered-accessories"
    ]
  },
  "joint-replacement": {
    "label": {
      "ru": "Эндопротезирование",
      "en": "Joint replacement"
    },
    "description": {
      "ru": "Импланты и инструменты для эндопротезирования тазобедренного, коленного и плечевого суставов.",
      "en": "Implants and instruments for hip, knee and shoulder joint replacement."
},
    "manufacturers": [
      "double",
      "synimed"
    ],
    "subcategories": [
      "hip",
      "knee",
      "shoulder",
      "radius",
      "instruments",
      "blades"
    ]
  },
  "sports-arthroscopy": {
    "label": {
      "ru": "Спортивная медицина и артроскопия",
      "en": "Sports medicine & arthroscopy"
    },
    "description": {
      "ru": "Импланты и инструменты для восстановления связок, сухожилий и менисков при артроскопических вмешательствах.",
      "en": "Implants and instruments for ligament, tendon and meniscus repair during arthroscopic procedures."
},
    "manufacturers": [
      "conmed",
      "double",
      "bonss",
      "xishan"
    ],
    "subcategories": [
      "shoulder",
      "knee",
      "hip",
      "small-joint",
      "anchors",
      "meniscus",
      "resection",
      "fluid-management",
      "arthroscopy-electrosurgery",
      "manual-instruments",
      "instruments",
      "scopes"
    ]
  },
  "spine": {
    "label": {
      "ru": "Хирургия позвоночника",
      "en": "Spine surgery"
    },
    "description": {
      "ru": "Импланты и инструменты для шейного, грудного и поясничного отделов позвоночника.",
      "en": "Implants and instruments for the cervical, thoracic and lumbar spine."
},
    "manufacturers": [
      "double",
      "spinendos",
      "bonss",
      "xishan",
      "boneunion",
      "synimed"
    ],
    "subcategories": [
      "cervical",
      "thoracolumbar",
      "minimally-invasive",
      "sacroiliac",
      "mesh",
      "endoscopic-spine",
      "instruments"
    ]
  },
  "neurosurgery": {
    "label": {
      "ru": "Нейрохирургия",
      "en": "Neurosurgery"
    },
    "description": {
      "ru": "Инструменты и хирургические системы для вмешательств на головном мозге и нервных структурах.",
      "en": "Instruments and surgical systems for procedures involving the brain and neural structures."
},
    "manufacturers": [
      "double",
      "xishan",
      "bns",
      "synimed",
      "bonss"
    ],
    "subcategories": []
  },
  "ent": {
    "label": {
      "ru": "Оториноларингология (ЛОР)",
      "en": "ENT"
    },
    "description": {
      "ru": "Инструменты и хирургические системы для операций на ухе, носу и околоносовых пазухах.",
      "en": "Instruments and surgical systems for ear, nose and sinus procedures."
},
    "manufacturers": [
      "bonss"
    ],
    "subcategories": []
  },
  "urology": {
    "label": {
      "ru": "Урология",
      "en": "Urology"
    },
    "description": {
      "ru": "Электрохирургические технологии и инструменты для урологических вмешательств.",
      "en": "Electrosurgical technologies and instruments for urological procedures."
},
    "manufacturers": [
      "bonss"
    ],
    "subcategories": []
  },
  "gynecology": {
    "label": {
      "ru": "Гинекология",
      "en": "Gynecology"
    },
    "description": {
      "ru": "Электрохирургические технологии и инструменты для гинекологических вмешательств.",
      "en": "Electrosurgical technologies and instruments for gynecological procedures."
},
    "manufacturers": [
      "bonss"
    ],
    "subcategories": []
  },
  "general-surgery": {
    "label": {
      "ru": "Общая хирургия",
      "en": "General surgery"
    },
    "description": {
      "ru": "Инструменты, системы визуализации и оборудование для открытой и лапароскопической хирургии.",
      "en": "Instruments, visualization systems and equipment for open and laparoscopic surgery."
},
    "manufacturers": [
      "conmed",
      "xishan",
      "bonss"
    ],
    "subcategories": [
      "access-insufflation",
      "laparoscopic-instruments",
      "smoke-evacuation",
      "electrosurgery",
      "cameras",
      "light-sources",
      "monitors",
      "scopes",
      "video-accessories",
      "surgical-imaging"
    ]
  },
  "pain-management": {
    "label": {
      "ru": "Интервенционное лечение хронической боли",
      "en": "Interventional pain management"
    },
    "description": {
      "ru": "Инструменты и технологии для интервенционных процедур при хронической боли.",
      "en": "Instruments and technologies for interventional procedures in chronic pain management."
},
    "manufacturers": [
      "bns"
    ],
    "subcategories": []
  },
  "bone-cements": {
    "label": {
      "ru": "Костные цементы",
      "en": "Bone cements"
    },
    "description": {
      "ru": "Костные цементы, канюли и инструменты для фиксации имплантов и вертебропластики.",
      "en": "Bone cements, cannulas and instruments for implant fixation and vertebroplasty."
},
    "manufacturers": [
      "synimed"
    ],
    "subcategories": [
      "cements",
      "cement-instruments"
    ]
  }
};
// The subsequent HALL instruction extends the original manufacturer table.
for(const key of ['trauma','joint-replacement','spine','neurosurgery','ent','general-surgery']){
 const area=clinicalAreas[key];
 area.subcategories=[...new Set([...area.subcategories,'power-systems','blades','burs','powered-accessories'])];
 if(!area.manufacturers.includes('conmed'))area.manufacturers.push('conmed');
}
// Implants/anatomical groups, then manual instruments, then powered equipment/accessories.
export const subcategoryRank = sub => ['power-systems','blades','burs','powered-accessories','resection','fluid-management','arthroscopy-electrosurgery','cameras','light-sources','monitors','scopes','video-accessories','surgical-imaging','access-insufflation','smoke-evacuation','electrosurgery'].includes(sub) ? 2 : ['instruments','manual-instruments','cement-instruments','laparoscopic-instruments','endoscopic-spine'].includes(sub) ? 1 : 0;
for (const area of Object.values(clinicalAreas)) area.subcategories.sort((a,b) => subcategoryRank(a)-subcategoryRank(b));
export const orderedSubcategories = (area, values) => [...new Set(values)].filter(Boolean).sort((a,b) => {
 const order = clinicalAreas[area]?.subcategories || [];
 const rank = subcategoryRank(a)-subcategoryRank(b);
 return rank || (order.includes(a)?order.indexOf(a):999)-(order.includes(b)?order.indexOf(b):999);
});
export function orderAreaProducts(products) {
 const group = p => subcategoryRank(p.taxonomySubcategory) === 2 ? 2 : p.productType === 'implants' ? 0 : p.productType === 'equipment' ? 2 : 1;
 return [...products].sort((a,b) => group(a)-group(b));
}
export const manufacturerName=key=>({double:'Double Medical',conmed:'CONMED',synimed:'Synimed',spinendos:'SPINENDOS',bonss:'BONSS',xishan:'Xishan',boneunion:'Boneunion Medical',bns:'BNS'})[key]||key;
export const areaManufacturers=Object.fromEntries(Object.entries(clinicalAreas).map(([key,area])=>[key,area.manufacturers]));
export const onRequest=lang=>lang==='ru'?'Продукция по запросу':'Products on request';

export const subcategoryLabels={
  hip:{ru:'Тазобедренный сустав',en:'Hip'},knee:{ru:'Коленный сустав',en:'Knee'},shoulder:{ru:'Плечевой сустав',en:'Shoulder'},radius:{ru:'Лучевая кость',en:'Radius'},
  instruments:{ru:'Инструменты',en:'Instruments'},'plates-fixation':{ru:'Пластины и устройства фиксации',en:'Plates & fixation devices'},screws:{ru:'Винты',en:'Screws'},nails:{ru:'Интрамедуллярные системы',en:'Intramedullary systems'},'external-fixation':{ru:'Внешняя фиксация',en:'External fixation'},pediatric:{ru:'Детская травматология',en:'Pediatric trauma'},patella:{ru:'Фиксация надколенника',en:'Patella fixation'},
  cervical:{ru:'Шейный отдел',en:'Cervical'},thoracolumbar:{ru:'Грудопоясничный отдел',en:'Thoracolumbar'},'minimally-invasive':{ru:'Малоинвазивная хирургия',en:'Minimally invasive surgery'},sacroiliac:{ru:'Крестцово-подвздошное сочленение',en:'Sacroiliac'},mesh:{ru:'Сетки',en:'Mesh'},'endoscopic-spine':{ru:'Эндоскопическая хирургия',en:'Endoscopic spine surgery'},
  'small-joint':{ru:'Мелкие суставы',en:'Small joints'},anchors:{ru:'Шовные якоря и фиксация',en:'Anchors & fixation'},meniscus:{ru:'Мениск',en:'Meniscus'},resection:{ru:'Резекция: шейверы и боры',en:'Resection: shavers & burs'},'fluid-management':{ru:'Управление жидкостью',en:'Fluid management'},'arthroscopy-electrosurgery':{ru:'Электрохирургическая артроскопия',en:'Electrosurgical arthroscopy'},'manual-instruments':{ru:'Ручные инструменты',en:'Manual instruments'},
  cameras:{ru:'Камеры',en:'Cameras'},'light-sources':{ru:'Источники света',en:'Light sources'},monitors:{ru:'Мониторы',en:'Monitors'},scopes:{ru:'Эндоскопы и принадлежности',en:'Scopes & accessories'},'video-accessories':{ru:'Видеостойки и принадлежности',en:'Video carts & accessories'},'surgical-imaging':{ru:'Хирургическая визуализация',en:'Surgical imaging'},
  'access-insufflation':{ru:'Доступ и инсуффляция',en:'Access & insufflation'},'laparoscopic-instruments':{ru:'Лапароскопические инструменты',en:'Laparoscopic instruments'},'smoke-evacuation':{ru:'Эвакуация хирургического дыма',en:'Surgical smoke evacuation'},electrosurgery:{ru:'Электрохирургия',en:'Electrosurgery'},
  'power-systems':{ru:'Силовые системы',en:'Power systems'},blades:{ru:'Лезвия и пилы',en:'Blades & saws'},burs:{ru:'Боры и фрезы',en:'Burs & routers'},'powered-accessories':{ru:'Насадки и принадлежности',en:'Attachments & accessories'},
  cements:{ru:'Костные цементы',en:'Bone cements'},'cement-instruments':{ru:'Инструменты и канюли',en:'Instruments & cannulas'},
};

export const productTypeLabels={
  implants:{ru:'Импланты',en:'Implants'},instruments:{ru:'Инструменты',en:'Instruments'},equipment:{ru:'Оборудование',en:'Equipment'},
};

const textOf=s=>`${s.slug||''} ${s.name?.en||s.name_en||''}`.toLowerCase();
const originalSub=s=>(s.subcategories?.[0]||s.subcategory||'');

function traumaSubcategory(s){
  const sub=originalSub(s), text=textOf(s);
  if(s.category==='trauma-instrument-sets')return'instruments';
  if(sub.includes('external-fixation'))return'external-fixation';
  if(sub.includes('pediatric'))return'pediatric';
  if(sub.includes('patella'))return'patella';
  if(sub.includes('intramedullary'))return'nails';
  if(/\bscrew\b|bolt|washer/.test(text))return'screws';
  return'plates-fixation';
}

function spineSubcategory(s){
  if(s.category==='spine-instrument-sets')return'instruments';
  if(s.category==='endoscopic-spine-surgery')return'endoscopic-spine';
  return({cervical:'cervical',thoracolumbar:'thoracolumbar','spine-mis':'minimally-invasive',sacroiliac:'sacroiliac','spinal-mesh':'mesh'})[originalSub(s)]||'thoracolumbar';
}

function sportsSubcategory(s){
  const c=s.category, sub=originalSub(s), text=textOf(s);
  if(c==='sports-instrument-sets')return'instruments';
  if(c==='shoulder-arthroscopy'||c==='arthroscopy')return'shoulder';
  if(c==='knee-arthroscopy')return'knee';
  if(c==='hip-arthroscopy')return'hip';
  if(c==='small-joint-arthroscopy')return'small-joint';
  if(c==='arthroscopy-resection')return'resection';
  if(c==='arthroscopy-fluid-management')return'fluid-management';
  if(c==='arthroscopy-electrosurgery')return'arthroscopy-electrosurgery';
  if(c==='arthroscopy-manual-instruments')return'manual-instruments';
  if(sub.includes('meniscus')||/menisc/.test(text))return'meniscus';
  if(sub.includes('anchor')||/anchor/.test(text))return'anchors';
  if(sub==='knee'||sub.includes('knee')||/knee|cruciate|cfloop/.test(text))return'knee';
  if(sub.includes('syndesmosis')||sub.includes('ac-joint'))return'anchors';
  return'anchors';
}

function visualizationSubcategory(s){
  if(s.category==='imaging')return'surgical-imaging';
  const text=textOf(s);
  if(/camera/.test(text))return'cameras';
  if(/light source|light guide/.test(text))return'light-sources';
  if(/monitor/.test(text))return'monitors';
  if(/arthroscope|laparoscope|scope|cannula|sheath|bridge/.test(text))return'scopes';
  return'video-accessories';
}

function poweredSubcategory(s){
  const text=textOf(s);
  if(/blade|saw|rasp/.test(text))return'blades';
  if(/\bbur\b|burs|router/.test(text))return'burs';
  if(/system|console|powerpro|titan|micropower|microfree|osteon$|e9000/.test(text))return'power-systems';
  return'powered-accessories';
}

// Per-system exceptions may be added for reviewed partner-catalog imports.
export const systemOverrides={
  'synimed/synicem-vertebroplasty-cannula':{area:'bone-cements',subcategory:'cement-instruments',type:'instruments'},
};

// Classification changes presentation only. Original category, references and source evidence remain intact.
export function classifySystem(s){
  const override=systemOverrides[s.brand+'/'+s.slug];
  if(override)return{...override};
  const c=s.category;
  if(c==='hall-powered-instruments'){
    const areas=hallAreaAssignments[s.slug];
    if(!areas)throw Error(`Missing reviewed HALL placement: ${s.slug}`);
    return{area:areas[0],areas:[...areas],subcategory:poweredSubcategory(s),type:/blade|bur|saw|rasp|attachment/i.test(textOf(s))?'instruments':'equipment'};
  }
  if(['endoscopy-visualization','imaging'].includes(c))return{area:/arthroscop|cannulas|sheath-and-bridge/.test(textOf(s))?'sports-arthroscopy':'general-surgery',subcategory:visualizationSubcategory(s),type:'equipment'};
  const area=legacyCategoryAreas[c]||'';
  switch(area){
    case 'joint-replacement':return{area,subcategory:c==='arthroplasty-instrument-sets'?'instruments':(['hip','knee','shoulder','radius'].includes(originalSub(s))?originalSub(s):'hip'),type:c==='arthroplasty-instrument-sets'?'instruments':'implants'};
    case 'trauma':return{area,subcategory:traumaSubcategory(s),type:c==='trauma-instrument-sets'?'instruments':'implants'};
    case 'spine':return{area,subcategory:spineSubcategory(s),type:['spine-implants','spine'].includes(c)?'implants':'instruments'};
    case 'sports-arthroscopy':return{area,subcategory:sportsSubcategory(s),type:['sports-medicine','arthroscopy','shoulder-arthroscopy','knee-arthroscopy','hip-arthroscopy','small-joint-arthroscopy'].includes(c)?'implants':['arthroscopy-fluid-management','arthroscopy-electrosurgery','arthroscopy-resection'].includes(c)?'equipment':'instruments'};
    case 'endoscopy-visualization':return{area,subcategory:visualizationSubcategory(s),type:'equipment'};
    case 'general-surgery':return{area,subcategory:c,type:c==='laparoscopic-instruments'?'instruments':'equipment'};
    case 'powered-instruments':return{area,subcategory:poweredSubcategory(s),type:/blade|bur|saw|rasp|attachment/i.test(textOf(s))?'instruments':'equipment'};
    case 'bone-cements':return{area,subcategory:c==='bone-cements'?'cements':'cement-instruments',type:c==='bone-cements'?'implants':'instruments'};
    default:return{area:'',subcategory:'',type:''};
  }
}

export const areaKeys=Object.keys(clinicalAreas);
// Russian needs three forms; used by the Products menu and the homepage tiles.
export const productCount=(lang,count)=>lang==='en'
  ? `${count} ${count===1?'product':'products'}`
  : `${count} ${count%10===1&&count%100!==11?'продукт':count%10>=2&&count%10<=4&&(count%100<12||count%100>14)?'продукта':'продуктов'}`;
export const taxonomyLabel=(lang,key)=>clinicalAreas[key]?.label?.[lang]||subcategoryLabels[key]?.[lang]||productTypeLabels[key]?.[lang]||key;
export const areaRoute=(lang,area,subcategory='')=>(lang==='en'?'/en':'')+'/catalog/'+area+'/'+(subcategory?subcategory+'/':'');
export function parseTaxonomyScope(scope){
  if(typeof scope!=='string')return null;
  const [area,subcategory]=scope.split('/');
  if(!clinicalAreas[area]||subcategory&&!clinicalAreas[area].subcategories.includes(subcategory))return null;
  return{area,subcategory:subcategory||''};
}
