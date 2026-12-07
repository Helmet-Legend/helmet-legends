# Phase 12 — PWA, Android et iOS (partielle)

Sous-ensemble implémenté : **12.1 (Service Worker)**. **12.2 (prototype Capacitor)** et
**12.3 (tests sur appareils réels)** ne sont pas traités ici — voir "Reporté".

## 12.1 — Service Worker : revu

`public/sw.js` servait déjà tout le same-origin en network-first (corrigé en audit
antérieur pour ne jamais mettre en cache le cross-origin — Supabase/Cloudinary/
qrserver). Ce qui manquait par rapport au plan :

1. **Assets versionnés en cache-first** : les fichiers de build (`/static/js/*`,
   `/static/css/*`, `/static/media/*`) portent un hash de contenu dans leur nom — une
   nouvelle version a toujours une nouvelle URL. Les servir en network-first (comme
   avant) était inutilement lent/coûteux en réseau à chaque chargement : une
   correspondance en cache est toujours la bonne version. Passés en cache-first.
   Vérifié en Node.js (hors navigateur) que la détection par motif d'URL distingue
   correctement ces fichiers du reste (`manifest.json`, `/`, icônes) — voir le script
   dans le commit.
2. **Notification de nouvelle version** : `self.skipWaiting()` s'exécutait
   automatiquement à l'installation, donc un nouveau déploiement changeait
   silencieusement de version sous les pieds d'un utilisateur ayant déjà l'app ouverte,
   sans qu'il en soit informé. Retiré ; le nouveau Service Worker reste "en attente"
   (comportement standard du navigateur), et `public/index.html` écoute
   `updatefound`/`statechange`, prévient l'utilisateur via une confirmation ("Une
   nouvelle version est disponible. Recharger maintenant ?"), et ne déclenche
   `skipWaiting` (puis le rechargement de la page via `controllerchange`) qu'après son
   accord.
3. Déjà conformes, non modifiés : données privées jamais mises en cache (cross-origin
   exclu du tout), versionnement + purge des anciens caches à l'activation (`CACHE_NAME`
   bumpé → `v4` pour cette revue).

## Gestion hors ligne (documentée comme demandé par le plan)

- **Hors ligne, première visite jamais faite** : rien n'est en cache, l'app ne peut pas
  se charger (pas de mode "hors ligne total" dès la première utilisation — attendu pour
  une app qui dépend de Supabase pour l'essentiel de son contenu).
- **Hors ligne, après au moins une visite réussie** : le shell de l'app (JS/CSS
  versionnés, `index.html`, manifeste, icône) se charge depuis le cache. Les données
  (collection, galerie, messages) ne se chargent pas : elles dépendent toutes de
  Supabase, jamais mis en cache par choix (données privées). L'utilisateur voit l'app
  se charger mais les écrans affichent leurs états de chargement/erreur existants, pas
  de données obsolètes trompeuses.
- **Reconnexion** : au retour du réseau, un rechargement de page reprend normalement ;
  aucune synchronisation en arrière-plan n'est implémentée (pas de écriture hors ligne
  en attente).

## Vérification effectuée

- `node --check public/sw.js` : syntaxe valide.
- Logique `isVersionedAsset` vérifiée en Node.js contre 5 cas (fichiers versionnés vs
  non versionnés).
- `pnpm run build` : les chemins réels du build (`build/static/js/main.*.js`,
  `build/static/css/main.*.css`) confirment que le motif utilisé correspond bien à la
  sortie réelle de `react-scripts build`.
- `pnpm run lint` (0 erreur) et `pnpm test` (27/27) : sans régression (ces fichiers sont
  hors du périmètre ESLint/Jest, mais le reste de l'app n'a pas été affecté).
- **Non vérifié** : comportement réel du prompt de mise à jour dans un navigateur (même
  limite réseau que les phases précédentes — CDN/Supabase bloqués dans ce sandbox).

## Reporté (hors périmètre de ce lot)

- **12.2 — Prototype Capacitor** : le plan le place explicitement "après stabilisation
  de la version Web" et liste des fonctionnalités natives (caméra, partage, deep links,
  permissions...) qui sortent du périmètre d'une revue de code — nécessite une décision
  produit et un projet Capacitor séparé, pas une modification du code web existant.
- **12.3 — Tests sur appareils réels** (Android bas de gamme, iPhone, réseau lent, mode
  avion, permission caméra refusée, session expirée, upload interrompu, notifications
  désactivées) : nécessite du matériel physique, qu'une session de code n'a pas. À
  planifier comme campagne de test manuelle séparée.
