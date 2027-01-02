/* Service worker of the SMK-37 editor app: keeps editor.html (one self-contained file) so the app also opens without a connection.
 * Network first (a new version arrives as soon as there is a connection), the saved copy when the network fails or is slow. */
const V = 'sloop3-smk37-editor-1', CORE = ['editor.html', 'manifest.webmanifest', 'pwa-180.png', 'pwa-192.png', 'pwa-512.png', 'pwa-maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), f = u.pathname.split('/').pop();
  if (r.method !== 'GET' || u.origin !== location.origin || !(f === 'editor.html' || CORE.includes(f))) return;   /* the installer, backup, DX7 page...: straight to the network */
  e.respondWith((async () => {
    const c = await caches.open(V);
    try {
      const net = fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x; });
      return await Promise.race([net, new Promise((_, no) => setTimeout(no, 5000))]);
    } catch (x) { return (await c.match(r, { ignoreSearch: true })) || (await c.match('editor.html')) || Response.error(); }
  })());
});
