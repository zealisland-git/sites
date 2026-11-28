// Small drawings used in menus and the hotbar.

const svg = (inner, vb = '0 0 32 32') => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
const S = 'stroke="#23264a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';

const ICON = {
  blade: `<path d="M25 4l3 0 0 3-13 13-3-3z" fill="#e9f0fa" ${S}/><path d="M26.5 5.5L14 18" stroke="#fff" stroke-width="1.5"/><path d="M9.5 15.5l7 7" stroke="#f2bd2e" stroke-width="3.6" stroke-linecap="round"/><path d="M11.5 20.5L6 26" stroke="#8a5a3b" stroke-width="4" stroke-linecap="round"/><circle cx="5.6" cy="26.4" r="2.2" fill="#f2bd2e" ${S}/>`,
  axe: `<path d="M8 27L20 9" stroke="#8a5a3b" stroke-width="3.6" stroke-linecap="round"/><path d="M16 6c5-3 11-1 12 6-4 0-6 1-8 4l-6-4z" fill="#dfe7f2" ${S}/><path d="M25 5c2 2 3 4 3 7" stroke="#fff" stroke-width="1.6" fill="none"/>`,
  paddle: `<path d="M12 20l-6 7" stroke="#8a5a3b" stroke-width="4.4" stroke-linecap="round"/><ellipse cx="18.5" cy="12" rx="9" ry="9.6" transform="rotate(40 18.5 12)" fill="#ff6f61" ${S}/><ellipse cx="18.5" cy="12" rx="6.3" ry="6.8" transform="rotate(40 18.5 12)" fill="none" stroke="#ffd9cf" stroke-width="1.4"/>`,
  pick: `<path d="M8 27L22 10" stroke="#8a5a3b" stroke-width="3.4" stroke-linecap="round"/><path d="M9 7c8-4 18 2 18 14-2-5-6-9-11-11-3-1-5-2-7-3z" fill="#dfe7f2" ${S}/>`,
  bow: `<path d="M9 3c14 2 19 8 20 20" fill="none" stroke="#23264a" stroke-width="5.2" stroke-linecap="round"/><path d="M9 3c14 2 19 8 20 20" fill="none" stroke="#b9733b" stroke-width="3" stroke-linecap="round"/><path d="M9 3L29 23" stroke="#f7f1e1" stroke-width="1.4"/><path d="M5 27L22 10" stroke="#8a5a3b" stroke-width="2"/><path d="M21 7l5-1-1 5z" fill="#dfe7f2" ${S}/><path d="M4 24l4 0 0 4" stroke="#ff7a45" stroke-width="2" fill="none"/>`,
  sunfruit: `<path d="M17 8c2-4 6-5 9-4-1 4-5 6-9 4z" fill="#5aa84c" ${S}/><circle cx="15.5" cy="19" r="9.5" fill="#ffb52e" ${S}/><path d="M9 17a7 7 0 0 1 5-5" stroke="#fff1c4" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M15.5 28.5c-3-3-3-15 0-19" stroke="#ff8f2e" stroke-width="1.5" fill="none"/>`,
  flask: c => `<path d="M13 5h6v7l5.5 8.5c2.4 4-.4 7.5-4.5 7.5h-8c-4.100 0-6.900-3.500-4.500-7.500L13 12z" fill="#eaf6ff" ${S}/><path d="M9.500 18h13l2 3.500c1.600 2.900-.4 5.200-3.500 5.200h-10c-3.100 0-5.100-2.300-3.500-5.200z" fill="${c}"/><circle cx="14" cy="22" r="1.500" fill="#fff" opacity=".8"/><rect x="12" y="3" width="8" height="4" rx="1.500" fill="#8a5a3b" ${S}/>`,
  bomb: `<path d="M20 9c2-4 5-4 7-2" stroke="#8a5a3b" stroke-width="2.200" fill="none"/><circle cx="27.500" cy="6.500" r="2.800" fill="#ffd23d"/><circle cx="14.500" cy="19" r="9.500" fill="#2f3048" ${S}/><rect x="17" y="7.500" width="6" height="5" rx="1.500" transform="rotate(35 20 10)" fill="#5b5c7d" ${S}/><path d="M8.500 17a6 6 0 0 1 4-4" stroke="#8d8fb5" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  pebble: `<path d="M6 19l4-8 9-3 7 6 0 8-8 5-9-2z" fill="#cfd8e3" ${S}/><path d="M10 11l5 5 11-2M15 16l3 11" stroke="#9fb0c4" stroke-width="1.500" fill="none"/>`,
  gust: `<circle cx="16" cy="16" r="10.500" fill="#dff8ff" ${S}/><path d="M9 14c4-4 8 2 12-2M9 20c4-4 8 2 13-2" stroke="#37a5cf" stroke-width="2.200" fill="none" stroke-linecap="round"/>`,
  block: `<path d="M16 4l11 6v12l-11 6-11-6V10z" fill="#ff7a45" ${S}/><path d="M16 16l11-6v12l-11 6z" fill="#d95a28"/><path d="M16 16L5 10l11-6 11 6z" fill="#ffa57f"/><path d="M16 4l11 6v12l-11 6-11-6V10zM5 10l11 6 11-6M16 16v12" fill="none" ${S}/>`,
  shield: `<path d="M16 3l10 3v9c0 7-4 11-10 14-6-3-10-7-10-14V6z" fill="#2f8f8b" ${S}/><path d="M16 6v20c-4-2.500-7-6-7-11V8z" fill="#46b3ae"/><circle cx="16" cy="14.500" r="3.600" fill="#f2bd2e" ${S}/>`,
  lock: `<rect x="7" y="14" width="18" height="14" rx="3" fill="#f2bd2e" ${S}/><path d="M11 14v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#23264a" stroke-width="2.600"/><circle cx="16" cy="20" r="2" fill="#23264a"/><path d="M16 21v3" stroke="#23264a" stroke-width="2"/>`,
  coin: `<circle cx="16" cy="16" r="12" fill="#f2bd2e" ${S}/><path d="M16 8.500l2.300 4.800 5.200.700-3.800 3.700.9 5.200-4.600-2.500-4.600 2.500.9-5.200-3.800-3.700 5.200-.7z" fill="#fff3c4"/>`,
  friend: `<circle cx="11" cy="11" r="5" fill="#ff7a45" ${S}/><circle cx="22" cy="12" r="4.400" fill="#3f8cff" ${S}/><path d="M3 27c0-6 3-9 8-9s8 3 8 9z" fill="#ff7a45" ${S}/><path d="M18 27c0-5 1-8 5-8s6 3 6 8z" fill="#3f8cff" ${S}/>`,
  target: `<circle cx="16" cy="16" r="12" fill="#fff" ${S}/><circle cx="16" cy="16" r="8" fill="#e8564f"/><circle cx="16" cy="16" r="4.500" fill="#fff"/><circle cx="16" cy="16" r="2" fill="#e8564f"/>`,
  trophy: `<path d="M10 5h12v8c0 4-2.500 7-6 7s-6-3-6-7z" fill="#f2bd2e" ${S}/><path d="M10 7H5c0 5 2 7 5.500 7M22 7h5c0 5-2 7-5.500 7" fill="none" stroke="#23264a" stroke-width="2"/><path d="M16 20v4M11 27h10l-1.500-3h-7z" fill="#b9733b" ${S}/>`,
  gear: `<path d="M16 4l2 3.600 4-.9 1 4 3.800 1.500-1.600 3.800 1.600 3.800-3.800 1.500-1 4-4-.9-2 3.600-2-3.600-4 .9-1-4-3.800-1.500L6.800 16l-1.600-3.800L9 10.700l1-4 4 .9z" fill="#9aa5c4" ${S}/><circle cx="16" cy="16" r="4" fill="#fff" ${S}/>`,
  help: `<circle cx="16" cy="16" r="12" fill="#3fb5a5" ${S}/><path d="M12 13a4 4 0 1 1 5.500 3.700c-1.200.5-1.500 1.200-1.500 2.300" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round"/><circle cx="16" cy="23" r="1.700" fill="#fff"/>`,
};
export function icon(id) {
  if (id === 'healflask') return svg(ICON.flask('#ff5d8f'));
  if (id === 'swiftflask') return svg(ICON.flask('#48c7ff'));
  if (id === 'venomflask') return svg(ICON.flask('#9be03a'));
  return svg(ICON[id] || '');
}

