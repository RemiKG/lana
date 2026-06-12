// Minimal page router: a stack of `.page` elements inside the phone viewport,
// with iOS-style slide transitions, a back stack, and shared overlays
// (toast + bottom sheet). Screens receive a `nav` object — they never import
// the router directly, which keeps the module graph acyclic.
import { sleep } from './dom.js';

let viewport, overlay;
let current = null;          // { name, el }
const stack = [];            // history of route names
const builders = {};         // name -> (nav) => HTMLElement
let navigating = false;

export function register(name, builder) { builders[name] = builder; }

export const nav = {
  go,
  back,
  replace,
  toast,
  sheet,
  closeSheet,
  current: () => current && current.name,
  canBack: () => stack.length > 1,
};

export function start(rootViewport, rootOverlay, initial = 'home') {
  viewport = rootViewport;
  overlay = rootOverlay;
  const name = routeFromHash() || initial;
  const el = builders[name](nav);
  el.classList.add('in-fwd');
  viewport.appendChild(el);
  current = { name, el };
  stack.push(name);
  window.addEventListener('hashchange', onHashChange);
}

function routeFromHash() {
  const h = (location.hash || '').replace(/^#\/?/, '').split('?')[0].trim();
  return h && builders[h] ? h : null;
}

function onHashChange() {
  const name = routeFromHash();
  if (name && current && name !== current.name) go(name, { push: true, fromHash: true });
}

let pending = null; // nav requested mid-transition — queued, never dropped
async function go(name, opts = {}) {
  if (!builders[name]) return;
  if (navigating) { pending = [name, opts]; return; }
  if (current && current.name === name) return;
  navigating = true;
  closeSheet(); // never let a bottom sheet linger across a page change
  const back = !!opts.back;
  const el = builders[name](nav);
  const old = current;

  el.classList.add(back ? 'in-back' : 'in-fwd');
  viewport.appendChild(el);
  if (old) old.el.classList.add(back ? 'out-back' : 'out-fwd');

  current = { name, el };
  if (!opts.fromHash) { try { location.hash = '#/' + name; } catch {} }
  if (back) { stack.pop(); }
  else if (opts.replace) { stack[stack.length - 1] = name; } // keep stack consistent with current
  else { stack.push(name); }

  await sleep(340);
  if (old) old.el.remove();
  el.classList.remove('in-back', 'in-fwd');
  navigating = false;
  // surface a scroll reset for fresh pages
  const sc = el.querySelector('.page-scroll, .wa-body, .wrap, .app');
  if (sc) sc.scrollTop = name === 'rosa' || name === 'carmen' ? sc.scrollHeight : 0;
  if (pending) { const [n, o] = pending; pending = null; go(n, o); }
}

function back() {
  if (stack.length > 1) {
    const target = stack[stack.length - 2];
    go(target, { back: true });
  } else {
    go('home', { back: true });
  }
}

function replace(name) { go(name, { replace: true }); }

// ---------------- overlays ----------------
let toastTimer = null;
function toast(msg, ms = 2100) {
  let wrap = overlay.querySelector('.toast-wrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; overlay.appendChild(wrap); }
  wrap.innerHTML = `<div class="toast">${msg}</div>`;
  const t = wrap.firstElementChild;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.classList.add('out');
    setTimeout(() => { if (t.parentElement) t.remove(); }, 280);
  }, ms);
}

function sheet(html, onMount) {
  closeSheet();
  const back = document.createElement('div');
  back.className = 'sheet-back';
  back.innerHTML = `<div class="sheet"><div class="grab"></div>${html}</div>`;
  back.addEventListener('click', e => { if (e.target === back) closeSheet(); });
  overlay.appendChild(back);
  if (onMount) onMount(back.querySelector('.sheet'), closeSheet);
  return back;
}

function closeSheet() {
  const b = overlay.querySelector('.sheet-back');
  if (b) b.remove();
}
