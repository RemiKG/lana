// Surface 5 — Ajustes (power-user). Default-simple, opt-in-deep. Every control is
// live: toggles + segmented pills persist, Idioma ES/EN switches the whole app,
// and 🧪 Modo avanzado (PRO) surfaces the Ethereum/L2 stack (USD amounts, on-chain
// receipts, network, self-custody wallet, CSV) — all off by default.
import { node, money } from '../dom.js';
import { L, langCode } from '../i18n.js';
import { statusBlock } from '../icons.js';
import { get, save, setLang, reset } from '../store.js';

const AV = 'assets/mascot/lana-avatar-512.png';

const getP = (o, p) => p.split('.').reduce((a, k) => (a ? a[k] : undefined), o);
function setP(o, p, v) { const ks = p.split('.'); const last = ks.pop(); let t = o; ks.forEach(k => (t = t[k])); t[last] = v; }

export function buildSettings(nav) {
  const page = node(`
    <div class="page web s-set">
      <div class="statusbar ink">${statusBlock('9:41', '#23291F')}</div>
      <div class="hd"><span class="chev backchev" data-back>‹</span><span class="t" data-title></span><span class="av"><img src="${AV}" alt="Lana"></span></div>
      <div class="app page-scroll"></div>
    </div>`);
  const app = page.querySelector('.app');
  page.querySelector('[data-back]').addEventListener('click', () => nav.back());

  const tog = (path, sky) => `<div class="tog${getP(get(), path) ? ' on' : ''}${sky ? ' sky' : ''}" data-tog="${path}"></div>`;
  const seg = (path, opts, sky) => {
    const cur = path === '__lang' ? get().lang : getP(get(), path);
    return `<div class="seg${sky ? ' sky' : ''}" data-seg="${path}">${opts.map(o =>
      `<span class="${o.v === cur ? 'on' : ''}" data-v="${o.v}">${o.label}</span>`).join('')}</div>`;
  };

  function render() {
    const s = L().set, st = get();
    page.querySelector('[data-title]').textContent = s.title;
    app.innerHTML = `
      <div class="sec">${s.secLana}</div>
      <div class="grp">
        <div class="srow"><div class="lab"><b>${s.idioma}</b></div>
          ${seg('__lang', [{ v: 'es', label: 'Español' }, { v: 'en', label: 'English' }])}</div>
        <div class="srow"><div class="lab"><b>${s.tone}</b><span>${s.toneSub}</span></div>
          ${seg('tone', [{ v: 'warm', label: s.warm }, { v: 'direct', label: s.direct }])}</div>
        <div class="srow"><div class="lab"><b>${s.callName}</b></div><div class="val" data-act="callname">${st.callName} <span class="cv">›</span></div></div>
      </div>

      <div class="sec">${s.secMoney}</div>
      <div class="grp">
        <div class="srow"><div class="lab"><b>${s.autoSave}</b><span>${s.autoSaveSub}</span></div>${tog('autoSave', true)}</div>
        <div class="srow"><div class="lab"><b>${s.howMuch}</b></div>
          ${seg('saveAmount', [{ v: 'none', label: s.nada }, { v: 'half', label: s.mitad }, { v: 'all', label: s.todo }], true)}</div>
        <div class="srow"><div class="lab"><b>${s.howWithdraw}</b><span>${s.howWithdrawSub}</span></div><div class="val" data-act="withdraw">${withdrawLabel()} <span class="cv">›</span></div></div>
      </div>

      <div class="sec">${s.secNotif}</div>
      <div class="grp">
        <div class="srow"><div class="lab"><b>${s.nArrive}</b></div>${tog('notif.arrive')}</div>
        <div class="srow"><div class="lab"><b>${s.nValue}</b><span>${s.nValueSub}</span></div>${tog('notif.value')}</div>
        <div class="srow"><div class="lab"><b>${s.nMonthly}</b></div>${tog('notif.monthly')}</div>
      </div>

      <div class="sec">${s.secSec}</div>
      <div class="grp">
        <div class="srow"><div class="lab"><b>${s.pin}</b></div>${tog('pin')}</div>
        <div class="srow"><div class="lab"><b>${s.limit}</b></div><div class="val" data-act="limit">$${money(st.limit)} MXN <span class="cv">›</span></div></div>
        <div class="srow"><div class="lab"><b>${s.contacts}</b></div><div class="val" data-act="contacts">${st.contacts} <span class="cv">›</span></div></div>
      </div>

      <div class="sec">${s.secAdv} <span class="tag">PRO</span></div>
      <div class="advnote">${s.advNote}</div>
      <div class="grp">
        <div class="srow"><div class="lab"><b>${s.usd}</b></div>${tog('pro.usd')}</div>
        <div class="srow"><div class="lab"><b>${s.explorer}</b><span>${s.explorerSub}</span></div>${tog('pro.explorer')}</div>
        <div class="srow"><div class="lab"><b>${s.network}</b><span>${s.networkSub}</span></div>
          ${seg('pro.network', [{ v: 'arbitrum', label: 'Arbitrum' }, { v: 'base', label: 'Base' }], true)}</div>
        <div class="srow"><div class="lab"><b>${s.wallet}</b><span>${s.walletSub}</span></div><div class="val" data-act="wallet"><span class="cv">›</span></div></div>
        <div class="srow"><div class="lab"><b>${s.csv}</b><span>${s.csvSub}</span></div><div class="val" data-act="csv"><span class="cv">›</span></div></div>
      </div>

      <div class="foot">${s.foot}<div class="out" data-act="logout">${s.logout}</div></div>
    `;
    wire();
  }

  function withdrawLabel() {
    const w = get().withdraw;
    return w === 'banco' ? (langCode() === 'en' ? 'Bank' : 'Banco')
         : w === 'transfer' ? (langCode() === 'en' ? 'Transfer' : 'Transferencia')
         : 'OXXO';
  }

  function refresh() {
    const top = app.scrollTop;
    render();
    app.scrollTop = top;
  }

  function wire() {
    // toggles
    app.querySelectorAll('[data-tog]').forEach(el => el.addEventListener('click', () => {
      const path = el.dataset.tog;
      const v = !getP(get(), path);
      setP(get(), path, v);
      el.classList.toggle('on', v);
      save();
      const s = L().set;
      if (path === 'pro.usd') nav.toast(v ? s.usdOn : s.usdOff);
    }));
    // segments
    app.querySelectorAll('[data-seg]').forEach(segEl => {
      const path = segEl.dataset.seg;
      segEl.querySelectorAll('span').forEach(sp => sp.addEventListener('click', () => {
        const v = sp.dataset.v;
        if (path === '__lang') {
          if (v === langCode()) return;
          setLang(v); refresh(); return;
        }
        segEl.querySelectorAll('span').forEach(x => x.classList.remove('on'));
        sp.classList.add('on');
        setP(get(), path, v);
        save();
      }));
    });
    // value rows
    bind('callname', openCallName);
    bind('withdraw', openWithdraw);
    bind('limit', openLimit);
    bind('contacts', () => nav.toast(langCode() === 'en' ? 'Trusted contacts (demo) 👥' : 'Contactos de confianza (demo) 👥'));
    bind('wallet', openWallet);
    bind('csv', exportCSV);
    bind('logout', doReset);
  }
  function bind(act, fn) { const el = app.querySelector(`[data-act="${act}"]`); if (el) el.addEventListener('click', fn); }

  // ---- choice sheets ----
  function choiceSheet(title, options, current, onPick) {
    nav.sheet(`<h2>${title}</h2><div style="display:flex;flex-direction:column;gap:9px;margin-top:6px">
      ${options.map(o => `<button class="sbtn ${o.v === current ? '' : 'ghost'}" data-v="${o.v}">${o.label}</button>`).join('')}
    </div>`, (sheet, close) => {
      sheet.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => { onPick(b.dataset.v); close(); refresh(); }));
    });
  }

  function openWithdraw() {
    const en = langCode() === 'en';
    choiceSheet(L().set.howWithdraw, [
      { v: 'oxxo', label: 'OXXO 🏪' },
      { v: 'banco', label: en ? 'Bank account 🏦' : 'Cuenta de banco 🏦' },
      { v: 'transfer', label: en ? 'Transfer (SPEI) ⚡' : 'Transferencia (SPEI) ⚡' },
    ], get().withdraw, v => { get().withdraw = v; save(); });
  }

  function openLimit() {
    choiceSheet(L().set.limit, [
      { v: 3000, label: '$3,000 MXN' }, { v: 5000, label: '$5,000 MXN' }, { v: 10000, label: '$10,000 MXN' },
    ], get().limit, v => { get().limit = parseInt(v, 10); save(); });
  }

  function openCallName() {
    const s = L().set;
    nav.sheet(`<h2>${s.callSheetT}</h2><div class="sub">${s.callSheetSub}</div>
      <div class="field"><input type="text" value="${get().callName}" maxlength="24" style="font-size:18px;font-family:Poppins;font-weight:600"></div>
      <button class="sbtn">${s.save}</button>`, (sheet, close) => {
      const inp = sheet.querySelector('input');
      sheet.querySelector('.sbtn').addEventListener('click', () => {
        const v = inp.value.trim(); if (v) { get().callName = v; save(); }
        close(); refresh();
      });
    });
  }

  function openWallet() {
    const s = L().set;
    nav.sheet(`<h2>${s.walletT}</h2><div class="sub">${s.walletSub2}</div>
      <div class="walletbox">🔐<div class="addr">0xLANA…a29f · ${get().pro.network === 'base' ? 'Base' : 'Arbitrum'}</div></div>
      <button class="sbtn sky">${s.walletConnect}</button>`, (sheet, close) => {
      sheet.querySelector('.sbtn').addEventListener('click', () => { close(); nav.toast(s.walletDone); });
    });
  }

  function exportCSV() {
    const en = langCode() === 'en';
    const rows = [en ? ['type', 'amount_mxn', 'date'] : ['tipo', 'monto_mxn', 'fecha']];
    get().movements.forEach(m => rows.push([m.kind, m.amount, (m.t || '').replace(/,/g, '')]));
    const csv = rows.map(r => r.join(',')).join('\n');
    try {
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = en ? 'lana-activity.csv' : 'lana-movimientos.csv';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch {}
    nav.toast(L().set.csvDone);
  }

  function doReset() {
    reset();
    nav.toast(L().set.resetDone);
    nav.go('home', { back: true });
  }

  render();
  return page;
}
