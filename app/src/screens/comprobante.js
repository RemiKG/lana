// Human-readable receipt ("Ver comprobante"). Warm proof for the family; the
// raw on-chain explorer link only appears when PRO "Ver comprobantes en blockchain"
// is enabled — exactly the default-simple / opt-in-deep split the design calls for.
import { node, money } from '../dom.js';
import { L } from '../i18n.js';
import { statusBlock } from '../icons.js';
import { get } from '../store.js';

// stable-ish fake tx hash (no Math.random at module load to keep renders deterministic)
const TX = '0x7a3f9c2e8b1d4a6f5e0c9b8a7d6e5f4c3b2a1908f7e6d5c4b3a29180716253449';

export function buildComprobante(nav) {
  const c = L().cmp, pro = get().pro;
  const amount = get().account.mxnFromRosa || 2000;
  const net = pro.network === 'base' ? 'Base' : 'Arbitrum';

  const chainRow = pro.explorer
    ? `<div class="chainbtn live" data-explorer><span class="dot"></span>${c.chainOn}</div>`
    : `<div class="chainbtn" data-go="ajustes"><span class="dot" style="background:#bdb4a3"></span>${c.chainOff}</div>`;

  const txRow = pro.explorer
    ? `<div class="kv"><div class="k">${c.kTx}</div><div class="v mono">${TX.slice(0, 18)}…</div></div>
       <div class="kv"><div class="k">${c.kNet}</div><div class="v">${net}</div></div>`
    : '';

  const page = node(`
    <div class="page web s-cmp">
      <div class="statusbar ink">${statusBlock('9:41', '#23291F')}</div>
      <div class="hd"><span class="chev backchev" data-back>‹</span><span class="t">${c.title}</span></div>
      <div class="app page-scroll">
        <div class="stamp">
          <div class="seal">✅</div>
          <b>${c.ok}</b>
          <span>${c.sub(amount)}</span>
        </div>
        <div class="grp">
          <div class="kv"><div class="k">${c.kFrom}</div><div class="v">Rosa</div></div>
          <div class="kv"><div class="k">${c.kTo}</div><div class="v">Doña Carmen</div></div>
          <div class="kv"><div class="k">${c.kAmount}</div><div class="v">$${money(amount)} MXN</div></div>
          <div class="kv"><div class="k">${c.kFee}</div><div class="v">$9 MXN</div></div>
          <div class="kv"><div class="k">${c.kWhen}</div><div class="v">${c.vWhen}</div></div>
          <div class="kv"><div class="k">${c.kStatus}</div><div class="v">${c.vStatus}</div></div>
          <div class="kv"><div class="k">${c.kRail}</div><div class="v">${c.vRail}</div></div>
          ${txRow}
        </div>
        <div class="note">${c.note}</div>
        ${chainRow}
      </div>
    </div>`);

  page.querySelector('[data-back]').addEventListener('click', () => nav.back());
  const go = page.querySelector('[data-go]');
  if (go) go.addEventListener('click', () => nav.go('ajustes'));
  const ex = page.querySelector('[data-explorer]');
  if (ex) ex.addEventListener('click', () => nav.toast(c.explorerToast));
  return page;
}
