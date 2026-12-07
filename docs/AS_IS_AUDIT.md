# Helmet Legends — Audit de l'existant (Phase 0)

Date : 7 décembre 2026
Périmètre : lecture seule, aucun fichier applicatif modifié.

## 1. Stack confirmée

| Domaine | Valeur réelle observée |
|---|---|
| Framework | React 19.3.1, `react-scripts` 5.0.1 (Create React App), aucun fichier Vite |
| Langage | JavaScript (`.js`/`.jsx`) uniquement — **zéro fichier `.ts`/`.tsx`** malgré `typescript@5.9.3` présent en devDependency (dépendance inutilisée) |
| Gestionnaire de paquets | pnpm (`pnpm-lock.yaml`, `packageManager` épinglé à `pnpm@10.33.0`) — `package-lock.json` et `yarn.lock` ont été supprimés lors d'un nettoyage antérieur |
| Backend | Supabase JS 2.118.0 (auth, Postgres via `.from()`/`.rpc()`, Realtime) |
| Stockage images | Cloudinary (upload non signé, voir `src/utils/cloudinary.js`) — **aucun usage de Supabase Storage** (`grep ".storage."` : 0 résultat) |
| PDF | `jspdf` |
| QR code | `qrcode` (génération locale) + `api.qrserver.com` (génération distante pour le certificat PDF) |
| Service Worker | `public/sw.js`, fait main, stratégie réseau-prioritaire, mise en cache restreinte au same-origin (corrigée lors d'un audit sécurité antérieur) |
| Icônes | `lucide-react` |
| Routing | **Aucun routeur** — un seul état `screen` (string) dans `App.js` fait office de navigation ; une seule vraie route basée sur l'URL existe, gérée à la main dans `src/index.js` (`/helmet/:id`, voir §4) |

## 2. Scripts npm disponibles

```json
"scripts": {
  "start": "react-scripts start",
  "build": "react-scripts build",
  "test": "react-scripts test --env=jsdom",
  "eject": "react-scripts eject"
}
```

- Pas de script `lint` ni `typecheck` dédié (ESLint ne tourne qu'implicitement pendant `build`/`start`, via la config intégrée de `react-scripts`).
- `.eslintrc.json` ne contient qu'un `parser` TypeScript, aucune règle React.
- **Aucun fichier de test n'existe** (`*.test.*`, `*.spec.*` : 0 résultat dans `src/`). Le script `test` existe mais n'a rien à exécuter.

## 3. Résultat du build (exécuté le 7 décembre 2026)

```
pnpm install   → OK (1258 paquets, avertissement peer-dependency non bloquant : react-scripts attend typescript ^3/^4, 5.9.3 est installé)
CI=true pnpm run build → Compiled successfully, 0 warning
```

Tailles après gzip :

| Fichier | Poids |
|---|---|
| `main.*.js` | 304,85 kB |
| chunk 1 | 46,35 kB |
| chunk 2 | 33,56 kB |
| chunk 3 | 11,72 kB |
| **Total JS (gzip)** | **≈ 396 kB** |

Assets statiques lourds hors bundle JS :

| Ressource | Poids |
|---|---|
| `public/DATABASE_ULTIME_NORMALISEE.json` | **16 Mo**, téléchargé intégralement dans le navigateur par `LotSearch.jsx` au premier usage de la recherche (voir Phase 3 du plan directeur — déjà identifié comme chantier prioritaire) |
| `src/assets/` (31 fichiers) | 4,1 Mo, déjà converti en WebP lors d'un passage antérieur |

## 4. Navigation réelle (confirmé dans le code)

- `src/App.js` : un `useState("home")` (`screen`) pilote un `switch` qui rend l'un des 16 écrans. `setScreen()` fait un `window.history.pushState({ screen: next }, "")` et un listener `popstate` restaure l'état — ça simule un historique, mais **il n'existe aucune URL distincte par écran** (l'URL reste toujours `/`). Pas de deep link possible vers "Ma Collection" ou une fiche casque interne.
- `src/index.js` : avant même de monter `App`, un regex capture `^/helmet/([0-9a-fA-F-]{36})/?$` sur `window.location.pathname` et rend `PublicHelmet` directement si ça matche — **c'est la seule vraie route basée sur l'URL de toute l'application**, utilisée pour le lien QR code du certificat public.

## 5. Duplication de logique confirmée

`src/hooks/useCollection.js` existe (fetch/addOrUpdate/remove sur la table `helmets`) mais **n'est importé nulle part** — vérifié par recherche d'import, la seule occurrence du nom "useCollection" ailleurs dans `src/` est un commentaire dans `AddHelmet.jsx` qui le mentionne sans l'utiliser. La logique de collection réellement active vit dans `App.js` (`fetchCollection`, `handleSave`, `handleDelete`). `useCollection.js` est du code mort, redondant avec celui d'`App.js`, à traiter en Phase 1.

## 6. Feature flags

`src/config/features.js` : un seul flag, `COMPARATOR_ENABLED = false`, avec commentaire explicite sur la cause (droits des images de décals de référence non clarifiés). Cohérent avec la consigne du plan directeur de ne pas réactiver sans validation des droits.

## 7. Éléments impossibles à vérifier depuis ce dépôt

- **Politiques RLS et schéma SQL réels** : non présents dans le dépôt Git (confirmé : `find . -iname "*.sql"` ne retourne rien, pas de dossier `supabase/migrations`). Un audit de sécurité Supabase a néanmoins été mené précédemment dans cette session via l'API Supabase elle-même (voir le détail dans `docs/KNOWN_ISSUES.md`), mais cet état n'est pas versionné et peut diverger du code applicatif sans qu'aucune trace Git ne l'indique.
- **Configuration Cloudinary réelle** (preset non signé, quotas, restrictions de format) : visible côté client dans `src/utils/cloudinary.js`, mais la configuration serveur (règles du preset dans le dashboard Cloudinary) n'est pas accessible depuis ce dépôt.
- **Droits de réutilisation des images de référence** (décals, photos de casques) et de `DATABASE_ULTIME_NORMALISEE.json` : aucune mention de licence/source consolidée trouvée dans le dépôt en dehors du champ `sources` de chaque entrée JSON (ex. "Brian Ice Rev. 11 (V4)") — insuffisant pour statuer sur les droits de redistribution.
- **Comportement réel en production sous charge** (nombre d'utilisateurs simultanés, temps de réponse serveur) : non mesurable depuis ce dépôt, seules les données d'usage cumulées sont consultables via Supabase (voir `docs/KNOWN_ISSUES.md`).
- **Conformité juridique** (RGPD au-delà de ce qui est déjà implémenté, règles des stores Apple/Google au moment d'une future soumission iOS) : non vérifiable par une lecture de code.