// Tiny DOM helpers — no framework, just ergonomics.
export const $  = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

export function node(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
}

// **bold** -> <b class="b-strong">  (WhatsApp-style emphasis used across the chat copy)
export function rich(s) {
  return String(s).replace(/\*\*(.+?)\*\*/g, '<b class="b-strong">$1</b>');
}

export const sleep = ms => new Promise(r => setTimeout(r, ms));

// money formatting with thousands separators, no decimals
export const money = n => Number(n).toLocaleString('en-US');
