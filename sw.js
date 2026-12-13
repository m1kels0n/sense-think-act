/* Saves every file of the training on this device the first time it opens, so it then works offline.
   A new upload changes VERSION, and the browser fetches the new files on the next visit. */
const VERSION = 'sta-270864042f45';
const FILES = ["assets/icons/apple-touch-icon.png","assets/icons/icon-192.png","assets/icons/icon-512.png","css/style.css","index.html","js/app.js","js/appinventor.js","js/breadboard.js","js/codeview.js","js/course.js","js/handout.js","js/icons.js","js/lessons/appinventor.js","js/lessons/arduino-basics.js","js/lessons/breadboard.js","js/lessons/control.js","js/lessons/esp32.js","js/lessons/foundations.js","js/lessons/inputs.js","js/lessons/iot.js","js/lessons/libraries.js","js/lessons/library.js","js/lessons/robots.js","js/lessons/sensors-more.js","js/lessons/sensors-motors.js","js/pages/library.js","js/pages/reference.js","js/pages/samples.js","js/pinouts.js","js/sim/arena.js","js/sim/circuit.js","js/sim/engine.js","js/sim/flow.js","js/sim/parts-more.js","js/sim/steps.js","js/util.js","js/vendor/qrcode.js","js/widgets.js","manifest.webmanifest","start.html"];
const SCOPE = self.registration.scope, BASE = new URL(SCOPE).pathname;
const key = u => { let p = u.pathname.slice(BASE.length); if (!p || p.endsWith('/')) p += 'index.html'; else if (!/\.[a-z0-9]+$/i.test(p)) p += '.html'; return new URL(p, SCOPE).href; };
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSION);
  await Promise.all(FILES.map(async f => {
    const u = new URL(f, SCOPE).href, r = await fetch(u, { cache: 'reload' });
    if (!r.ok) throw new Error(f + ': ' + r.status);
    await c.put(u, r.redirected ? new Response(await r.blob(), { status: 200, headers: r.headers }) : r);   // hosts that drop ".html" redirect
  }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('sta-') && k !== VERSION) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith(BASE + 'download/')) return;
  e.respondWith((async () => {
    const hit = await caches.match(key(u), { cacheName: VERSION });
    if (hit) return hit;
    try { return await fetch(r); } catch (err) {
      const home = r.mode === 'navigate' && await caches.match(new URL('index.html', SCOPE).href, { cacheName: VERSION });
      if (home) return home;
      throw err;
    }
  })());
});
