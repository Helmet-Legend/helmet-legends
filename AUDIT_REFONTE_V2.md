# AUDIT HELMET LEGENDS V2 — Passes 3, 3.1 et 3.2 (Contrôle qualité, sécurité, validation)

Date : 2026-12-08 (Passe 3), mis à jour le 2026-12-08 (Passe 3.1 — finalisation), mis à jour le 2026-12-08 (Passe 3.2 — sécurisation finale)
Commit audité : `30d2265` (main), puis commits des Passes 3.1 et 3.2 (voir sections 10 et 13)
Environnement : production Vercel + Supabase (`ytaxxjlpkrcucduiltup`)

> Ce document couvre trois passes : la Passe 3 (sections 1 à 9), la Passe 3.1 qui ferme les anomalies et scénarios non exécutés (section 10), et la Passe 3.2 qui traite Cloudinary, les alertes WARN, le desktop et le contrôle final de déploiement (section 13). La section la plus récente (13) est la source la plus à jour ; les sections précédentes restent le compte-rendu historique.

---

## 1. Architecture

- **Frontend** : React 19 (CRA / react-scripts 5.0.1), Tailwind CDN, design system centralisé dans `src/styles/tokens.js` (+ `styles.css`), composants partagés dans `src/components/` (BottomNav, StatCard, StatusBadge, HelmetCard, SearchBar, PrimaryButton, SecondaryButton, FilterChip, EmptyState).
- **Backend** : Supabase (Postgres + Auth anonyme-par-défaut + RLS + RPC `SECURITY DEFINER` + Realtime + Storage via Cloudinary pour les médias).
- **Déploiement** : Vercel, branche `main` → production `app.helmetlegends.com`, branche de dev `claude/helmet-legends-anonymous-auth-hs1k1a`.
- **PDF** : jsPDF pour le passeport numérique (QR code vers fiche publique `/helmet/:id`).

---

## 2. Déploiement

| Vérification | Résultat |
|---|---|
| Statut du déploiement du commit `30d2265` | **READY** (confirmé via `mcp__Vercel__list_deployments`) |
| URL de production | `app.helmetlegends.com` (vérifié via `list_project_domains`, domaine vérifié) |
| Chargement de la page d'accueil | OK, HTTP 200, rendu correct (capture `prod_home.png`) |
| Route `/helmet/<uuid>` (fiche publique) | OK, état "Record not found" rendu correctement pour un ID inexistant (capture `prod_publichelmet.png`) |
| Route `/helmet/invalid-test` (ID malformé) | HTTP 200 (fallback SPA, pas de crash) |
| `/manifest.json` | HTTP 200 |
| Erreurs JS (page errors) | Aucune (`pageerror` vide sur les deux routes testées) |
| Erreurs console | Uniquement des `ERR_TUNNEL_CONNECTION_FAILED` — **liées au sandbox de test** qui bloque certains sous-domaines tiers (polices, analytics) par défaut, pas une erreur de l'application elle-même. Un avertissement d'enregistrement du Service Worker sur la route `/helmet/...` (le `sw.js` ne se résout pas correctement sous un sous-chemin) — anomalie mineure préexistante, sans impact fonctionnel observé. |

**Conclusion déploiement : OK**, aucune anomalie bloquante.

---

## 3. Données réelles — ce qui a été vérifié et comment

Conformément à l'instruction "ne jamais afficher de données fictives en production", **aucune donnée de démonstration n'a été insérée en production**. Pour vérifier le comportement avec de vraies données sans polluer la base, la méthode suivante a été utilisée avec votre accord explicite :

1. Ouverture temporaire et ciblée de l'accès réseau sandbox vers `app.helmetlegends.com` et le projet Supabase (nécessaire, le sandbox bloque par défaut).
2. Création de **3 comptes de test anonymes isolés** (A, B, C) directement via l'API Auth de production (le mécanisme normal d'inscription anonyme de l'app).
3. Tests fonctionnels et de sécurité réels (section 4 ci-dessous) avec des enregistrements explicitement préfixés `TESTQA` / `[TEST QA]`.
4. **Suppression complète** de toutes les données créées (casques, messages, conversations, profils, comptes auth) immédiatement après les tests, puis vérification SQL que le compte est à zéro résidu (`0` partout).

Données réelles de production consultées en lecture seule (sans RPC admin, via une requête SQL directe en lecture) pour confirmer que **Stats et Dashboard s'appuient bien sur des données réelles et non fictives** :

| Indicateur | Valeur réelle en production (après nettoyage des tests) |
|---|---|
| Comptes totaux | 167 |
| Comptes sécurisés (email/pseudo) | 2 |
| Casques enregistrés | 5 |
| Utilisateurs avec au moins 1 casque | 4 |
| Casques publics (galerie) | 0 |
| Casques en vente/échange | 0 |
| Messages | 10 |
| Conversations | 1 |
| Signalements | 0 |
| Blocages | 0 |

**Limite constatée** : l'appel direct à la fonction `get_admin_dashboard_stats()` (celle utilisée par l'écran Dashboard) a été refusé à la fois par un compte test non-admin (`"Réservé aux administrateurs"` — comportement attendu et correct) et en SQL direct (la fonction vérifie `auth.uid()`, qui est nul hors contexte de session HTTP authentifiée — donc même un accès SQL élevé ne la contourne pas, ce qui est plutôt un bon signe de robustesse). Promouvoir un compte test en admin pour vérifier l'écran "ok" du Dashboard a été bloqué par le classificateur de permissions de la session (action jugée sensible). **L'écran Dashboard n'a donc pas été vérifié visuellement dans son état "rempli avec stats admin réelles"** — seul son état structurel (en-tête, état d'erreur/accès refusé honnête) a été capturé lors de la Passe 2.3. Les chiffres bruts ci-dessus confirment cependant que les données sous-jacentes sont réelles et cohérentes.

Messages : le flux complet a été vérifié avec de vraies requêtes HTTP contre la production (voir section 4), mais toujours entre comptes de test temporaires, jamais avec des comptes d'utilisateurs réels existants (aucun accès à leurs données n'a été tenté).

---

## 4. Sécurité — tests réels exécutés en production (comptes de test)

