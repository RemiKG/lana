// Shared, persisted demo state. One small object that every screen reads/writes,
// so Carmen's choice in chat is reflected on the Mi Lana balance card, settings
// toggles stick, and language switches everywhere — it feels like one product.

const KEY = 'lana.state.v4';

// FX: at save time 1 USD = 20.00 MXN. After the "un mes después" hop the peso
// slips and 1 USD = 20.80 MXN — that's the inflation wedge the whole pitch turns on.
export const RATE_SAVE = 20.0;
export const RATE_NOW_APPRECIATED = 20.8;

// Default = the *designed showcase* state: Rosa already sent $2,000, Carmen kept
// half in dólares, and a month has passed (the "aha"). So opening Mi Lana cold
// matches the design render exactly. Playing the chat flow re-derives this live.
function defaults() {
  return {
    lang: 'en',
    tone: 'warm',            // warm | direct
    callName: 'Doña Carmen',
    autoSave: true,
    saveAmount: 'half',      // none | half | all
    withdraw: 'oxxo',
    notif: { arrive: true, value: true, monthly: false },
    pin: true,
    limit: 5000,
    contacts: 3,
    pro: { usd: false, explorer: false, network: 'arbitrum', advancedOpen: false },
    account: {
      funded: true,
      mxnFromRosa: 2000,
      savedMxn: 1000,        // kept as dólares
      oxxoMxn: 1000,         // withdrawn at OXXO
      usd: 50,               // savedMxn / RATE_SAVE
      appreciated: true,     // the month-later "aha" already applied for the cold view
    },
    movements: [
      { kind: 'recv', who: 'Rosa', amount: 2000, t: 'Hoy · 10:02' },
      { kind: 'save', amount: 1000, t: 'Hoy · 10:04' },
      { kind: 'oxxo', amount: 1000, t: 'Hoy · 10:04' },
    ],
  };
}

let state = load();
const subs = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...defaults(), ...JSON.parse(raw) };
  } catch {}
  return defaults();
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  subs.forEach(fn => fn(state));
}

export function reset() {
  state = defaults();
  save();
  return state;
}

export const get = () => state;
export const subscribe = fn => { subs.add(fn); return () => subs.delete(fn); };

// ---- derived money helpers ----
export function currentRate() {
  return state.account.appreciated ? RATE_NOW_APPRECIATED : RATE_SAVE;
}
export function dollarsValueMxn() {
  return Math.round(state.account.usd * currentRate());
}
export function dollarsGainMxn() {
  return dollarsValueMxn() - state.account.savedMxn;
}

// Apply Carmen's split choice from the chat. mode: 'half' | 'allPesos' | 'allDollars'
export function applyChoice(mode, total = 2000) {
  const a = state.account;
  a.funded = true;
  a.mxnFromRosa = total;
  a.appreciated = false; // money just arrived; the aha hasn't happened yet
  if (mode === 'half')         { a.savedMxn = total / 2; a.oxxoMxn = total / 2; }
  else if (mode === 'allPesos'){ a.savedMxn = 0;         a.oxxoMxn = total; }
  else if (mode === 'allDollars'){ a.savedMxn = total;   a.oxxoMxn = 0; }
  a.usd = +(a.savedMxn / RATE_SAVE).toFixed(2);

  const mv = [{ kind: 'recv', who: 'Rosa', amount: total, t: 'Hoy · 10:02' }];
  if (a.savedMxn > 0) mv.push({ kind: 'save', amount: a.savedMxn, t: 'Hoy · 10:04' });
  if (a.oxxoMxn > 0)  mv.push({ kind: 'oxxo', amount: a.oxxoMxn, t: 'Hoy · 10:04' });
  state.movements = mv;
  save();
}

// The month-later peso slip — turns on the inflation gain.
export function applyTimeHop() {
  state.account.appreciated = true;
  save();
}

export function setLang(l) { state.lang = l; save(); }
