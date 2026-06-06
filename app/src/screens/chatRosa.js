// Surface 1 — Rosa sends. Free-form intent ("manda 2,000 a mi mamá") or the
// suggestion chip → confirm card (≤3 buttons) → pay → friendly receipt + sticker
// → a bridge into Doña Carmen's side for the demo.
import { rich } from '../dom.js';
import { L } from '../i18n.js';
import { createChat } from '../chat.js';

function parseAmount(text) {
  const m = text.replace(/(\d)[\s,](\d{3}\b)/g, '$1$2').match(/(\d{2,7})(?:\.\d+)?/);
  if (m) { const n = parseInt(m[1], 10); if (n >= 10 && n <= 200000) return n; }
  if (/\bdos\s*mil\b/i.test(text)) return 2000;
  if (/\bmil\b/i.test(text)) return 1000;
  if (/\bquinientos\b/i.test(text)) return 500;
  return null;
}

export function buildRosa(nav) {
  let awaitingChange = false;
  let done = false;

  const chat = createChat({
    title: L().rosa.title,
    onBack: () => nav.back(),
    onSend: handleType,
  });

  function presentSuggestion() {
    chat.suggest([{ label: L().rosa.sugSend, tap: () => doSend(2000) }]);
  }

  async function doSend(amount) {
    awaitingChange = false;
    chat.clearSuggest();
    chat.out(rich(L().rosa.send(amount)), { time: '9:38' });
    await confirmCard(amount);
  }

  async function confirmCard(amount) {
    await chat.say(rich(L().rosa.confirm(amount)), { time: '9:38', ms: 900 });
    chat.buttons([
      { label: L().rosa.bConfirm, tap: () => paid(amount) },
      { label: L().rosa.bChange, tap: () => askChange() },
    ], { outTime: '9:39' });
  }

  async function askChange() {
    awaitingChange = true;
    await chat.say(rich(L().rosa.askAmount), { time: '9:39', ms: 650 });
  }

  async function paid(amount) {
    const r = L().rosa;
    const receipt = `<div class="receipt"><div class="row"><div class="rk">✅</div><div class="rt"><b>${r.receiptTitle(amount)}</b><br>${r.receiptSub}</div></div><div class="act" data-cmp>${L().common.verComprobante}</div></div>`;
    const el = await chat.say(rich(r.done), { time: '9:39', ms: 950, extra: receipt });
    const act = el.querySelector('[data-cmp]');
    if (act) act.addEventListener('click', () => nav.go('comprobante'));
    chat.sticker('celebrate');
    done = true;
    setTimeout(() => {
      chat.demoCta(r.bridge, () => nav.go('carmen'), { sky: false });
    }, 500);
  }

  function handleType(text) {
    chat.out(rich(text), { time: '9:38' });
    const amount = parseAmount(text);
    if (awaitingChange) {
      if (amount) { confirmCard(amount); awaitingChange = false; }
      else chat.say(rich(L().rosa.noAmount), { time: '9:38', ms: 600 });
      return;
    }
    if (amount) { doSend2(amount); return; }
    if (/manda|mand|env[íi]a|send|mam[áa]|dinero|pesos/i.test(text)) {
      chat.say(rich(L().rosa.noAmount), { time: '9:38', ms: 650 });
    } else {
      chat.say(rich(L().rosa.fallback), { time: '9:38', ms: 700 });
    }
  }
  // doSend without re-printing the user's bubble (already printed in handleType)
  async function doSend2(amount) {
    awaitingChange = false;
    chat.clearSuggest();
    await confirmCard(amount);
  }

  // initial state
  chat.enc();
  chat.dayChip();
  presentSuggestion();

  return chat.page;
}