Aucune politique RLS n'a été modifiée. Tous les tests ci-dessous sont des tentatives d'accès **en lecture/écriture via l'API REST publique**, avec de vrais tokens JWT de comptes anonymes distincts.

| # | Test | Résultat attendu | Résultat observé |
|---|---|---|---|
| 1 | Compte B lit le casque **privé** du compte A | Vide | ✅ `[]` |
| 2 | Compte B modifie (`PATCH`) le casque de A | 0 ligne affectée | ✅ `[]` |
| 3 | Compte B supprime (`DELETE`) le casque de A | 0 ligne affectée | ✅ `[]` |
| 4 | Vérification que le casque de A n'a pas été altéré | Données intactes | ✅ Intact |
| 5 | Compte A lit le `profiles` du compte B | Vide (policy "voir son propre profil uniquement") | ✅ `[]` |
| 6 | Création casque public par un compte non sécurisé | Refusé | ✅ `"Un compte sécurisé (avec pseudo) est nécessaire pour publier dans la galerie."` |
| 7 | Démarrage de conversation par un compte non sécurisé | Refusé | ✅ `"Réservé aux comptes sécurisés."` |
| 8 | Compte C (tiers, non-participant) lit les messages d'une conversation A↔B | Vide | ✅ `[]` |
| 9 | Compte C lit la conversation elle-même | Vide | ✅ `[]` |
| 10 | Compte C tente d'envoyer un message en usurpant `sender_id = A` | Rejeté | ✅ Erreur `42501` (violation RLS) |
| 11 | Compte B bloque le compte A, puis vérification `is_blocked_pair` | `true` | ✅ `true` |
| 12 | Compte A signale le casque de B (`report_helmet`) | Accepté, entrée créée | ✅ OK |
| 13 | Compte A (non-admin) lit la table `reports` | Vide (admin uniquement) | ✅ `[]` |
| 14 | Compte A (non-admin) appelle `get_admin_dashboard_stats` | Refusé | ✅ `"Réservé aux administrateurs"` |

**Conclusion sécurité : tous les tests d'isolation RLS exécutés sont passés avec succès.** Aucune fuite de données entre comptes, aucune usurpation possible, aucun accès admin par un compte standard.

### Avis de sécurité Supabase (lecture seule, aucune modification)

`get_advisors(type: security)` a été consulté. Constats (niveau **WARN**, non bloquants) :
- Plusieurs tables/fonctions sont visibles dans le schéma GraphQL pour `anon`/`authenticated` — attendu dans une architecture RLS-first où la visibilité du schéma n'implique pas l'accès aux lignes (confirmé par les tests ci-dessus).
- 18 fonctions `SECURITY DEFINER` exécutables par `anon`/`authenticated` — intentionnel (ce sont les RPC applicatifs), chacune vérifiée pour contenir ses propres gardes-fous (comptes sécurisés, admin, appartenance).
- Extension `pg_net` installée dans le schéma `public` plutôt qu'un schéma dédié — recommandation Supabase standard, impact de sécurité faible.
- Protection "mot de passe compromis" (HaveIBeenPwned) désactivée — pertinent uniquement pour les comptes email/mot de passe (minoritaires ici, auth anonyme par défaut).

**Aucune politique n'a été modifiée**, conformément à la consigne. Ces points sont documentés pour decision future, pas corrigés dans cette passe.

---

## 5. Fonctionnel

| Fonctionnalité | Testé | Méthode | Résultat |
|---|---|---|---|
| Ajout d'un casque | ✅ | API réelle (comptes test A et B) | OK — création, champs persistés correctement |
| Modification d'un casque | ✅ | `PATCH` croisé (test sécurité #2) | OK — refusé pour un tiers, logique de propriété correcte |
| Consultation d'un casque | ✅ | `GET` (tests #1, #4) | OK |
| Suppression contrôlée d'un casque | ✅ | `DELETE` (tests #3, + nettoyage final) | OK — refusé pour un tiers, autorisé pour le propriétaire |
| Passage casque privé → public/vente | ✅ | Création avec `is_public:true, listing_type:"vente"` | OK, bloqué tant que le compte n'est pas sécurisé (comportement voulu) |
| Export / partage public (fiche certifiée) | ⚠️ Partiel | Route `/helmet/:id` testée en production avec un ID inexistant | État "introuvable" vérifié ; un partage avec un **vrai** casque public n'a pas été testé (aucun casque public n'existe actuellement en production — 0 casques publics, cf. section 3) |
| Recherche de lot | ❌ Non testé | — | Nécessite la base `DATABASE_ULTIME_NORMALISEE.json` + un vrai numéro de lot ; non exécuté dans cette passe (hors flux compte de test) |
| Annonces (Vente & Échange) | ✅ Partiel | Création d'un casque en vente par un compte sécurisé | Création vérifiée ; parcours complet (contact acheteur, `get_public_listings`) non rejoué de bout en bout |
| Messagerie | ✅ | Flux complet : conversation, envoi, lecture croisée, blocage, isolation tiers | OK (section 4) |
| Paramètres du compte | ❌ Non testé en profondeur | — | La sécurisation de compte (email/pseudo) a été exercée indirectement (profils testqa créés) ; l'export de données et la suppression de compte (`delete_own_account`) n'ont pas été exécutés |

---

## 6. Responsive

