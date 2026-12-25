// Opens the saved locked page first, so the app starts without a connection.
// It only ever hands out the locked page and the files listed here. Nothing unlocked is saved.
const PAGE = 'planner-page', FILES = 'planner-files-a697695d';
const LIST = ['manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', (e) => e.waitUntil(
  caches.open(FILES).then((c) => c.addAll(LIST.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((all) => Promise.all(all.filter((n) => n.startsWith('planner-files-') && n !== FILES).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
async function page(request) {
  try {
    const c = await caches.open(PAGE), now = await c.match('current');
    const saved = now && (await c.match('page-' + (await now.json()).build));
    if (saved) return saved;
  } catch (e) {}
  return fetch(request);
}
self.addEventListener('fetch', (e) => {
  const r = e.request, scope = self.registration.scope;
  if (r.method !== 'GET' || !r.url.startsWith(scope)) return;
  const name = r.url.slice(scope.length).split(/[?#]/)[0];
  if (r.mode === 'navigate' && (name === '' || name === 'index.html')) return e.respondWith(page(r));
  if (LIST.includes(name)) e.respondWith(caches.open(FILES).then((c) => c.match(name)).then((m) => m || fetch(r)));
});
