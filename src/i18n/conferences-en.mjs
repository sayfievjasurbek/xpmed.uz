// XPMED's conferences. The page is a hub: a short header, then one record
// per conference. ICOST is the only one so far; its wording comes from the
// congress site's own English version. Same shape as the Russian file,
// array lengths included.
export default {
  metaTitle: 'XPMED conferences — international congresses in orthopedics and surgery',
  metaDescription: 'XPMED international congresses for surgeons: orthopedics, spine surgery, trauma, arthroscopy and sports medicine.',
  hub: {
    eyebrow: 'XPMED conferences',
    title: 'International congresses for surgeons',
    intro: 'XPMED runs international congresses where surgeons share experience and work through current techniques. The congresses and their programmes are below.',
    upcoming: 'Next congress',
  },
  items: [
    {
      id: 'icost',
    title: 'XPMED ICOST',
    metaTitle: 'XPMED ICOST — International Congress of Orthopedics, Spine and Trauma',
    metaDescription: 'The annual XPMED ICOST congress: neurosurgery, arthroplasty and trauma, arthroscopy and sports medicine.',
    site: 'https://www.xpmed-icost.com',
    siteAction: 'Visit the congress site',

    hero: {
      eyebrow: 'Annual international congress',
      title: 'XPMED ICOST',
      subtitle: 'International Congress of Orthopedics, Spine and Trauma',
      motto: 'Rethinking human mobility',
      image: 'Tashkent, where the congress is held',
    },

    about: {
      eyebrow: 'About the congress',
      title: 'The global congress on orthopedic engineering and surgical science',
      intro: 'The congress is designed as a practical space for specialists to share their experience and discuss the latest developments in orthopedics.',
      points: [
        {title: 'Educational exchange', text: 'Experienced surgeons and researchers lead sessions that bring real value to daily clinical practice.'},
        {title: 'Surgical innovation', text: 'How new technologies and modern materials improve patient mobility and long-term recovery.'},
        {title: 'Professional community', text: 'A growing network of peers setting the standard for high-quality care and professional collaboration.'},
      ],
    },

    tracks: {
      eyebrow: 'Symposium overview',
      title: 'Three tracks',
      items: [
        {
          id: 'neurosurgery',
          name: 'Neurosurgery',
          lead: 'MISS in the lumbar spine: the basics and principles of UBE and tubular surgery.',
          topics: ['Advanced spinal endoscopy', 'Minimally invasive decompression (MID)', 'Clinical integration of MISS'],
          image: 'Spine surgery',
        },
        {
          id: 'arthroplasty',
          name: 'Arthroplasty and trauma',
          lead: 'Modern trends: the basics and principles of robotic systems and minimally invasive fixation.',
          topics: ['Robotic-assisted arthroplasty', 'Minimally invasive fixation (MIF)', 'Modern osteosynthesis in surgical protocols'],
          image: 'Arthroplasty and trauma',
        },
        {
          id: 'sports',
          name: 'Arthroscopy and sports medicine',
          lead: 'Advanced knee and shoulder arthroscopy: anatomic reconstruction and graft selection.',
          topics: ['Anatomic reconstruction', 'Evidence-based graft selection', 'Advanced intra-articular visualization'],
          image: 'Arthroscopy and sports medicine',
        },
      ],
    },

    edition: {
      eyebrow: 'Past congresses',
      title: 'ICOST 2026',
      ordinal: '3rd congress',
      date: '1 May 2026',
      venue: 'Hilton, Tashkent',
      text: 'Around 400 orthopedic surgeons and medical specialists, a local healthcare network and an international delegation.',
      links: [
        {label: 'Program', path: '/program'},
        {label: 'Speakers', path: '/speakers'},
        {label: 'Abstracts', path: '/abstracts'},
      ],
      image: 'Hilton, Tashkent',
    },

    partners: {
      eyebrow: 'Partners',
      title: 'Congress partners',
      text: 'The manufacturers and professional societies that support XPMED ICOST.',
    },

    cta: {
      title: 'Follow the next XPMED ICOST congress',
      text: 'Dates, programme and registration are published on the congress site.',
    },
    },
  ],
};
