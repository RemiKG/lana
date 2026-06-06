/* Lana — demo "studio" director. Injected onto the live app. Builds the overlay
   (brand bug, chapter chip, facecam spot, tap-cursor, captions, full-frame title
   cards) and exposes window.LS with a deterministic-ish, click-driven timeline.
   The capture harness calls LS.runDemo() while screencasting, then reads LS.cues
   (timestamped beats) to align SFX, captions and the read-along script. */
(function () {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const byText = (sel, re) => $$(sel).find((e) => re.test((e.textContent || '').trim()));

  // ---------------- overlay DOM ----------------
  const root = document.createElement('div');
  root.id = 'ls';
  root.innerHTML = `
    <div class="ls-bug"><img src="assets/mascot/lana-avatar-512.png" alt=""><div class="wm">Lana<small>Your money, in a message</small></div></div>
    <div class="ls-chap"><span class="dot"></span><span class="tx"></span></div>
    <div class="ls-cam"><div class="glyph">🎥</div><div class="lbl">your camera here</div><div class="sub">facecam</div></div>
    <div class="ls-cap"><span class="pill"></span></div>
    <div class="ls-cur"><div class="ring"></div><div class="dot"></div></div>
    <div class="ls-card"><div class="inner"></div></div>
    <div class="ls-beat"></div>`;
  document.body.appendChild(root);

  const bug = $('.ls-bug', root);
  const chap = $('.ls-chap', root), chapTx = $('.ls-chap .tx', root);
  const cam = $('.ls-cam', root);
  const cap = $('.ls-cap', root), capPill = $('.ls-cap .pill', root);
  const cur = $('.ls-cur', root);
  const card = $('.ls-card', root), cardInner = $('.ls-card .inner', root);

  let lcx = -100, lcy = -100;

  // Open clean: show the title-card layer as an OPAQUE cream cover from frame 0,
  // so the app never peeks through before the hook fades in.
  card.style.transition = 'none';
  card.classList.add('on');
  void card.offsetWidth;
  card.style.transition = '';

  // ---------------- cue log ----------------
  const cues = [];
  let t0 = performance.now();
  const now = () => (performance.now() - t0) / 1000;
  function cue(name, note) { cues.push({ t: +now().toFixed(2), name, note: note || '' }); }

  // ---------------- overlay controls ----------------
  const on = (elm, v = true) => elm.classList.toggle('on', v);
  function setBug(v, name, sub) {
    if (name) { bug.querySelector('.wm').childNodes[0].nodeValue = name; }
    if (sub) bug.querySelector('.wm small').textContent = sub;
    on(bug, v);
  }
  function setCam(v) { on(cam, v); }
  function chapter(text, sky) { chapTx.textContent = text; chap.classList.toggle('sky', !!sky); on(chap, !!text); }
  function clearChapter() { on(chap, false); }
  function caption(html) { if (!html) { on(cap, false); return; } capPill.innerHTML = html; on(cap, true); }
  function clearCaption() { on(cap, false); }

  // ---------------- cursor ----------------
  function cursorOn(v = true) { on(cur, v); }
  function place(x, y) { lcx = x; lcy = y; cur.style.transform = `translate(${x - 23}px,${y - 23}px)`; }
  function centerOf(target, dx = 0, dy = 0) {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 + dx, y: r.top + r.height / 2 + dy, el };
  }
  async function moveTo(target, { dx = 0, dy = 0, settle = 700 } = {}) {
    const c = centerOf(target, dx, dy);
    if (!c) return null;
    place(c.x, c.y);
    await sleep(settle);
    return c.el;
  }
  function ripple() {
    const r = document.createElement('div');
    r.className = 'ls-ripple';
    r.style.left = lcx + 'px'; r.style.top = lcy + 'px';
    root.appendChild(r);
    requestAnimationFrame(() => r.classList.add('go'));
    setTimeout(() => r.remove(), 640);
  }
  async function press() {
    cur.classList.add('press'); ripple();
    await sleep(220); cur.classList.remove('press'); await sleep(120);
  }
  // tap: target = selector | element | {sel, re}
  async function tap(target, opts = {}) {
    let el;
    if (target && target.sel && target.re) el = byText(target.sel, target.re);
    else el = typeof target === 'string' ? $(target) : target;
    if (!el) { console.warn('[LS] tap: not found', target); return false; }
    await moveTo(el, opts);
    await press();
    el.click();
    return true;
  }
  async function waitFor(target, { timeout = 6000, re = null } = {}) {
    const start = performance.now();
    while (performance.now() - start < timeout) {
      let el = re ? byText(target, re) : $(target);
      if (el) return el;
      await sleep(60);
    }
    return null;
  }
  // type text into the WhatsApp composer (visible, char by char), no send
  async function typeText(text, { cps = 22 } = {}) {
    const input = $('.wa-foot .inp input');
    if (!input) return;
    await moveTo(input, { settle: 600 });
    input.focus();
    input.value = '';
    const step = 1000 / cps;
    for (let i = 0; i < text.length; i++) {
      input.value += text[i];
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await sleep(step + (text[i] === ' ' ? 28 : 0));
    }
    await sleep(260);
  }
  async function smoothScroll(scrollerSel, top, ms = 700) {
    const sc = $(scrollerSel);
    if (!sc) return;
    const from = sc.scrollTop, delta = top - from, start = performance.now();
    return new Promise((res) => {
      function st(nowt) {
        const p = Math.min(1, (nowt - start) / ms);
        const e = 1 - Math.pow(1 - p, 3);
        sc.scrollTop = from + delta * e;
        if (p < 1) requestAnimationFrame(st); else res();
      }
      requestAnimationFrame(st);
    });
  }

  // ---------------- title cards ----------------
  // Show a card: keep the card layer opaque, fade the CONTENT in (no app peek).
  async function showCard(html, { fade = 600 } = {}) {
    cursorOn(false);
    cardInner.style.transition = 'none';
    cardInner.style.opacity = '0';
    cardInner.style.transform = 'translateY(16px)';
    cardInner.innerHTML = html;
    on(card, true);
    void cardInner.offsetWidth; // reflow so the fade-in animates
    cardInner.style.transition = 'opacity .55s ease, transform .7s cubic-bezier(.22,.61,.36,1)';
    cardInner.style.opacity = '1';
    cardInner.style.transform = 'translateY(0)';
    await sleep(fade + 80);
  }
  // Hide a card by fading the whole layer out, revealing the live app underneath.
  async function hideCard({ fade = 600 } = {}) { on(card, false); await sleep(fade + 40); }

  const DISC = `<img class="disc" src="assets/mascot/lana-avatar-512.png" alt="">`;

  // ---------------- the timeline ----------------
  async function runDemo() {
    t0 = performance.now();
    cursorOn(false); setBug(false); setCam(false); clearChapter(); clearCaption();

    // ---- A. HOOK (stat, no logo yet) ----
    cue('hook');
    await showCard(`
      <p class="kick">Every year, families in Mexico receive</p>
      <p class="stat">$64.7B</p>
      <p class="tag">in dollars sent from abroad — and inflation<br>quietly eats a piece every month.</p>`);
    await sleep(8200);

    // ---- B. REVEAL ----
    cue('reveal');
    await showCard(`
      ${DISC}
      <p class="wm">Lana</p>
      <p class="tag">A bank with no app. Your account is a WhatsApp chat.</p>
      <p class="ev">ETH Mexico 2026 · AI × Blockchain</p>`, { fade: 650 });
    await sleep(5000);
    await hideCard();

    // ---- app comes alive on HOME ----
    setBug(true, 'Lana'); setCam(true);
    cursorOn(true); place(960, 980);
    chapter('A bank that lives in WhatsApp');
    cue('home');
    await sleep(3800);

    // ---- 1) ENVIAR (Rosa) ----
    chapter('1 · Send money');
    await tap('.entry.send');
    await sleep(1200);
    cue('rosa_open');
    await sleep(700);

    cue('rosa_type');
    await typeText('Lana, send 2,000 to my mom 🙏');
    await tap('.wa-foot [data-send]', { settle: 520 });

    const confirm = await waitFor('.ibtns .ibtn', { re: /Confirmar|Confirm/ });
    await sleep(500);
    cue('rosa_confirm');
    if (confirm) await tap(confirm);
    await waitFor('.receipt', { timeout: 5000 });
    await sleep(1500);
    cue('rosa_done');
    await sleep(1800);

    const bridge = await waitFor('.demo-cta', { re: /mam|mom/ });
    if (bridge) await tap(bridge);
    await sleep(1200);

    // ---- 2) RECIBIR (Carmen) ----
    chapter('2 · Receive & choose', true);
    cue('carmen_open');
    await waitFor('.ibtns .ibtn', { timeout: 6000 });
    await sleep(2400);

    cue('carmen_what');
    const whatBtn = await waitFor('.suggest .sg', { re: /son|are/ });
    if (whatBtn) await tap(whatBtn);
    await waitFor('.ibtns .ibtn', { re: /mitad|half/, timeout: 7000 });
    await sleep(2500);

    cue('carmen_half');
    const half = await waitFor('.ibtns .ibtn', { re: /mitad|half/ });
    if (half) await tap(half);
    await waitFor('.codechip', { timeout: 6000 });
    await sleep(2100);
    cue('carmen_split');
    await sleep(1700);

    const monthBtn = await waitFor('.suggest .sg', { re: /mes|month/ });
    cue('carmen_month');
    if (monthBtn) await tap(monthBtn);
    await waitFor('.sticker-msg', { timeout: 7000 });
    await sleep(2600);
    cue('carmen_aha');
    await sleep(2600);

    const open = await waitFor('.demo-cta', { re: /Lana/ });
    if (open) await tap(open);
    await sleep(1300);

    // ---- 3) MI LANA (balance) ----
    chapter('3 · Her balance', true);
    cue('milana');
    await sleep(3800);
    // glance at the trust row
    const trust = await waitFor('.s-bal .trust', { timeout: 4000 });
    if (trust) { await moveTo(trust, { settle: 700 }); }
    await sleep(2200);

    // ---- 4) POR DENTRO (judges): advanced mode ----
    chapter('For the curious · under the hood');
    const gear = await waitFor('.s-bal .gear', { timeout: 4000 });
    cue('settings');
    if (gear) await tap(gear);
    await sleep(1300);
    // scroll to Modo avanzado (PRO)
    await smoothScroll('.s-set .app', 9999, 900);
    await sleep(700);
    cue('advanced');
    const usd = await waitFor('[data-tog="pro.usd"]', { timeout: 4000 });
    if (usd) await tap(usd);
    await sleep(900);
    const wallet = await waitFor('[data-act="wallet"]', { timeout: 4000 });
    if (wallet) await tap(wallet);
    await waitFor('.walletbox', { timeout: 4000 });
    await sleep(2900);
    cue('wallet');
    await sleep(2000);
    // close the sheet
    const back = $('.sheet-back');
    if (back) { place(960, 200); await sleep(500); await press(); back.click(); }
    await sleep(1100);

    // ---- OUTRO: before/after ----
    clearChapter(); clearCaption(); setCam(false); setBug(false);
    cue('beforeafter');
    await showCard(`
      <p class="kick">From this…</p>
      <div class="ba">
        <div class="col"><h3>Before</h3>
          <p>🏦 Lines and paperwork</p><p>💸 High fees</p><p>⏳ Days of waiting</p><p>📉 The peso loses value</p></div>
        <div class="col aft"><h3>With Lana</h3>
          <p>💬 One WhatsApp message</p><p>⚡ Arrives in seconds</p><p>🛡️ Dollars that beat inflation</p><p>🐑 No app, no wallet, no jargon</p></div>
      </div>`);
    await sleep(6400);

    // ---- OUTRO: sign-off ----
    cue('outro');
    await showCard(`
      ${DISC}
      <p class="wm">Lana</p>
      <p class="tag"><b style="color:#23291F">Your money, in a message.</b> 🐑💛</p>
      <p class="sub">Send home in seconds · keep it in digital dollars · on Bitso + an Ethereum L2</p>
      <p class="ev">ETH Mexico 2026 · AI × Blockchain with Bitso</p>`, { fade: 700 });
    await sleep(6000);
    cue('end');
    return cues;
  }

  window.LS = {
    runDemo, cues, cue,
    // expose small bits for ad-hoc testing
    showCard, hideCard, tap, moveTo, typeText, chapter, caption, setBug, setCam, cursorOn,
  };
  window.__LS_READY = true;
})();
