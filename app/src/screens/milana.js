// Surface 3 — "Mi Lana" balance card (web, opened via CTA-URL). Reflects the
// shared store live: hero dólares value + inflation gain, movements, trust row,
// working Guardar más / Retirar sheets. PRO "USD amounts" flips the hero.
import { node, money, sleep } from '../dom.js';
import { L, langCode } from '../i18n.js';
import { statusBlock } from '../icons.js';
import { gear } from '../icons.js';
import { get, save, dollarsValueMxn, dollarsGainMxn, currentRate, RATE_SAVE } from '../store.js';

const AV = 'assets/mascot/lana-avatar-512.png';

// Movement timestamps are stored in Spanish ('Hoy · 10:02'); localize at render.
const fmtT = (t) => langCode() !== 'en' ? t : String(t || '').replace(/Hoy/g, 'Today').replace(/ahora/g, 'now');

function genCode() {
  let d = '';
  for (let i = 0; i < 14; i++) d += Math.floor(Math.random() * 10);
  return `${d.slice(0,4)} ${d.slice(4,8)} ${d.slice(8,12)} ${d.slice(12)}`;
}

export function buildMiLana(nav) {
  const page = node(`
    <div class="page web s-bal">
      <div class="statusbar ink">${statusBlock('9:41', '#23291F')}</div>
      <div class="brow"><div class="url">🔒 ${L().bal.url}</div></div>
      <div class="app page-scroll"></div>
    </div>`);
  const app = page.querySelector('.app');

  function heroHtml() {
    const a = get().account, b = L().bal, pro = get().pro;
    if (a.usd <= 0) {
      return `<div class="empty">
        <img src="assets/mascot/lana-sticker-sleep.png" alt="">
        <b>${b.emptyT}</b><p>${b.emptyP}</p>
        <div class="btn primary" style="margin-top:10px;padding:13px 22px;flex:0 0 auto" data-go="carmen">${b.emptyCta}</div>
      </div>`;
    }
    const valueMxn = dollarsValueMxn();
    const gain = dollarsGainMxn();
    const gainChip = gain > 0
      ? `<div class="gain">${b.gain(gain)}</div>`
      : `<div class="gain">${b.noGain}</div>`;
    let big, sub;
    if (pro.usd) {
      big = `US$ <span class="cnt">${a.usd.toFixed(2)}</span>`;
      sub = `= $${money(valueMxn)} MXN · ${b.atRate} (${currentRate().toFixed(2)})`;
    } else {
      big = `$<span class="cnt">${money(valueMxn)}</span> <span class="cur">MXN</span>`;
      sub = b.heroUsd(a.usd);
    }
    return `<div class="hero">
      <div class="deco"><img src="assets/mascot/lana-sticker-celebrate.png" alt=""></div>
      <div class="lbl">${b.heroLbl}</div>
      <div class="big">${big}</div>
      <div class="usd">${sub}</div>
      ${gainChip}
    </div>`;
  }

  function movementsHtml() {
    const mv = get().movements, b = L().bal;
    if (!mv.length) return '';
    const row = m => {
      if (m.kind === 'recv') return `<div class="mv"><div class="mi" style="background:#FBE7BD">💛</div><div class="mt"><b>${b.mvRecv(m.who)}</b><span>${fmtT(m.t)}</span></div><div class="amt pos">+$${money(m.amount)}</div></div>`;
      if (m.kind === 'save') return `<div class="mv"><div class="mi" style="background:#EAF5FA">🛡️</div><div class="mt"><b>${b.mvSave}</b><span>${fmtT(m.t)}</span></div><div class="amt dd">$${money(m.amount)}</div></div>`;
      return `<div class="mv"><div class="mi" style="background:#F3E8DA">🏪</div><div class="mt"><b>${b.mvOxxo}</b><span>${fmtT(m.t)}</span></div><div class="amt neg">−$${money(m.amount)}</div></div>`;
    };
    return `<div class="card">
      <h3>${b.mvTitle} <span class="see">${b.seeAll}</span></h3>
      ${mv.map(row).join('')}
    </div>`;
  }

  function render() {
    const b = L().bal, a = get().account;
    const hasDollars = a.usd > 0;
    app.innerHTML = `
      <div class="top">
        <span class="chev backchev" data-back style="font-size:30px;color:#23291F;cursor:pointer;padding:0 10px 0 0;line-height:1">‹</span>
        <div class="av"><img src="${AV}" alt="Lana"></div>
        <div class="ttl">${b.title}<small>${b.hi(get().callName)}</small></div>
        <div class="gear" data-go="ajustes">${gear}</div>
      </div>
      ${heroHtml()}
      ${movementsHtml()}
      ${hasDollars ? `<div class="trust" data-go="transparencia">
        <div class="ti">🛡️</div>
        <div class="tt">${b.trust}</div>
        <div class="ar">›</div>
      </div>
      <div class="cta">
        <div class="btn ghost" data-act="save">${b.saveMore}</div>
        <div class="btn primary" data-act="withdraw">${b.withdraw}</div>
      </div>` : ''}
    `;
    wire();
    if (hasDollars) animateCount();
  }

  function animateCount() {
    const el = app.querySelector('.cnt');
    if (!el) return;
    const pro = get().pro.usd;
    const target = pro ? get().account.usd : dollarsValueMxn();
    const dur = 620, t0 = performance.now();
    const fmt = v => pro ? v.toFixed(2) : money(Math.round(v));
    function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * e);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = fmt(target);
    }
    requestAnimationFrame(step);
  }

  function wire() {
    app.querySelectorAll('[data-go]').forEach(el =>
      el.addEventListener('click', () => nav.go(el.dataset.go)));
    const bk = app.querySelector('[data-back]');
    if (bk) bk.addEventListener('click', () => nav.back());
    const see = app.querySelector('.see');
    if (see) see.addEventListener('click', () =>
      nav.toast(langCode() === 'en' ? 'That is all of them (demo) 🐑' : 'Esos son todos (demo) 🐑'));
    const sv = app.querySelector('[data-act="save"]');
    const wd = app.querySelector('[data-act="withdraw"]');
    if (sv) sv.addEventListener('click', openSave);
    if (wd) wd.addEventListener('click', openWithdraw);
  }

  // ---- Guardar más ----
  function openSave() {
    const b = L().bal;
    nav.sheet(`
      <h2>${b.sTitle}</h2>
      <div class="sub">${b.sSub}</div>
      <div class="field"><span class="cur">$</span><input type="tel" inputmode="numeric" value="500"></div>
      <div class="quick"><span data-q="200">$200</span><span data-q="500">$500</span><span data-q="1000">$1,000</span></div>
      <button class="sbtn sky">${b.sBtn}</button>
    `, (sheet, close) => {
      const inp = sheet.querySelector('input');
      sheet.querySelectorAll('[data-q]').forEach(q => q.addEventListener('click', () => inp.value = q.dataset.q));
      sheet.querySelector('.sbtn').addEventListener('click', () => {
        const amt = Math.max(0, parseInt(String(inp.value).replace(/[^\d]/g, ''), 10) || 0);
        if (!amt) return close();
        const a = get().account;
        a.savedMxn += amt;
        // convert at the live rate so a fresh deposit's value equals its basis
        // (using the historical RATE_SAVE would manufacture an instant phantom gain)
        a.usd = +(a.usd + amt / currentRate()).toFixed(2);
        get().movements.unshift({ kind: 'save', amount: amt, t: 'Hoy · ahora' });
        save();
        close();
        render();
        nav.toast(b.saved(amt));
      });
    });
  }

  // ---- Retirar ----
  function openWithdraw() {
    const b = L().bal;
    const maxV = dollarsValueMxn();
    nav.sheet(`
      <h2>${b.wTitle}</h2>
      <div class="sub">${b.wSub}</div>
      <div class="field"><span class="cur">$</span><input type="tel" inputmode="numeric" value="${maxV}"></div>
      <div class="quick"><span data-q="${Math.round(maxV/2)}">${L().set.mitad}</span><span data-q="${maxV}">${L().set.todo}</span></div>
      <button class="sbtn">${b.wBtn}</button>
    `, (sheet, close) => {
      const inp = sheet.querySelector('input');
      sheet.querySelectorAll('[data-q]').forEach(q => q.addEventListener('click', () => inp.value = q.dataset.q));
      sheet.querySelector('.sbtn').addEventListener('click', () => {
        let amt = Math.max(0, parseInt(String(inp.value).replace(/[^\d]/g, ''), 10) || 0);
        amt = Math.min(amt, maxV);
        if (!amt) return close();
        // swap sheet to the code view
        sheet.innerHTML = `<div class="grab"></div>
          <h2>${b.wDoneT}</h2>
          <div class="sub">${b.wDoneSub}</div>
          <div class="codechip">${genCode()}</div>
          <button class="sbtn">OK 👍</button>`;
        sheet.querySelector('.sbtn').addEventListener('click', () => {
          const a = get().account;
          const usdOut = amt / currentRate();
          a.usd = +Math.max(0, a.usd - usdOut).toFixed(2);
          a.savedMxn = Math.max(0, a.savedMxn - Math.round(usdOut * RATE_SAVE));
          get().movements.unshift({ kind: 'oxxo', amount: amt, t: 'Hoy · ahora' });
          save();
          close();
          render();
          nav.toast(b.withdrew(amt));
        });
      });
    });
  }

  render();
  return page;
}
