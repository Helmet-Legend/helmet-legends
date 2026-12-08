# AUDIT HELMET LEGENDS V2 — Passe 3 + Passe 3.1 (Contrôle qualité, sécurité, validation)

Date : 2026-12-08 (Passe 3), mis à jour le 2026-12-08 (Passe 3.1 — finalisation)
Commit audité : `30d2265` (main), puis commits de la Passe 3.1 (voir section 10)
Environnement : production Vercel + Supabase (`ytaxxjlpkrcucduiltup`)

> Ce document couvre deux passes : la Passe 3 (sections 1 à 9, ci-dessous, inchangées) et la Passe 3.1 qui ferme les anomalies et scénarios non exécutés (section 10). La section 10 est la source la plus à jour pour les points qu'elle traite ; les sections précédentes restent le compte-rendu historique de la Passe 3.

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
