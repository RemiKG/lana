// Home / launcher — calm, premium web style: cream base, ~60% whitespace, the
// lamb lockup, the tagline, and the two demo entry points (Rosa / Carmen) plus
// the three web screens. Inferred surface (not in the static renders), styled to
// match the IDEA's warmth and the design system.
import { node } from '../dom.js';
import { L } from '../i18n.js';
import { statusBlock } from '../icons.js';

export function buildHome(nav) {
  const t = L().home;
  const page = node(`
    <div class="page web s-home">
      <div class="statusbar ink">${statusBlock('9:41', '#23291F')}</div>
      <div class="wrap">
        <div class="brand">
          <div class="disc"><img src="assets/mascot/lana-avatar.png" alt="Lana"></div>
          <div class="wm">Lana</div>
          <div class="tag">${t.tagline}</div>
        </div>
        <div class="pitch">${t.pitch}</div>

        <div class="seclbl">${t.try}</div>
        <div class="entry send" data-go="rosa">
          <div class="ed">📲</div>
          <div class="et"><b>${t.sendT}</b><span>${t.sendS}</span></div>
          <div class="ar">›</div>
        </div>
        <div class="entry recv" data-go="carmen">
          <div class="ed">💛</div>
          <div class="et"><b>${t.recvT}</b><span>${t.recvS}</span></div>
          <div class="ar">›</div>
        </div>

        <div class="seclbl">${t.explore}</div>
        <div class="links">
          <div class="chip2" data-go="mi-lana">🛡️ ${t.miLana}</div>
          <div class="chip2" data-go="transparencia">🔒 ${t.transp}</div>
          <div class="chip2" data-go="ajustes">⚙️ ${t.ajustes}</div>
        </div>

        <div class="foot">
          <div class="ev">${t.event}</div>
          <div class="chips">
            <span class="pill"><span class="d" style="background:#25D366"></span>WhatsApp</span>
            <span class="pill"><span class="d" style="background:var(--gold)"></span>Bitso</span>
            <span class="pill"><span class="d" style="background:var(--sky-deep)"></span>${t.ddPill}</span>
          </div>
        </div>
      </div>
    </div>`);

  page.querySelectorAll('[data-go]').forEach(el =>
    el.addEventListener('click', () => nav.go(el.dataset.go)));

  return page;
}