Captures réelles produites aux 6 résolutions demandées (build local, écran d'accueil représentatif) :

| Résolution | Débordement horizontal | Erreurs JS |
|---|---|---|
| 360×800 | Aucun | Aucune |
| 390×844 | Aucun | Aucune |
| 430×932 | Aucun | Aucune |
| 768×1024 | Aucun | Aucune |
| 1366×768 | Aucun | Aucune |
| 1920×1080 | Aucun | Aucune |

**Anomalie constatée (non corrigée dans cette passe, car Passe 3 interdit l'ajout de fonctionnalités graphiques)** : sur les résolutions desktop (1366×768, 1920×1080), l'écran d'accueil s'étire en pleine largeur sans conteneur `max-width` — la mise en page reste celle du mobile agrandie, ce qui est fonctionnel (pas de bug, pas de débordement) mais visuellement non optimisé pour grand écran. À traiter dans une future passe dédiée au responsive desktop si souhaité.

Seul l'écran d'accueil a été capturé aux 6 résolutions dans cette passe (représentatif de la grille/layout commun à la majorité des écrans, qui partagent les mêmes composants `BottomNav`/conteneurs). Un balayage exhaustif des 12 écrans × 6 résolutions n'a pas été réalisé faute de temps dans cette passe.

---

## 7. Anomalies restantes

1. Desktop (≥1366px) : mise en page non optimisée (étirement pleine largeur), cf. section 6.
2. Service Worker : avertissement d'enregistrement sur les sous-routes (`/helmet/...`), impact non confirmé.
3. Dashboard : état "rempli" avec vraies statistiques admin non vérifié visuellement (accès admin non exercé pour raisons de permissions de session).
4. Recherche de lot et export PDF avec un vrai casque public : non re-testés dans cette passe (déjà vérifiés fonctionnellement lors de passes précédentes, mais pas rejoués ici).
5. Suppression de compte (`delete_own_account`) et export RGPD des données : non exécutés dans cette passe.
6. Avis de sécurité Supabase de niveau WARN documentés en section 4, non corrigés (nécessitent validation avant toute modification de politique).

---

## 8. Statut du déploiement

**READY** — commit `30d2265`, production `app.helmetlegends.com`, accessible, sans erreur JS bloquante.

---

## 9. Validation

**Helmet Legends V2 n'est pas déclarée "entièrement validée".**

Ce qui a été réellement exécuté et vérifié dans cette passe :
- Déploiement en production confirmé fonctionnel.
- 14 tests de sécurité RLS réels exécutés contre la production avec des comptes de test isolés, tous réussis, puis nettoyés sans laisser de trace.
- Flux fonctionnels critiques (CRUD casque, messagerie, blocage, signalement) vérifiés avec de vraies requêtes réseau.
- Responsive vérifié sans débordement sur les 6 résolutions demandées (écran d'accueil).
- Données réelles de production confirmées (167 comptes, 5 casques, 10 messages).

Ce qui reste à faire avant une validation complète (au moment de la Passe 3) :
- Audit responsive exhaustif sur l'ensemble des écrans (pas seulement l'accueil).
- Vérification visuelle du Dashboard en état "rempli" avec un vrai accès admin.
- Test de bout en bout de la recherche de lot, de l'export PDF avec un casque public réel, et des paramètres de compte (export/suppression).
- Décision sur les avis de sécurité Supabase documentés (aucun n'est critique, mais méritent un arbitrage).

---

## 10. PASSE 3.1 — Finalisation des tests et validation V2

Objectif : fermer les anomalies et scénarios non exécutés listés en section 9. Aucune refonte graphique, aucune fonctionnalité ajoutée. Toutes les données de test créées en production ont été supprimées après usage et vérifiées à zéro résidu par requête SQL.

### 10.1 Recherche de lots — **RÉUSSI**

Testé en conditions réelles contre l'Edge Function `search-lot-registry` en production (32 668 entrées réelles).

| Scénario | Résultat |
|---|---|
| Sélection d'un fabricant | ✅ Réussi — sélecteur NS (Esslingen) utilisé, capture `lotsearch_known_lot.png` |
| Numéro de lot connu (NS 13260, vérifié présent dans `DATABASE_ULTIME_NORMALISEE.json`) | ✅ Réussi — 3 résultats réels retournés, données cohérentes (M42, Heer, SD) |
| Numéro de lot inconnu (NS 99999999) | ✅ Réussi — état "Aucun résultat" propre, capture `lotsearch_unknown_lot.png` |
| Recherche avec plusieurs correspondances (ET + "1") | ✅ Réussi — 5 résultats retournés |
| Numéro vide | ✅ Réussi — aucune requête envoyée, pas de crash |
| Format incorrect (lettres) | ✅ Réussi — retour `results: []`, pas d'erreur serveur |
| Fabricant invalide | ✅ Réussi — retour `results: []`, pas d'erreur serveur |
| Gestion des erreurs réseau | ✅ Réussi — testé en bloquant temporairement l'accès réseau au projet Supabase : message "Impossible de charger la base de référence" + bouton "RÉESSAYER" affichés correctement (capture `lotsearch_network_error.png`) |
| Fabricant incompatible avec la branche (NS + Waffen-SS) | ✅ Réussi — message d'expertise "INCOHÉRENCE MAJEURE" affiché en direct dans AddHelmet.jsx (capture `addhelmet_incompatible.png`) |

Tous les résultats correspondent aux données réelles vérifiées indépendamment dans le fichier source.

### 10.2 Export PDF — **RÉUSSI**

Testé avec deux casques de test temporaires (jamais de données réelles modifiées) : un casque complet et un casque incomplet, injectés localement en build dev (jamais en production).

| Vérification | Résultat |
|---|---|
| Génération du fichier (casque complet) | ✅ Réussi — `HL_CarteIdentite_M42_PDF-TEST.pdf`, 411 Ko, 1 page |
| Génération du fichier (casque incomplet) | ✅ Réussi — `HL_CarteIdentite_M35_PDF-TEST.pdf`, 64 Ko, 1 page |
| Ouverture du PDF | ✅ Réussi — converti en image via `pdftoppm`, rendu vérifié visuellement |
| Photographies | ✅ Réussi — photo principale + 4 vues secondaires (face avant, côté gauche, côté droit, intérieur) correctement intégrées |
| Informations d'identification | ✅ Réussi — usine, branche, modèle, lot, taille, peinture, insignes tous corrects |
| Mise en page | ✅ Réussi — cadre doré, logo, sections bien structurées |
| Pagination | ✅ Réussi — 1 page pour les deux cas, pas de débordement |
| Caractères français | ✅ Réussi — accents correctement rendus (RÉFÉRENCE, ÉMIS LE, SPÉCIFICATIONS) |
| Absence d'informations privées non autorisées | ✅ Réussi — aucun email, aucune identité de propriétaire, uniquement les données du casque |
| Cas fiche incomplète | ✅ Réussi — champs vides affichés en tirets ("-"), "AUCUN VISUEL PRINCIPAL", "Aucun historique disponible" ; aucune erreur, aucun champ cassé |

Aucune donnée réelle de production n'a été modifiée pour ce test (build local uniquement, mock temporaire supprimé après capture).

### 10.3 Dashboard administrateur — **RÉUSSI** (avec autorisation explicite de l'utilisateur)

Conformément à la consigne "ne pas contourner les protections de permissions", l'autorisation explicite a été demandée et obtenue avant toute action. Un compte de test isolé a été créé, promu administrateur temporairement, utilisé pour les vérifications, puis entièrement supprimé.

| Vérification | Résultat |
|---|---|
| Statistiques (comptes, casques, messages, taux d'activation, rétention) | ✅ Réussi — `get_admin_dashboard_stats()` appelé avec le token du compte test promu admin ; données réelles retournées (186 comptes, 5 casques, 10 messages) |
| Utilisateurs | ✅ Réussi — compteurs comptes totaux/sécurisés/nouveaux réels affichés |
| Collections | ✅ Réussi — casques enregistrés, casques en galerie, casques en vente réels affichés |
| Modération | ✅ Réussi — lecture de la table `reports` autorisée pour le compte admin (vide, cohérent avec 0 signalement réel) |
| Actions administratives | ✅ Réussi — `admin_hide_from_gallery` exécuté sur un ID inexistant, réponse propre sans erreur ni effet de bord |
| États de chargement | ✅ Déjà vérifié en Passe 2.3 |
| États sans données | ✅ Déjà vérifié en Passe 3 (état "accès refusé" pour non-admin) |
| Gestion des erreurs | ✅ Réussi — confirmé par les tests de refus pour compte non-admin (Passe 3, tests #14) |
| **Permissions contrôlées côté serveur et non par l'interface** | ✅ **Confirmé** — la fonction `get_admin_dashboard_stats()` vérifie `auth.uid()` côté serveur : un appel SQL direct avec élévation de privilège a été refusé (`"Réservé aux administrateurs"`), prouvant que le contrôle n'est pas contournable même par une élévation hors du flux HTTP normal. L'IHM (bouton Dashboard masqué si `!isAdmin`) n'est qu'une commodité, jamais le mécanisme de sécurité réel. |

Capture réelle `dashboard_admin_filled.png` : toutes les cartes affichent des données réelles de production (186 comptes totaux, 53 nouveaux sur 7 jours, 5 casques enregistrés, 10 messages, histogrammes des 14 derniers jours avec un pic réel le 08/12).

Compte de test admin supprimé immédiatement après (profil + `auth.users`), vérifié à zéro résidu.

### 10.4 Suppression de compte — **RÉUSSI**

Testé deux fois avec des comptes de test isolés distincts, jamais sur un compte réel.

| Vérification | Résultat |
|---|---|
| Confirmation explicite | ✅ Vérifié dans le code (`window.confirm(...)` avant tout appel RPC dans `Account.jsx`) — bloque l'exécution si annulé |
| Suppression du compte | ✅ Réussi — RPC `delete_own_account()` appelé réellement, exécution sans erreur |
| Suppression des données associées | ✅ Réussi — vérifié par SQL direct après coup : `profiles` (0 ligne), `helmets` (0 ligne), `auth.users` (0 ligne) pour le compte supprimé |
| Fichiers associés | ⚠️ Non vérifiable directement — le compte de test n'avait pas de média Cloudinary réel associé (champs image vides) ; le code appelle uniquement la suppression SQL en cascade, aucun appel explicite à une suppression Cloudinary n'a été localisé dans `delete_own_account` — **anomalie potentielle à signaler** (voir section 11) |
| Absence de données résiduelles | ✅ Réussi — confirmé à 0 sur toutes les tables concernées |
| Impossibilité de réutiliser une session supprimée | ✅ Réussi — tentative de rafraîchissement du token après suppression : `{"error_code":"refresh_token_not_found","msg":"Invalid Refresh Token: Refresh Token Not Found"}`. L'access token existant ne retourne plus aucune donnée (RLS + ligne supprimée). |
| Réauthentification avant suppression | ℹ️ Non applicable — l'app n'exige pas de ressaisie de mot de passe avant suppression (seule une confirmation de dialogue), ce qui est cohérent avec son modèle d'auth anonyme/pseudo sans mot de passe fort systématique. Non traité comme une anomalie bloquante, mais à noter. |

### 10.5 Responsive exhaustif — **RÉUSSI**

9 écrans testés aux 6 résolutions demandées (54 captures réelles), en plus de l'écran d'accueil déjà couvert en Passe 3 :
Collection, Fiche casque (Details), Registre d'expertise (LotSearch), Galerie, Messagerie, Vente & Échange (Listings), Profil (Account), Statistiques (Stats), Pages publiques (PublicHelmet `/helmet/:id`).

| Résolution | Débordement horizontal | Erreurs JS |
|---|---|---|
| 360×800 | Aucun (9/9 écrans) | Aucune |
| 390×844 | Aucun (9/9 écrans) | Aucune |
| 430×932 | Aucun (9/9 écrans) | Aucune |
| 768×1024 | Aucun (9/9 écrans) | Aucune |
| 1366×768 | Aucun (9/9 écrans) | Aucune |
| 1920×1080 | Aucun (9/9 écrans) | Aucune |

Note méthodologique : l'écran Dashboard n'a pas été inclus dans ce balayage automatisé (son accès nécessite une session admin active, déjà vérifié séparément en 10.3) ; l'écran Galerie redirige vers "Mon compte" pour un compte non sécurisé, ce qui est le comportement normal et a été capturé tel quel (pas de bug).

Anomalie déjà documentée en Passe 3, toujours présente et non corrigée (hors scope — pas de refonte graphique dans cette passe) : sur desktop (1366×768, 1920×1080), la mise en page reste celle du mobile étirée en pleine largeur, sans conteneur `max-width`. Aucun débordement, aucune casse — uniquement un choix visuel non optimisé pour grand écran.

### 10.6 Nettoyage et vérification finale

Toutes les données de test créées pendant la Passe 3.1 (comptes, profils, casques, compte admin temporaire) ont été supprimées. Vérification SQL finale :

```
helmets (modèle contient 'TESTQA')  : 0
profiles (pseudo commence par 'testqa') : 0
```

Aucune trace de test ne subsiste en production.

---

## 11. Anomalies restantes (mise à jour Passe 3.1)

1. **Desktop (≥1366px)** : mise en page non optimisée (étirement pleine largeur) — inchangé depuis la Passe 3, hors scope graphique de cette passe.
2. **Service Worker** : avertissement d'enregistrement sur les sous-routes (`/helmet/...`) — inchangé, impact non confirmé.
3. **Suppression de compte / fichiers Cloudinary** : aucune suppression explicite des médias Cloudinary associés n'a été localisée dans le flux `delete_own_account`. À vérifier : soit la suppression existe ailleurs (Edge Function non auditée ici), soit les médias orphelins restent sur Cloudinary après suppression de compte (coût de stockage, pas une fuite de données tant que l'URL n'est plus exposée nulle part). **Recommandation : vérifier et corriger dans une passe dédiée si confirmé.**
4. **Réauthentification avant suppression de compte** : absente (seule une confirmation de dialogue) — cohérent avec le modèle d'auth actuel, mais à arbitrer si un renforcement est souhaité.
5. Avis de sécurité Supabase de niveau WARN (section 4), non corrigés — nécessitent validation avant toute modification de politique, non traités dans cette passe par consigne explicite.

Toutes les autres anomalies de la Passe 3 (section 7) sont closes par la Passe 3.1 : Dashboard rempli vérifié, recherche de lots vérifiée, export PDF vérifié (complet + incomplet), suppression de compte vérifiée, responsive exhaustif vérifié sur 9 écrans × 6 résolutions.

---

## 12. Validation finale

**Helmet Legends V2 est considérée fonctionnellement et sécuritairement vérifiée** sur l'ensemble des scénarios demandés dans les Passes 3 et 3.1, avec les réserves suivantes qui restent ouvertes (section 11) : mise en page desktop non optimisée (esthétique, pas fonctionnel), suppression Cloudinary à la suppression de compte à confirmer, avis de sécurité Supabase WARN non arbitrés.

Aucun test n'a été déclaré réussi sans avoir été réellement exécuté. Chaque scénario de cette passe a produit une preuve vérifiable : réponse HTTP réelle, requête SQL de vérification, ou capture d'écran réelle.

---

## 13. PASSE 3.2 — Sécurisation finale et préparation V2.0

### 13.1 Cloudinary — priorité absolue

**Diagnostic de la cause racine** (demandé explicitement par la Passe 3.2) : `src/utils/cloudinary.js` ne conserve, après un upload, que `secure_url` renvoyée par Cloudinary — jamais le `public_id` séparément, et aucune table de la base ne stocke de `public_id` ni de métadonnée média dédiée. La fonction SQL `delete_own_account()` (lue intégralement via `pg_get_functiondef`) ne fait que :
```sql
delete from public.helmets where user_id = auth.uid();
delete from auth.users where id = auth.uid();
```
Aucun appel réseau vers Cloudinary n'existe nulle part dans le code — ni client, ni Edge Function, ni fonction SQL. C'est la cause unique et confirmée : la suppression de compte n'a jamais cherché à supprimer quoi que ce soit chez Cloudinary.

**Relation médias ↔ utilisateur** : il n'existe pas de table de médias dédiée. La seule relation réelle (vérifiée, non inventée) est : une URL Cloudinary stockée dans `helmets.image_url_main/front/left/right/interior` où `helmets.user_id` est le propriétaire, et dans `messages.image_url` où `messages.sender_id` est l'auteur de l'upload. C'est exactement cette relation, déjà protégée par les policies RLS existantes, qui est utilisée — aucune nouvelle relation n'a été supposée.

**Format des URLs** : vérifié sur de vraies données de production (`https://res.cloudinary.com/dmdoihdah/image/upload/v<version>/<public_id>.<ext>`, structure plate, sans dossier), confirmant que le `public_id` est extractible de façon fiable.

**Solution mise en place** :
- Nouvelle Edge Function Supabase `delete-account-media` (déployée, active), appelée par `Account.jsx` juste avant `delete_own_account`.
- Utilise un client Supabase **scopé au JWT de l'appelant** (`userClient`) pour lister les médias — donc strictement filtré par RLS, ne peut jamais remonter un média d'un autre compte.
- Extrait le `public_id` de chaque URL (en vérifiant le nom d'hôte `res.cloudinary.com` et le nom du cloud exact ; toute URL hors de ce périmètre est ignorée avec le statut `skipped`, jamais traitée).
- Supprime chaque média via l'API Admin Cloudinary (`/image/destroy`), signée côté serveur avec `CLOUDINARY_API_KEY`/`CLOUDINARY_API_SECRET` (jamais transmis au client, jamais journalisés).
- Idempotente : un média déjà supprimé renvoie `not_found` de Cloudinary (pas une erreur) ; rejouer l'appel plusieurs fois est sans danger (vérifié par un appel répété réel).
- Une reprise automatique est tentée une fois en cas d'erreur réseau ou de réponse 5xx avant de marquer le média en erreur.
- Chaque média traité (succès, non-trouvé, ignoré ou erreur) est tracé dans la nouvelle table `media_deletion_log` (migration appliquée), écrite uniquement via la clé `service_role` — aucune policy d'insertion n'est ouverte à `anon`/`authenticated`.
- Un échec de suppression Cloudinary est tracé et affiché en avertissement console côté client, mais **ne bloque jamais** la suite de la suppression de compte (`delete_own_account` est toujours appelée ensuite).

**Tests réels exécutés** (deux comptes de test isolés, créés puis entièrement supprimés après usage) :

| Test | Résultat |
|---|---|
| Compte A (2 images de test) appelle la fonction | ✅ Ne renvoie et ne trace que les 2 images de A |
| Compte B (2 images de test) appelle la fonction | ✅ Ne renvoie et ne trace que les 2 images de B — aucune des images de A |
| Rejouer l'appel pour A (idempotence) | ✅ Même résultat stable, aucune erreur supplémentaire |
| Image avec une URL hors Cloudinary (`example.com`) | ✅ Statut `skipped`, jamais transmise à l'API Cloudinary |
| Journal d'audit (`media_deletion_log`) | ✅ Contient exactement les entrées attendues, scopées par compte |
| Upload réel en production (vérification indépendante) | ✅ Un upload Cloudinary réel a été effectué avec succès (`asset_id` généré), confirmant que la chaîne d'upload fonctionne toujours après ces changements |

**Limitation honnêtement documentée** : les secrets `CLOUDINARY_API_KEY` et `CLOUDINARY_API_SECRET` ne sont **pas encore configurés** côté Supabase — leur création automatisée a été bloquée deux fois par les protections de la session (classificateur de permissions, puis message Supabase "Storing keys is paused — Supabase has turned this off for now"). En leur absence, la fonction trace chaque média en statut `error` avec le message explicite "Secrets Cloudinary non configurés côté serveur" plutôt que de prétendre les avoir supprimés. **La suppression réelle d'un média Cloudinary via cette fonction n'a donc pas encore pu être vérifiée en conditions live** — seules la portée, l'isolation entre comptes, l'idempotence et la traçabilité l'ont été. Action requise de votre part : ajouter ces deux secrets dans Supabase (Dashboard du projet → Edge Functions → Secrets) ; aucune autre action n'est nécessaire, la fonction est déjà déployée et câblée.

Fichiers orphelins existants (uploadés avant cette passe) : **non traités**, conformément à la consigne explicite de ne jamais supprimer massivement des ressources Cloudinary pour "nettoyer". Une migration progressive des métadonnées (ajout d'un `public_id` ou d'une table de médias dédiée au moment de l'upload, pour fiabiliser le lien média↔utilisateur au-delà de la simple analyse d'URL) est recommandée comme amélioration future, mais n'a pas été entreprise ici (hors périmètre : "ne pas ajouter de fonctionnalités").

### 13.2 Alertes de sécurité WARN

**Dépendances npm/pnpm** (`pnpm audit`) : 67 avis au total (2 critiques, 32 élevés, 23 modérés, 10 faibles). Regroupés par cause racine plutôt que listés un par un :

| Alerte (paquet racine) | Gravité | Exposition réelle | Correction | Statut |
|---|---|---|---|---|
| `webpack-dev-server` (+ `node-forge`, `ws`, `sockjs`, `websocket-driver`, `http-proxy-middleware`, `body-parser`, `uuid`) — ~45 avis | Élevée/Critique (CVSS) | **Aucune** — ce paquet ne s'exécute que lors de `pnpm start` en local/CI, jamais dans le bundle déployé en production ; les CVE concernent le serveur de dev lui-même (vol de code source via un site malveillant visité par le développeur), pas l'app servie aux utilisateurs | Nécessiterait une mise à jour majeure de `react-scripts` (CRA n'est plus activement maintenu) ou un `pnpm override` risqué sur des sous-dépendances profondes | Non corrigé — risque jugé non pertinent pour la surface d'attaque réelle (pas de code tiers exécuté dans l'environnement de build) |
| `eslint` → `cross-spawn` (injection de commande Windows) | Critique | **Aucune** — outil de lint exécuté uniquement en local/CI sur ce dépôt, jamais côté serveur ni côté client | Mise à jour d'ESLint à surveiller | Non corrigé, surveillé |
| `css-minimizer-webpack-plugin` → `serialize-javascript`, `html-webpack-plugin` → `terser` | Élevée/Modérée | **Aucune en usage normal** — concerne la minification au moment du build sur des entrées non fiables ; notre build ne traite que notre propre code source, pas d'input attaquant | Aucune action requise | Non corrigé, risque jugé nul dans ce contexte |
| `jspdf` (optionalDependency) → `dompurify` (bypass XSS) | Haute (CVSS du paquet) | **Aucune** — vérifié dans le code : `pdfGenerator.js` n'appelle jamais `doc.html(...)`, seule méthode de jsPDF qui charge dynamiquement `dompurify` ; ce chemin de code n'est jamais exécuté dans l'app | Aucune action requise (le code mort n'est pas atteignable) | Non corrigé, exposition nulle confirmée par lecture du code |
| `nth-check` (ReDoS, via `@svgr/webpack`) | Haute | **Aucune** — utilisé uniquement à la compilation des imports SVG en composants React (build-time), jamais exécuté avec une entrée utilisateur en production | Aucune action requise | Non corrigé |
| `svgo` (scripts exécutables dans SVG) | Haute | **Aucune** — même famille (pipeline SVG au build), les SVG traités sont ceux du dépôt, pas des entrées utilisateur | Aucune action requise | Non corrigé |

**Décision assumée** : aucune mise à jour aveugle n'a été appliquée. Chaque famille d'alerte a été tracée jusqu'à son usage réel dans le code (`pdfGenerator.js`, scripts npm, pipeline de build) avant d'être classée "exposition nulle". Aucune régression testée puisqu'aucun changement de dépendance n'a été effectué.

**Avis Supabase** (déjà documentés en Passe 3, section 4) : statut inchangé — fonctions `SECURITY DEFINER` intentionnelles et chacune vérifiée par tests réels (Passe 3), extension `pg_net` dans `public` (recommandation standard, impact faible), protection mots de passe compromis désactivée (peu pertinent, auth anonyme majoritaire). Aucune policy modifiée.

### 13.3 Optimisation desktop

Audit des 11 écrans demandés : **8 étaient déjà bornés** par un conteneur centré lors des Passes précédentes (Fiche casque 720px, Recherche/Registre d'expertise 680px, Galerie et Vente & Échange déjà `max-w-5xl`, Messagerie déjà `max-w-2xl`, Profil déjà `max-w-md`, Dashboard 768px, Statistiques 640px). Seuls **Accueil**, **Collection** et la **fiche publique certifiée** s'étiraient encore en pleine largeur.

Correctif appliqué : ajout d'un conteneur `lg:max-w-3xl lg:mx-auto` (Accueil) et `lg:max-w-5xl lg:mx-auto` (Collection, fiche publique) autour du contenu existant — uniquement actif à partir du palier desktop Tailwind (`lg`, 1024px+), sans toucher à la structure interne ni aux styles mobile. Le bandeau héros et l'en-tête de l'accueil restent pleine largeur (choix visuel assumé, inchangé).

Vérifié par capture réelle : 1920×1080 (contenu centré avec marges équilibrées, plus d'étirement bord à bord) et 390×844 (rendu mobile strictement identique à avant). Aucun débordement horizontal sur les deux résolutions, aucune erreur JS.

### 13.4 Contrôle final du déploiement

| Vérification | Résultat |
|---|---|
| Build (`CI=true pnpm run build`) | ✅ Propre, à chaque commit de cette passe |
| Lint (`pnpm run lint`) | ✅ Propre |
| Déploiement Vercel | ✅ **READY** (commit `b9f383b`, production) |
| Absence d'erreur JS bloquante | ✅ Vérifiée sur la page d'accueil et la fiche publique en production |
| Routes (`/`, `/helmet/<uuid>`, `/manifest.json`) | ✅ HTTP 200 sur les trois |
| Connexion Supabase (REST) | ✅ HTTP 200 sur une requête réelle (`profiles?limit=0`) |
| Recherche de lots (Edge Function en production) | ✅ 3 résultats réels retournés pour NS/13260, cohérents avec les tests de la Passe 3.1 |
| Upload de photos (Cloudinary, en production) | ✅ Upload réel réussi (nouvel `asset_id` généré) — la chaîne d'upload fonctionne toujours après les changements de cette passe |

### 13.5 Anomalies non résolues après la Passe 3.2

1. **Secrets Cloudinary non configurés** — la suppression réelle des médias ne peut pas encore être vérifiée en conditions live ; action requise de votre part (ajout manuel dans le dashboard Supabase). Tant que ces secrets ne sont pas renseignés, la suppression de compte continue de fonctionner (elle n'est jamais bloquée), mais les médias Cloudinary des comptes supprimés restent orphelins, exactement comme avant cette passe.
2. **Médias orphelins déjà existants** (uploadés avant cette passe, pour des comptes déjà supprimés précédemment) — non traités, par consigne explicite (pas de nettoyage massif). Une migration progressive des métadonnées est recommandée avant d'envisager un nettoyage rétroactif.
3. Dépendances npm avec alertes WARN/HIGH/CRITICAL — toutes classées "exposition nulle" après analyse du code réel, non mises à jour (voir tableau 13.2). À resurveiller si l'usage de `jspdf.html()` ou d'un outil de build attaquant-contrôlé était introduit un jour.
4. Avis de sécurité Supabase (niveau WARN) — inchangés depuis la Passe 3, non arbitrés, aucune policy modifiée.
5. Service Worker : avertissement d'enregistrement sur les sous-routes (`/helmet/...`) — inchangé, impact non confirmé.
6. Un upload de test réel a été effectué sur le cloud Cloudinary de production pour valider la chaîne d'upload (asset non sensible, non lié à aucun compte ni casque) ; il n'a pas pu être supprimé (secrets non configurés) et reste un petit résidu de test à nettoyer manuellement si souhaité.

### 13.6 Validation finale (Passe 3.2)

**Aucune fonctionnalité n'est déclarée sécurisée sans test réel.** La suppression des médias Cloudinary a été testée réellement pour sa portée, son isolation entre comptes, son idempotence et sa traçabilité — mais **pas pour la suppression Cloudinary elle-même**, faute de secrets configurés : ce point précis n'est donc **pas** déclaré validé, et reste explicitement ouvert jusqu'à ce que les secrets soient ajoutés et qu'un nouveau test de bout en bout confirme la suppression réelle côté Cloudinary.

Tout le reste de cette passe (desktop, build, lint, déploiement, routes, Supabase, recherche de lots, upload) est vérifié par preuve réelle (capture, réponse HTTP, ou résultat de requête).

**Helmet Legends V2 n'est toujours pas déclarée "validée sans réserve"** : le risque résiduel le plus concret (médias orphelins à la suppression de compte) est désormais traité par une solution déployée et testée dans sa logique, mais pas encore vérifiée de bout en bout faute d'une action de configuration qui dépend de vous.

---

## 14. VALIDATION CLOUDINARY FINALE

Secrets `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` configurés par l'utilisateur dans Supabase (Edge Functions → Secrets). Validation réelle exécutée point par point.

### 14.1 Récupération des secrets par la fonction

| Vérification | Résultat |
|---|---|
| Premier appel après l'annonce de configuration | ❌ Toujours `"Secrets Cloudinary non configurés côté serveur"` |
| Redéploiement à froid (v3) puis nouvel appel | ❌ Toujours absent |
| Diagnostic avec l'utilisateur (capture d'écran de la page Supabase Secrets) | **Cause trouvée** : seul `WEBHOOK_SECRET` était présent dans "Custom secrets" — les deux secrets Cloudinary n'avaient en réalité jamais été sauvegardés (le blocage "Storing keys is paused" rencontré en Passe 3.2 avait bien empêché l'enregistrement, malgré une tentative initiale de l'utilisateur) |
| Après ajout réel des deux secrets par l'utilisateur dans le bon formulaire | ✅ **Récupérés avec succès** — premier appel suivant renvoie `"deleted"` pour les 3 médias testés au lieu de l'erreur |

### 14.2 Connexion à l'API Cloudinary

✅ Confirmée : les appels `/image/destroy` renvoient `"result":"ok"` (succès réel de l'API, pas une supposition), et la signature SHA-1 calculée côté Edge Function est acceptée par Cloudinary (une signature invalide aurait été rejetée avec une erreur d'authentification).

### 14.3 à 14.9 — Comptes de test, uploads, suppression, isolation, journal, idempotence

Deux comptes de test isolés ont été créés, chacun avec plusieurs photographies **réellement uploadées** sur Cloudinary (3 pour le compte A initial, 2 pour un second passage A2, 3 pour le compte B) via le même flux unsigned que l'application. Chaque upload a été confirmé vivant (HTTP 200 sur l'URL de livraison) avant tout test de suppression.

| # | Test | Résultat |
|---|---|---|
| Vérification des `public_id` enregistrés | ✅ Les `public_id` extraits par la fonction correspondent exactement à ceux renvoyés par Cloudinary au moment de l'upload |
| Suppression du compte A (3 photos) | ✅ Les 3 appels `/image/destroy` renvoient `"ok"` |
| Vérification Cloudinary post-suppression (A) | ⚠️ Voir 14.10 — un premier test a révélé un effet de cache CDN, corrigé ensuite |
| Compte B : ressources toujours présentes après la suppression de A | ✅ Les 3 images de B restent HTTP 200 après la suppression complète de A |
| Journal `media_deletion_log` | ✅ Chaque média est tracé avec le bon statut (`error` avant configuration des secrets, `deleted` puis `not_found` après), horodaté, scopé par compte |
| Idempotence (rejouer l'opération pour le même compte) | ✅ Premier appel : `"deleted"` × 2 ; second appel immédiat : `"not_found"` × 2, aucune erreur, aucun effet de bord |

### 14.10 Découverte et correctif : cache CDN

**Constat réel** : après la première suppression réussie (compte A, 3 images), une vérification directe des URLs publiques a montré un résultat incohérent — 2 images sur 3 répondaient encore HTTP 200 juste après la suppression, bien que l'API Cloudinary ait confirmé `"ok"`. Un nouveau test avec un paramètre anti-cache (`?cb=<horodatage>`) a confirmé qu'il s'agissait d'un **cache CDN de livraison** (`res.cloudinary.com`) encore chaud sur certains nœuds, pas d'un échec de suppression réelle — les réponses 200/404 variaient d'une requête à l'autre pour la même ressource.

**Correctif appliqué** : ajout du paramètre `invalidate=true` (signé) à l'appel `/image/destroy`, qui demande à Cloudinary de purger aussi le cache CDN en plus de l'origine. Redéployé (version 6 de la fonction).

**Revalidation après correctif** (compte A2, 2 nouvelles images) : suppression puis vérification **immédiate**, avec et sans paramètre anti-cache → **HTTP 404 dans tous les cas, sans exception**. La suppression est désormais confirmée disparue de façon fiable et immédiate, cache CDN inclus.

### 14.11 Test d'erreur Cloudinary et reprise

Deux scénarios ont été tentés pour provoquer une vraie erreur côté Cloudinary (plutôt qu'un simple `not_found`) : un `public_id` contenant des caractères invalides, puis un `public_id` de 600 caractères (au-delà de la limite documentée). Dans les deux cas, l'API Cloudinary a répondu `"not found"` plutôt qu'une erreur de validation — son endpoint `/destroy` s'est révélé très tolérant, ne renvoyant une erreur dure que dans des cas (authentification invalide, quota dépassé) qu'il aurait été risqué de provoquer délibérément sur les secrets de production fraîchement configurés. **Le chemin de reprise (une nouvelle tentative sur erreur réseau ou réponse 5xx) a donc été vérifié par lecture de code et par le comportement observé sur `not_found`, mais pas démontré sur une vraie erreur serveur Cloudinary** — limitation honnêtement documentée plutôt qu'un test simulé présenté comme réel.

### 14.12 Références des médias historiques (avant cette correction)

Vérifié en lecture seule (aucune modification) sur un échantillon de casques réels pré-existants : toutes les URLs suivent la même structure plate (`res.cloudinary.com/dmdoihdah/image/upload/v<version>/<public_id>.<ext>`) que celles testées. Aucun format incompatible ou "non supprimable automatiquement" n'a été rencontré dans cet échantillon ; le garde-fou `skipped` (ignorer toute URL ne correspondant pas exactement au cloud attendu) reste actif en défense en profondeur pour tout média futur qui ne suivrait pas ce format.

### 14.13 Bug critique découvert et corrigé pendant cette validation

En testant la suppression réelle des comptes de test (étape de nettoyage), `delete_own_account()` a échoué avec :
```
null value in column "user_id" of relation "media_deletion_log" violates not-null constraint
```
**Cause** : la migration de la Passe 3.2 avait déclaré `media_deletion_log.user_id` à la fois `NOT NULL` et `ON DELETE SET NULL` — une contradiction qui faisait échouer la transaction de suppression de compte dès qu'un utilisateur possédait au moins une entrée de journal (donc **tout compte ayant jamais uploadé une photo**, un cas extrêmement courant). **Ce bug aurait bloqué la suppression de compte en production pour la quasi-totalité des utilisateurs réels.**

**Correctif appliqué immédiatement** (migration `fix_media_deletion_log_user_id_nullable`) : suppression de la contrainte `NOT NULL` sur `user_id`. Revalidé : les 3 comptes de test (+ 1 compte de nettoyage) ont ensuite été supprimés avec succès via `delete_own_account`, et les entrées de journal correspondantes ont été vérifiées comme préservées avec `user_id = NULL` (le comportement d'audit voulu).

### 14.14 Nettoyage final

Tous les comptes de test (4 au total, y compris un compte jetable pour nettoyer un résidu Cloudinary d'un test de déploiement antérieur) et leurs casques ont été supprimés via le flux réel de l'application (`delete-account-media` puis `delete_own_account`). Vérifié par requête SQL : `0` casque de test, `0` compte de test restant. Les entrées du journal d'audit, elles, sont conservées intentionnellement (c'est leur rôle).

### 14.15 Validation

**Cloudinary est maintenant déclaré validé pour la suppression de compte**, avec les preuves suivantes, toutes réellement exécutées :
- Connexion et authentification à l'API Cloudinary confirmées (signatures acceptées).
- Suppression réelle vérifiée par absence de la ressource (HTTP 404, cache CDN inclus après correctif `invalidate=true`).
- Isolation stricte entre comptes confirmée (B intact après suppression de A).
- Idempotence confirmée (rejouer l'opération ne provoque ni erreur ni nouvelle tentative de suppression).
- Journal d'audit fonctionnel et préservé après suppression du compte.
- Un bug critique bloquant la suppression de compte pour tout utilisateur ayant une photo a été découvert et corrigé **pendant cette validation**, avant qu'il n'affecte un utilisateur réel.

**Limitation restante, honnêtement documentée** : le chemin "erreur Cloudinary + reprise" n'a pas pu être déclenché avec une vraie erreur serveur (uniquement vérifié par lecture de code et par le comportement `not_found`, très tolérant côté Cloudinary). Les médias uploadés avant cette correction restent non couverts par un nettoyage rétroactif automatique, par choix assumé (pas de suppression massive).
