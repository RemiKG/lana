<div align="center">

<img src="app/assets/wordmark/lana-lockup.png" width="300" alt="Lana — Your money, in a message.">

# Lana — the app

### *Your money, in a message.* · A WhatsApp-native money companion for LATAM

**ETH Mexico 2026 · AI × Blockchain w/ Bitso**

## 🔗 [**Try the live demo → lana-app-azure.vercel.app**](https://lana-app-azure.vercel.app/)

▶ [Watch the demo video](https://www.youtube.com/watch?v=IAhwhAzwxDA)

</div>

---

> **Lana in one breath:** a bank with no app. Your whole account is a WhatsApp chat with a cream sheep in round glasses — send money home in seconds on Bitso's rails, and keep your savings in inflation-proof **digital dollars**. No wallet, no jargon.

This repo is the **working application** — an interactive, installable product where every chat bubble, card, toggle and OXXO voucher behaves, and a shared money-state flows between the chat and the web cards so the whole demo loop is playable end-to-end. **English by default, with a one-tap Spanish toggle.**

## Is there an APK?

**No — and that's on purpose.** Lana's entire pitch is *"a bank with no app."* The interface is a **WhatsApp chat** plus thin web cards opened via CTA-URLs; it is *not* a standalone store app. So the deliverable is a **mobile-first, installable PWA** that runs anywhere and can be added to a phone's home screen. An APK would contradict the product's own narrative.

---

## Quick start

> Requires **Node 18+** (tested on Node 24). No build step, no framework, nothing to install to *run* it.

```bash
npm start
# → 🐑 Lana running at http://localhost:4178
```

Open **http://localhost:4178** in any modern browser. On desktop you get a phone-framed view; on a phone (or once installed as a PWA) it goes full-bleed and feels native.

### Try the demo loop

1. **Send money (you're Rosa)** → type *"send 2,000 to my mom"* (or tap the suggestion) → **Confirm & pay** → friendly receipt + celebrate sticker → **See what your mom sees ›**.
2. **Receive & choose (you're Doña Carmen)** → the money arrives with zero sign-up → ask *"What are digital dollars?"* → **Yes, half** → split + an **OXXO** cash-out code → **⏭️ One month later…** → the inflation **"aha"** (her savings are worth more 🐑🔥).
3. **My Lana / Transparency / Settings** → the balance reflects Carmen's choice; **🧪 Advanced mode (PRO)** in Settings surfaces the Ethereum/L2 stack (USD amounts, on-chain receipts, network, self-custody wallet, CSV export). Flip **Language → Español** to watch the whole app switch.

---

## How the code fits together

A **dependency-free, framework-free single-page app** built with native ES modules — no bundler, hostable as plain static files anywhere, and trivially PWA-installable.

```
.
├── server.js                 # zero-dependency static server (npm start)
├── package.json              # scripts only; no runtime dependencies
└── app/                      # ← the shippable static app (host THIS folder)
    ├── index.html            # the shell: one phone frame on a warm stage
    ├── manifest.webmanifest  # PWA: name, icons, standalone, theme
    ├── sw.js                 # service worker: precache + offline
    ├── favicon.png · icons/  # the lamb, for tab + home screen
    ├── fonts/                # Fredoka · Poppins · Nunito (woff2, bundled)
    ├── assets/               # mascot + wordmark
    ├── studio/               # the overlay used to record the demo video
    ├── styles/               # brand tokens · components · app shell
    └── src/
        ├── app.js            # bootstrap: register screens, build shell, router, PWA
        ├── router.js         # hash-routed page stack + iOS-style transitions
        ├── store.js          # one shared, persisted state object (+ FX/money math)
        ├── i18n.js           # bilingual copy (EN default, ES) — L() = current pack
        ├── chat.js           # the WhatsApp chat engine (bubbles, typing, reply buttons…)
        ├── dom.js · icons.js # tiny helpers + inline-SVG chrome
        ├── lana.js           # the parametric sheep mascot
        └── screens/          # home · chatRosa · chatCarmen · milana · transparency · settings · comprobante
```

### The AI brain (live)

The chat is genuinely AI-powered: free-typed messages go to **`brain/`** — a tiny FastAPI service on Google Cloud Run that asks **Gemini (Vertex AI)** to answer as Lana, returning structured JSON (`{reply, intent, amount}`). Clear numeric amounts take a deterministic local fast-path (instant, no network), and **any AI error or timeout falls back to scripted replies in under a second** — so the demo keeps working even fully offline. Test it yourself: `node tools/pressure-test.js` (full click-through) and `node tools/offline-test.js` (AI blocked).

### The moving parts

- **Shared store (`store.js`).** A single `localStorage`-persisted state object is the spine that makes it feel like *one product*: Carmen's split choice in chat sets her balance; the My Lana hero, gain chip and movements derive from it; settings toggles stick; the inflation "aha" flips one flag and the FX math (`1 USD = 20.00 → 20.80 MXN`) does the rest.
- **Router (`router.js`).** A minimal page stack with iOS-style slide transitions and a real back stack, driven by hash routes (`#/rosa`, `#/mi-lana`, …) so it works on any static host with no rewrites.
- **Chat engine (`chat.js`).** Builds the WhatsApp chrome once and exposes the primitives the flows drive (`out / say / typing / buttons / suggest / sticker`), including free-typing intent parsing — so the chat surfaces stay consistent while fully interactive.
- **Bilingual (`i18n.js`).** English and Spanish packs; `L()` returns the current pack. The **Language EN/ES** control in Settings re-renders the whole app — a real feature, not a dead toggle.

The deeper stack the product describes — USDC on an Ethereum L2, ERC-4337 smart accounts with a sponsoring paymaster, Bitso for the regulated fiat on/off-ramp — is surfaced (read-only) in **Advanced mode** and kept invisible by default.

---

## PWA & offline

`manifest.webmanifest` + `sw.js` make it installable (Add to Home Screen) and offline-capable: the service worker precaches the shell and runtime-caches the rest. (Service workers need `https://` or `localhost`, which `npm start` provides.)

## Deploy

It's static — point any host at the **`app/`** directory (Vercel, Netlify, GitHub Pages, S3, …). Hash routing means no rewrite rules are required. `server.js` is just a convenient local server; it isn't needed in production.

## Screen map

| Surface | Module | Route |
|---|---|---|
| Send (Rosa) | `screens/chatRosa.js` | `#/rosa` |
| Receive & choose (Carmen) | `screens/chatCarmen.js` | `#/carmen` |
| My Lana — balance | `screens/milana.js` | `#/mi-lana` |
| Transparency | `screens/transparency.js` | `#/transparencia` |
| Settings (power-user) | `screens/settings.js` | `#/ajustes` |
| Receipt / on-chain proof | `screens/comprobante.js` | `#/comprobante` |
| Launcher | `screens/home.js` | `#/` |

<div align="center"><br><b>Lana.</b> Your money, in a message. 🐑💛</div>
