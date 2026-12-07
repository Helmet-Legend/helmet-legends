# Helmet Legends — Routes et parcours utilisateurs (Phase 0)

## Mécanisme de navigation réel

Il n'y a pas de routeur (React Router ou équivalent). `src/App.js` maintient un état `screen` (chaîne de caractères) ; `setScreen(next)` met à jour cet état ET appelle `window.history.pushState({ screen: next }, "")`, avec un listener `popstate` qui restaure l'état correspondant. Ça donne un comportement de "retour" fonctionnel (geste navigateur/Android), **mais l'URL affichée reste toujours `/`** quel que soit l'écran — aucun lien profond, aucun partage d'URL vers un écran interne possible.

La seule exception est gérée en dehors d'`App.js`, dans `src/index.js` : si `window.location.pathname` correspond à `/helmet/<uuid>`, `PublicHelmet` est rendu directement, sans jamais charger `App`.

## Table des écrans (valeur de `screen` → composant)

| Valeur | Composant | Accessible depuis |
|---|---|---|
| `home` (défaut) | `Home` | Point d'entrée |
| `registry` | `Registry` | Menu Accueil |
| `add` | `AddHelmet` | Accueil (CTA premier casque), Registry (nouvelle pièce), Registry → édition, Details → édition, Expert (après identification) |
| `details` | `Details` | Registry (clic sur une pièce) |
| `stats` | `Stats` | Menu Accueil |
| `expert` | `Expert` | Menu Accueil |
| `compare` | `Compare` | Menu Accueil (écran atteignable mais fonctionnalité désactivée par flag) |
| `handbook` | `Handbook` | Menu Accueil |
| `lotsearch` | `LotSearch` | Menu Accueil |
| `account` | `Account` | Menu Accueil |
| `gallery` | `Gallery` | Menu Accueil |
| `listings` | `Listings` | Menu Accueil |
| `messages` | `Messages` | Menu Accueil, ou automatiquement après "Contacter" depuis Gallery/Listings (`pendingConversationId`) |
| `links` | `Links` | Menu Accueil |
| `dashboard` | `Dashboard` | Menu Accueil, uniquement si `profile.is_admin` |
| *(hors `screen`)* `/helmet/:id` | `PublicHelmet` | Lien externe uniquement (QR code du certificat PDF) |

## Parcours principaux observés dans le code

### Première visite
1. `App.js` monte sans session → `supabase.auth.signInAnonymously()` automatique.
2. Écran `home` affiché, `collectionCount = 0` → bannière CTA + modale de bienvenue (une seule fois, `localStorage`).
3. Clic "Ajouter mon premier casque" → écran `add`, `selectedHelmet` explicitement remis à `null`.

### Identification assistée → ajout
1. `expert` : parcours de questions (bords, évents, décals).
2. En fin de parcours, `setSelectedHelmet(...)` puis navigation vers `add`, formulaire pré-rempli des champs identifiés.

### Ajout / édition d'un casque
1. `add` : saisie (aucun champ bloquant), upload de 0 à 5 photos.
2. Sauvegarde → `App.js` fait un `insert` ou `update` sur `helmets` selon la présence de `helmetData.id`, puis `fetchCollection()` recharge toute la liste.
3. Retour vers `registry` ou `details` selon le point d'entrée.

### Publication en Galerie / Vente-Échange
1. Depuis `details`, actions "Publier" → `handleUpdateListing` (`App.js`) met à jour `is_public`/`listing_type` sur `helmets`.
2. Contrainte serveur : le trigger `require_profile_for_public_helmet` bloque la publication si le compte n'a pas de profil (= pas de pseudo = pas de compte sécurisé).

### Contact entre collectionneurs
1. Depuis `gallery` ou `listings`, bouton "Contacter" → RPC `start_conversation_about_helmet`.
2. `App.js` reçoit l'id de conversation, le stocke dans `pendingConversationId`, bascule sur `messages`.
3. `Messages.jsx` consomme ce paramètre (`onConsumedInitial`) pour ouvrir directement le bon fil.

### Certificat public (QR code)
1. PDF généré depuis `details` contient un QR code pointant vers `https://app.helmetlegends.com/helmet/<uuid>`.
2. Scan → chargement direct de `PublicHelmet`, sans session, via `get_public_helmet_certificate`.

## États gérés par écran (loading / empty / error)

Inventaire rapide, à affiner en Phase 1 :

| Écran | Loading | Empty | Error réseau |
|---|---|---|---|
| `LotSearch` | Oui (spinner + texte) | Oui ("Aucun résultat") | Oui (ajouté lors d'un audit antérieur : message + bouton Réessayer) |
| `Dashboard` | Oui | — (admin only) | Oui ("Accès refusé ou erreur de chargement") |
| `PublicHelmet` | Oui | Oui ("Fiche introuvable") | Confondu avec l'état "introuvable" (pas de distinction erreur réseau vs id inexistant) |
| `Registry` / `Gallery` / `Listings` | **À vérifier précisément en Phase 1** — pas de grep fiable pour un état de chargement explicite trouvé lors de cette passe |
| `AddHelmet` | Pas d'état de sauvegarde en cours visible distinctement de la désactivation du bouton | — | Pas de gestion d'erreur réseau visible au-delà de l'`alert()` générique dans `App.js` (`handleSave`/`handleDelete`) |

## Éléments impossibles à vérifier depuis cette seule lecture de code

- Le comportement exact des transitions d'écran sur mobile réel (geste retour Android en particulier) n'a été vérifié que par lecture de code, pas par test sur appareil.
- Aucun diagramme de flux formel n'existait avant ce document ; celui-ci est reconstruit par lecture du code, pas extrait d'une spécification préexistante.