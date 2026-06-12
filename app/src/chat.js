// Shared WhatsApp chat engine. Builds the authentic chrome (status bar, header,
// doodle body, composer) and exposes primitives the Rosa/Carmen flows drive:
// out()/say()/typing()/buttons()/suggest()/sticker()/demoCta(). Keeps every
// chat surface pixel-consistent with the design renders.
import { node, sleep } from './dom.js';
import { L } from './i18n.js';
import { statusBlock, verify, waVideo, waCall, mic } from './icons.js';

const AVATAR = 'assets/mascot/lana-avatar-512.png';

export function createChat({ title, onSend, onBack }) {
  const c = L().common;
  const page = node(`
    <div class="page chat">
      <div class="statusbar">${statusBlock('9:41', '#0d1411')}</div>
      <div class="wa-head">
        <span class="chev" data-back>‹</span>
        <span class="av"><img src="${AVATAR}" alt="Lana"></span>
        <span class="who"><span class="nm">${title} ${verify}</span><span class="st">${c.online}</span></span>
        <span class="ic">${waVideo}${waCall}</span>
      </div>
      <div class="wa-body page-scroll"></div>
      <div class="suggest" hidden></div>
      <div class="wa-foot">
        <div class="inp">😊&nbsp;<input type="text" placeholder="${c.message}" enterkeyhint="send" autocomplete="off">&nbsp;📎&nbsp;📷</div>
        <div class="mic" data-send>${mic}</div>
      </div>
    </div>`);

  const body = page.querySelector('.wa-body');
  const status = page.querySelector('.who .st');
  const suggestBar = page.querySelector('.suggest');
  const input = page.querySelector('.inp input');

  page.querySelector('[data-back]').addEventListener('click', () => onBack && onBack());

  function fireSend() {
    const v = input.value.trim();
    if (!v) return;
    input.value = '';
    onSend && onSend(v);
  }
  page.querySelector('[data-send]').addEventListener('click', fireSend);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); fireSend(); } });

  const scrollEnd = () => { body.scrollTop = body.scrollHeight; };

  function enc() {
    body.appendChild(node(`<div class="enc">${L().common.enc}</div>`));
    scrollEnd();
  }
  function dayChip(text) {
    body.appendChild(node(`<div class="daychip">${text || L().common.today}</div>`));
    scrollEnd();
  }
  function timehop(text) {
    body.appendChild(node(`<div class="timehop">${text}</div>`));
    scrollEnd();
  }

  function out(html, { time = '9:39' } = {}) {
    const el = node(`<div class="msg out"><div class="bubble">${html}<div class="meta">${time} <span class="tick sent">✓✓</span></div></div></div>`);
    body.appendChild(el); scrollEnd();
    setTimeout(() => { const t = el.querySelector('.tick'); if (t) t.classList.remove('sent'); }, 700);
    return el;
  }

  function inMsg(html, { time = '9:39', extra = '' } = {}) {
    const el = node(`<div class="msg in"><div class="bubble">${html}${extra}<div class="meta" style="color:#9aa3a0">${time}</div></div></div>`);
    body.appendChild(el); scrollEnd();
    return el;
  }

  async function typing(ms = 850) {
    status.textContent = L().common.typing;
    status.classList.add('typing');
    const el = node(`<div class="msg in"><div class="bubble"><div class="typing-dots"><i></i><i></i><i></i></div></div></div>`);
    body.appendChild(el); scrollEnd();
    await sleep(ms);
    el.remove();
    status.textContent = L().common.online;
    status.classList.remove('typing');
  }

  // typing then an incoming bubble
  async function say(html, { time = '9:39', ms = 850, extra = '' } = {}) {
    await typing(ms);
    return inMsg(html, { time, extra });
  }

  // open-ended typing indicator (for real AI calls) — returns a stop() fn
  function typingStart() {
    status.textContent = L().common.typing;
    status.classList.add('typing');
    const el = node(`<div class="msg in"><div class="bubble"><div class="typing-dots"><i></i><i></i><i></i></div></div></div>`);
    body.appendChild(el); scrollEnd();
    return () => {
      el.remove();
      status.textContent = L().common.online;
      status.classList.remove('typing');
    };
  }

  // attached reply-button card (<=3). items: [{label, tap, postLabel?}]
  function buttons(items, { full = true, outTime = '9:39' } = {}) {
    const card = node(`<div class="ibtns${full ? ' full' : ''}"></div>`);
    items.forEach(it => {
      const b = node(`<div class="ibtn">${it.label}</div>`);
      b.addEventListener('click', () => {
        card.remove();
        clearSuggest();
        if (it.post !== false) out(it.postLabel || it.label, { time: outTime });
        it.tap && it.tap();
      });
      card.appendChild(b);
    });
    body.appendChild(card); scrollEnd();
    return card;
  }

  function suggest(items) {
    suggestBar.innerHTML = '';
    items.forEach(it => {
      const s = node(`<div class="sg">${it.label}</div>`);
      s.addEventListener('click', () => { clearSuggest(); it.tap && it.tap(); });
      suggestBar.appendChild(s);
    });
    suggestBar.hidden = items.length === 0;
  }
  function clearSuggest() { suggestBar.innerHTML = ''; suggestBar.hidden = true; }

  function sticker(name) {
    body.appendChild(node(`<div class="sticker-msg"><img src="assets/mascot/lana-sticker-${name}.png" alt=""></div>`));
    scrollEnd();
  }

  function demoCta(label, tap, { sky = false } = {}) {
    const el = node(`<div class="demo-cta${sky ? ' sky' : ''}">${label}</div>`);
    el.addEventListener('click', () => tap && tap());
    body.appendChild(el); scrollEnd();
    return el;
  }

  function setComposer(enabled) {
    input.disabled = !enabled;
    input.style.opacity = enabled ? '1' : '.7';
  }

  return {
    page, body, input,
    enc, dayChip, timehop, out, inMsg, typing, typingStart, say,
    buttons, suggest, clearSuggest, sticker, demoCta, scrollEnd, setComposer,
  };
}
