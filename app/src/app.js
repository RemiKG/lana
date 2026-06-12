// Bootstrap: register every surface, build the phone shell, start the router,
// and wire the PWA service worker. Hash routes (#/rosa, #/mi-lana, …) keep it
// hostable on any static server.
import { register, start } from './router.js';
import { get, reset } from './store.js';
import { warm } from './brain.js';
import { buildHome } from './screens/home.js';
import { buildRosa } from './screens/chatRosa.js';
import { buildCarmen } from './screens/chatCarmen.js';
import { buildMiLana } from './screens/milana.js';
import { buildTransparency } from './screens/transparency.js';
import { buildSettings } from './screens/settings.js';
import { buildComprobante } from './screens/comprobante.js';

register('home', buildHome);
register('rosa', buildRosa);
register('carmen', buildCarmen);
register('mi-lana', buildMiLana);
register('transparencia', buildTransparency);
register('ajustes', buildSettings);
register('comprobante', buildComprobante);

// Stage escape hatch: visiting /?fresh resets the demo to its showcase state.
if (/[?&]fresh/.test(location.search)) {
  reset();
  location.replace(location.pathname);
}

document.documentElement.lang = get().lang;
warm(); // pre-warm the AI service so the first live question answers fast

const screen = document.querySelector('.app-phone .screen');
const viewport = document.createElement('div');
viewport.className = 'viewport';
const overlay = document.createElement('div');
overlay.className = 'overlay-layer';
screen.appendChild(viewport);
screen.appendChild(overlay);

start(viewport, overlay, 'home');

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
