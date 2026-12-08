// Version bumpée pour purger les entrées cross-origin (Supabase) mises en
// cache par erreur par les versions précédentes de ce fichier.
const CACHE_NAME = "helmet-legends-v4";
const ASSETS_TO_CACHE = ["/manifest.json", "/icon-512.png"];

// Fichiers statiques versionnés par leur nom (hash de contenu ajouté par
// le build, ex. /static/js/main.a1b2c3.js) : une nouvelle version a
// toujours une nouvelle URL, donc les servir directement depuis le cache
// sans repasser par le réseau est sûr et plus rapide (cache-first).
// Tout le reste same-origin (index.html, manifest, icône, future donnée
// publique) reste en network-first : ce sont ces fichiers qui doivent
// toujours refléter le dernier déploiement.
const isVersionedAsset = (url) => /\/static\/(js|css|media)\//.test(url.pathname);

// Installation : on met en cache les fichiers statiques non versionnés.
// Ne prend PAS le contrôle immédiatement (pas de skipWaiting ici) : le
// nouveau Service Worker reste "en attente" tant qu'un onglet avec
// l'ancienne version est ouvert, et l'app (voir public/index.html) en
// informe l'utilisateur plutôt que de changer de version sous ses pieds
// sans prévenir.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
});

// L'app peut demander explicitement l'activation immédiate (après que
// l'utilisateur a confirmé le rechargement sur la notification de
// nouvelle version).
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// Activation : on supprime les anciens caches et on prend le contrôle
// des onglets déjà ouverts, pour qu'un nouveau déploiement soit pris
// en compte sans que l'utilisateur ait à vider son cache manuellement.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Requêtes : voir isVersionedAsset ci-dessus pour la distinction
// cache-first / network-first. Seules les requêtes same-origin sont
// mises en cache : les appels vers Supabase (API privée, jeton
// d'authentification dans l'en-tête) ou tout autre service tiers
// (Cloudinary, qrserver) ne doivent jamais finir dans le Cache Storage
// local — ils ne sont ni interceptés ni mis en cache ici.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  const isSameOrigin = url.origin === self.location.origin;
  if (!isSameOrigin) return;

  if (isVersionedAsset(url)) {
    // Cache-first : l'URL change à chaque build, donc une correspondance
    // en cache est toujours la bonne version.
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return response;
        });
      })
    );
    return;
  }

  // Network-first (avec repli sur le cache hors ligne) pour tout le
  // reste same-origin : toujours servir le dernier déploiement quand le
  // réseau est disponible.
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

// Notifications push (nouveau message reçu).
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { title: "Helmet Legends", body: event.data?.text() || "" };
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "Helmet Legends", {
      body: data.body || "",
      icon: "/icon-512.png",
      badge: "/icon-512.png",
      data: { url: data.url || "/" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/";
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) return client.focus();
        }
        if (self.clients.openWindow) return self.clients.openWindow(url);
      })
  );
});
