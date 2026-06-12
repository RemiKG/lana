// Surface 2 — Doña Carmen receives & chooses (the emotional core). Zero sign-up:
// the first message onboards her. She picks pesos or dólares, can ask "¿qué son
// los dólares digitales?", splits, gets an OXXO voucher, and a month later sees
// the inflation "aha". Every choice writes to the shared store → Mi Lana reflects it.
import { rich } from '../dom.js';
import { L } from '../i18n.js';
import { createChat } from '../chat.js';
import { think } from '../brain.js';
import { applyChoice, applyTimeHop, dollarsValueMxn, get } from '../store.js';

const OXXO_CODE = '1234 5678 9012 34';

export function buildCarmen(nav) {
  let phase = 'choose';   // choose | explained | done
  let hopped = false;

  const chat = createChat({
    title: L().carmen.title,
    onBack: () => nav.back(),
    onSend: handleType,
  });

  function askButtons() {
    chat.buttons([
      { label: L().carmen.bOxxo, tap: () => chooseOxxoAll() },
      { label: L().carmen.bSave, tap: () => explainThenOffer() },
    ], { outTime: '10:02' });
    chat.suggest([{ label: L().carmen.sugWhat, tap: () => {
      chat.out(rich(L().carmen.whatQ), { time: '10:03' });
      explainThenOffer();
    } }]);
  }

  async function explainThenOffer() {
    if (phase === 'done') return;
    if (phase !== 'explained') {
      phase = 'explained';
      await chat.say(rich(L().carmen.explain), { time: '10:03', ms: 1000 });
    }
    offer();
  }

  let offerCard = null;
  async function offer() {
    // never stack duplicate button cards: skip only while one is still on screen
    if (phase === 'done' || (offerCard && offerCard.isConnected)) return;
    await chat.say(rich(L().carmen.offer), { time: '10:03', ms: 700 });
    offerCard = chat.buttons([
      { label: L().carmen.bHalf, tap: () => finishHalf() },
      { label: L().carmen.bAllPesos, tap: () => finishAllPesos() },
      { label: L().carmen.bAllDollars, tap: () => finishAllDollars() },
    ], { outTime: '10:04' });
  }

  async function finishHalf() {
    applyChoice('half');
    const a = get().account;
    const split = `<div class="ddsplit">
      <div class="ddrow"><span class="ic">💵</span><div><b>${L().carmen.splitOxxo(a.oxxoMxn)}</b> &nbsp;·&nbsp; <span class="sub">${L().carmen.splitOxxoSub}</span></div></div>
      <div class="ddrow dd"><span class="ic">🛡️</span><div><b>${L().carmen.splitDd(a.savedMxn)}</b><br><span class="sub">${L().carmen.splitDdSub}</span></div></div>
    </div>`;
    await chat.say(rich(L().carmen.splitHead), { time: '10:04', ms: 850, extra: split });
    await oxxoVoucher();
    postCtas(true);
  }

  async function finishAllPesos() {
    applyChoice('allPesos');
    await chat.say(rich(L().carmen.onlyPesos), { time: '10:04', ms: 800 });
    await oxxoVoucher();
    postCtas(false);
  }

  async function finishAllDollars() {
    applyChoice('allDollars');
    const a = get().account;
    await chat.say(rich(L().carmen.onlyDollars(a.savedMxn)), { time: '10:04', ms: 850 });
    postCtas(true);
  }

  function chooseOxxoAll() {
    applyChoice('allPesos');
    (async () => {
      await chat.say(rich(L().carmen.onlyPesos), { time: '10:03', ms: 800 });
      await oxxoVoucher();
      postCtas(false);
    })();
  }

  async function oxxoVoucher() {
    const html = `<span class="oxxo">OXXO</span> &nbsp;${L().carmen.oxxoLead}<div class="codechip">${OXXO_CODE}</div>${rich(L().carmen.oxxoFoot)}`;
    await chat.say(html, { time: '10:04', ms: 700 });
  }

  function postCtas(hasDollars) {
    phase = 'done';
    setTimeout(() => {
      chat.demoCta(L().carmen.openMiLana, () => nav.go('mi-lana'), { sky: true });
      chat.suggest([{ label: L().carmen.monthLater, tap: () => monthLater(hasDollars) }]);
    }, 450);
  }

  async function monthLater(hasDollars) {
    chat.clearSuggest();
    if (hopped) { nav.go('mi-lana'); return; }
    if (!hasDollars) {
      await chat.say(rich(L().carmen.ahaNoDollars), { time: '10:05', ms: 700 });
      return;
    }
    hopped = true;
    applyTimeHop();
    chat.timehop(L().carmen.monthChip);
    const val = dollarsValueMxn();
    await chat.say(rich(L().carmen.aha(val)), { time: '11:20', ms: 1000 });
    chat.sticker('celebrate');
    setTimeout(() => chat.demoCta(L().carmen.openMiLana, () => nav.go('mi-lana'), { sky: true }), 450);
  }

  async function handleType(text) {
    chat.out(rich(text), { time: '10:03' });
    if (/d[oó]lar|dollar|qu[eé]\s+son/i.test(text) && phase !== 'done') { explainThenOffer(); return; }

    // Real AI for free questions; canned fallback if it errors or times out.
    const stop = chat.typingStart();
    const a = get().account;
    const ai = await think('carmen', text, {
      role: 'recipient', received_mxn: 2000, from: 'her daughter Rosa',
      saved_in_dollars_mxn: a.savedMxn, oxxo_cash_mxn: a.oxxoMxn, phase,
    });
    stop();
    if (ai && ai.reply) {
      chat.inMsg(rich(ai.reply), { time: '10:03' });
      if (ai.intent === 'explain_dd' && phase !== 'done') { phase = 'explained'; offer(); }
      return;
    }
    chat.say(rich(L().carmen.fallback), { time: '10:03', ms: 700 });
  }

  // initial — the templated arrival onboards her
  chat.dayChip();
  (async () => {
    await chat.say(rich(L().carmen.arrival(2000)), { time: '10:02', ms: 700 });
    await chat.say(rich(L().carmen.ask), { time: '10:02', ms: 600 });
    askButtons();
  })();

  return chat.page;
}