// Rank badge: the outline gains points as the tier rises; stripes show the division.
export function badge(rank) {
  const { tier, div, color, dark } = rank;
  const shapes = [
    'M32 6l20 7v19c0 13-8 21-20 26C20 53 12 45 12 32V13z',
    'M32 4l22 9-2 22c-1 12-8 19-20 25C20 54 13 47 12 35L10 13z',
    'M32 3l9 6 14 2-2 24c-1 12-9 20-21 26-12-6-20-14-21-26L9 11l14-2z',
    'M32 2l10 7 14-1-1 15 3 10c-2 13-12 22-26 29C18 55 8 46 6 33l3-10-1-15 14 1z',
    'M32 1l9 8 15-3-1 14 6 9c-3 15-14 26-29 34C17 55 6 44 3 29l6-9-1-14 15 3z',
    'M32 0l8 9 10-6 2 11 11 2-5 12 5 8C58 49 46 58 32 64 18 58 6 49 1 36l5-8L1 16l11-2 2-11 10 6z',
    'M32 0l7 9 10-7 2 12 13 0-6 11 6 9-9 5-1 11-11 1-11 13-11-13-11-1-1-11-9-5 6-9L0 14l13 0 2-12 10 7z',
  ];
  let mark = '';
  if (tier === 6) mark = `<path d="M32 17l4.600 9.500 10.400 1.400-7.600 7.200 1.900 10.400L32 40.500l-9.300 5 1.900-10.400-7.600-7.200 10.400-1.400z" fill="#fff6d6"/>`;
  else for (let i = 0; i <= div; i++) mark += `<path d="M20 ${38 - i * 8}l12-8 12 8" fill="none" stroke="#fff" stroke-width="4.200" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg viewBox="-3 -3 70 72" class="badge" role="img" aria-label="${rank.label}"><path d="${shapes[tier]}" fill="${dark}" stroke="#23264a" stroke-width="3" stroke-linejoin="round" transform="translate(0 2.500)"/><path d="${shapes[tier]}" fill="${color}" stroke="#23264a" stroke-width="3" stroke-linejoin="round"/><path d="${shapes[tier]}" fill="#fff" opacity=".18" transform="translate(8 5) scale(.75 .5)"/>${mark}</svg>`;
}
