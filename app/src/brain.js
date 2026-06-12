// Live AI bridge — Lana's real brain (Gemini on Vertex AI via the lana-brain
// Cloud Run service). Strictly best-effort: the scripted demo NEVER depends on
// it. Any error, timeout, or offline state returns null and the caller falls
// back to the original canned behaviour, so the demo cannot break on stage.
import { get } from './store.js';

const BRAIN = 'https://lana-brain-u62i6pqsxq-uc.a.run.app';

export async function think(persona, text, state = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6500);
  try {
    const r = await fetch(`${BRAIN}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ persona, lang: get().lang, text, state }),
      signal: ctrl.signal,
    });
    if (!r.ok) return null;
    const d = await r.json();
    if (!d || d.intent === 'error') return null;
    if (!d.reply && d.intent !== 'send') return null;
    return d;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Fire-and-forget warmup so the first real question is fast.
export function warm() {
  try { fetch(`${BRAIN}/ping`).catch(() => {}); } catch {}
}
