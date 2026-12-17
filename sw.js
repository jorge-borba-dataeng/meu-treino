/* Service worker do Meu Treino: guarda o app para abrir sem internet.
   Troque VERSION a cada publicação; o app avisa que há versão nova. */
const VERSION = 'mt-2026-12-17-36';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'css/app.css', 'js/config.js', 'vendor/supabase.js', 'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css', 'js/theme.js', 'js/cloud.js', 'js/ex-extra.js', 'js/app.js', 'js/pwa.js', 'fonts/fonts.css',
  'fonts/barlow-latin-400-normal.woff2', 'fonts/barlow-latin-500-normal.woff2',
  'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-latin-700-normal.woff2',
  'fonts/barlow-condensed-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-700-normal.woff2',
  'fonts/barlow-condensed-latin-800-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png', 'icons/favicon-32.png', 'data/gyms.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Outros domínios (Supabase, mapa, Maps, Wellhub) nunca passam pelo cache.
  if (url.origin !== self.location.origin) return;

  // Páginas e a lista de academias: rede primeiro, cache se estiver sem internet.
  if (req.mode === 'navigate' || url.pathname.endsWith('/data/gyms.json')) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('index.html')))
    );
    return;
  }

  // Arquivos do app: cache primeiro (a versão muda junto com VERSION).
  e.respondWith(caches.match(req).then((r) => r || fetch(req)));
});

// Lembrete de treino: o aviso chega sem conteúdo nenhum (nada pessoal passa pelo servidor de push).
self.addEventListener('push', (e) => {
  e.waitUntil(self.registration.showNotification('Meu Treino', {
    body: 'Hoje é dia de treino. Bora?',
    icon: 'icons/icon-192.png',
    badge: 'icons/favicon-32.png',
    tag: 'lembrete',
    lang: 'pt-BR',
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((lista) => {
      for (const c of lista) if (new URL(c.url).origin === self.location.origin && 'focus' in c) return c.focus();
      return self.clients.openWindow('./');
    })
  );
});
