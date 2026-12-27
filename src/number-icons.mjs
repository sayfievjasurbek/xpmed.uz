// A single 24px grid and 1.5px stroke for the homepage figures.
const paths=[
 '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
 '<circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="3.5" ry="8.5"/><path d="M4 9h16M4 15h16"/>',
 '<path d="M4 21V5h16v16M2 21h20M10 21v-5h4v5M10 7h4m-2-2v4M7 12h2m6 0h2"/>',
 '<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v3"/>',
 '<path d="M3 12h4l3-7 4 14 3-7h4M5 4H3v4m16 12h2v-4"/>',
 '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
 '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14M6 9h3m-3 4h3m6-4h3m-3 4h3"/>',
 '<path d="m2 8 10-5 10 5-10 5-10-5Zm4 2v7c4 3 8 3 12 0v-7m4-2v8"/>',
];
export const numberIcon=index=>`<svg class="number-tile__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[index]}</svg>`;
