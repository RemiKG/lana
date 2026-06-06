// Surface 4 — Transparencia. A clean, reassuring transparency page, warm in tone:
// "¿Dónde está mi dinero?" Plain-language trust rows + AI disclosure + the
// on-chain proof link (for the curious / judges), hidden from grandma by default.
import { node } from '../dom.js';
import { L } from '../i18n.js';
import { statusBlock } from '../icons.js';

const AV = 'assets/mascot/lana-avatar-512.png';

export function buildTransparency(nav) {
  const t = L().tr;
  const page = node(`
    <div class="page web s-tr">
      <div class="statusbar ink">${statusBlock('9:41', '#23291F')}</div>
      <div class="hd"><span class="chev backchev" data-back>‹</span><span class="t">${t.title}</span><span class="sh">🛡️</span></div>
      <div class="app page-scroll">
        <div class="hero">
          <h1>${t.h1}</h1>
          <p>${t.lead}</p>
        </div>
        <div class="grp">
          <div class="row"><div class="ic" style="background:var(--sky-wash)">🪙</div><div class="tx"><b>${t.r1T}</b><p>${t.r1P}</p></div></div>
          <div class="row"><div class="ic" style="background:#FBE7BD">🏦</div><div class="tx"><b>${t.r2T}</b><p>${t.r2P}</p></div></div>
          <div class="row"><div class="ic" style="background:#EAF5FA">⏱️</div><div class="tx"><b>${t.r3T}</b><p>${t.r3P}</p></div></div>
        </div>
        <div class="ai">
          <div class="av"><img src="${AV}" alt="Lana"></div>
          <div class="tx">${t.ai}</div>
        </div>
        <div class="chain" data-cmp><span class="dot"></span>${t.chain}<span class="lk">${t.chainLink}</span></div>
        <div class="foot">${t.foot}</div>
      </div>
    </div>`);

  page.querySelector('[data-back]').addEventListener('click', () => nav.back());
  page.querySelector('[data-cmp]').addEventListener('click', () => nav.go('comprobante'));
  return page;
}
