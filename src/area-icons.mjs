// Anatomical icons: one 24px grid, 1.5px currentColor strokes throughout.
export const areaIconPaths={
 trauma:'M7 5c-1-3-5-1-3 1-3 1-1 5 1 4l9 9c-1 3 3 5 4 2 3 2 5-2 2-3L11 9c1-3-3-5-4-4Z M9 10l5 5 M11 9l4 4 M10 13l1-1m2 4 1-1',
 'joint-replacement':'M8 3v5l3 3 M16 3v4c0 2-1 3-3 4 M11 11c-2-2-5 0-3 2s5 1 5-1 M10 14v7m5-7 1 7 M16 8c3 0 4 3 2 5l-3 2',
 'sports-arthroscopy':'M7 2l2 7c1 2 4 2 5 0l1-7 M8 12c-1 2 0 4 2 4h3c2 0 3-2 2-4 M10 17l-1 5m5-5 1 5 M22 6l-7 7m3-8 3 3 M12 12h2',
 spine:'M10 2h4l1 3-3 1-3-1 1-3Z M9 8h5l1 3-3 1-4-1 1-3Z M9 14h5l2 3-4 1-4-1 1-3Z M10 20h5l1 2H9l1-2Z M6 4l3 1m6 0 3-1 M5 10l3 1m7 0 3-1 M5 16l3 1m8 0 3-1',
 neurosurgery:'M12 5c-2-4-6-2-6 1-4 0-5 5-2 7-2 4 1 7 4 6 1 3 4 2 4 0 M12 5c2-4 6-2 6 1 4 0 5 5 2 7 2 4-1 7-4 6-1 3-4 2-4 0V5 M6 6l2 2m-4 5 3-1m1 7v-4m10-9-2 2m4 5-3-1m-1 7v-4 M8 8l1 3m7-3-1 3',
 ent:'M7 9c-1-8 12-9 12-1 0 4-4 5-5 8-1 2-1 5-4 5-2 0-3-2-3-4 M10 9c0-4 6-5 6-1 0 3-4 3-4 6 M10 14h2',
 urology:'M9 4C3 1 1 8 3 14c2 5 7 4 7 0 0-2-3-3-3-5l2-5Z M15 4c6-3 8 4 6 10-2 5-7 4-7 0 0-2 3-3 3-5l-2-5Z M8 11l3 3v7m5-10-3 3v7',
 gynecology:'M9 8c-3-6-7-6-7-2 0 2 3 2 4 0 M15 8c3-6 7-6 7-2 0 2-3 2-4 0 M6 6c1 4 3 3 3 7 0 3 2 4 2 6v3m2 0v-3c0-2 2-3 2-6 0-4 2-3 3-7 M9 8c2 1 4 1 6 0',
 'general-surgery':'M3 21l8-8 3 3-8 6-3-1Z M11 13l7-10 4-1-1 4-7 10 M15 9l3 3',
 'pain-management':'M3 5c5 0 4 6 8 6s3 7 9 7 M6 2l-1 4-3 2m5-1 2-3m5 11-2 4m5-2 1-4 M17 2l-4 6h4l-2 6 7-9h-5V2Z',
 'bone-cements':'M14 3l7 7 M16 1l7 7 M17 6l-3 3 M10 7l7 7 M11 8l-7 7 5 5 7-7 M7 12l5 5 M4 15l-2 7 7-2 M3 21l-1 1 M10 11l2 2',
};
export const areaIcon=key=>`<svg class="area-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${areaIconPaths[key]||''}"/></svg>`;
