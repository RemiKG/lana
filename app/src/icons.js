// Hand-authored inline SVG chrome, lifted verbatim from the design package so
// nothing drifts off-style. `c` is the fill colour (chat uses #0d1411, web uses #23291F).

export const statusbar = (c = '#0d1411') => `
  <svg width="20" height="13" viewBox="0 0 20 13"><g fill="${c}"><rect x="0" y="8" width="3.2" height="5" rx="1"/><rect x="4.6" y="5.5" width="3.2" height="7.5" rx="1"/><rect x="9.2" y="3" width="3.2" height="10" rx="1"/><rect x="13.8" y="0.5" width="3.2" height="12.5" rx="1"/></g></svg>
  <svg width="18" height="13" viewBox="0 0 18 13"><path d="M9 2.5c2.6 0 5 1 6.8 2.7l-1.4 1.4A7.6 7.6 0 0 0 9 5.4 7.6 7.6 0 0 0 3.6 6.6L2.2 5.2A9.6 9.6 0 0 1 9 2.5z" fill="${c}"/><path d="M9 7.2c1.3 0 2.5.5 3.4 1.4L9 12 5.6 8.6A4.8 4.8 0 0 1 9 7.2z" fill="${c}"/></svg>
  <svg width="26" height="13" viewBox="0 0 26 13"><rect x="0.5" y="0.5" width="22" height="12" rx="3.2" fill="none" stroke="${c}" stroke-opacity=".4"/><rect x="2" y="2" width="17.5" height="9" rx="2" fill="${c}"/><rect x="23.5" y="4" width="1.8" height="5" rx="1" fill="${c}" fill-opacity=".4"/></svg>`;

export const verify = `
  <svg class="verify" viewBox="0 0 24 24"><path fill="#25D366" d="M12 2l2.4 1.8 3 .1 1 2.8 2.4 1.7-.8 2.9.8 2.9-2.4 1.7-1 2.8-3 .1L12 22l-2.4-1.8-3-.1-1-2.8L3.2 15l.8-2.9L3.2 9l2.4-1.7 1-2.8 3-.1z"/><path fill="#fff" d="M10.6 14.6l-2.3-2.3 1.1-1.1 1.2 1.2 3.4-3.4 1.1 1.1z"/></svg>`;

export const waVideo = `<svg width="22" height="22" viewBox="0 0 24 24" fill="#54656F"><path d="M17 10.5V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3.5l4 4v-11l-4 4z"/></svg>`;
export const waCall  = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#54656F"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.4 0 .8-.3 1l-2.2 2.2z"/></svg>`;

export const mic = `<svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3z"/><path d="M19 11a1 1 0 0 0-2 0 5 5 0 0 1-10 0 1 1 0 0 0-2 0 7 7 0 0 0 6 6.9V21a1 1 0 0 0 2 0v-3.1A7 7 0 0 0 19 11z"/></svg>`;

export const gear = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#5E6356"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9 4a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2l-.4-2.6H9.9l-.4 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 3 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2l.4 2.6h4.2l.4-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/></svg>`;

// status bar block (right cluster) with leading time
export const statusBlock = (time, c) =>
  `<span>${time}</span><span class="right">${statusbar(c)}</span>`;
