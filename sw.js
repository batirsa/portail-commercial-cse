// Service worker du portail commercial BÂTIR S.A.
// - La page elle-même : réseau d'abord (toujours la dernière version), copie en réserve si pas de réseau.
// - Les appels au serveur (API) ne sont jamais mis en cache : les saisies hors connexion sont gérées par le portail.
const VERSION = 'batir-portail-v2';
const COQUILLE = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(COQUILLE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(res => { const copie = res.clone(); caches.open(VERSION).then(c => c.put(r, copie)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('./')))
  );
});
