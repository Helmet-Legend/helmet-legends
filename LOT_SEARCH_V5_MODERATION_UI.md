# LOT SEARCH V5 — Interface de modération

Statut : **Phase 3. Développé, déployé en production, testé réellement.**
Date : 2026-12-08

## 1. Composant

`src/screens/LotModeration.jsx` — accès réservé aux administrateurs (`admin_users`), contrôlé à la fois côté client (vérification `am_i_admin()` avant tout rendu) et côté serveur (RLS stricte sur chaque table — le contrôle client n'est qu'un confort d'affichage, jamais la garantie de sécurité réelle).

## 2. Fonctionnalités (conformes au cahier des charges §3)

- Tableau de bord des soumissions (liste, filtrable).
- Filtres par statut.
- Recherche par marquage (`ilike` sur `raw_marking`).
- Consultation des photographies (affichage direct des URLs Cloudinary).
- Comparaison avec les références existantes : appel en lecture seule à l'Edge Function `search-lot-registry` (moteur V4.1, **jamais modifié**) lorsqu'un fabricant supposé est renseigné.
- Consultation des sources proposées (`documentary_references`, texte libre saisi par le contributeur).
- Historique des décisions (toutes les lignes `lot_submission_reviews` de la soumission).
- Acceptation, refus motivé, demande de complément, mise en attente, archivage — chaque décision crée une ligne `lot_submission_reviews` (commentaire public + notes internes séparés) et met à jour `lot_submissions.status`.

## 3. Journalisation

Chaque insertion dans `lot_submission_reviews` déclenche automatiquement (trigger SQL, pas une convention applicative) une ligne `lot_change_log` (`action_type = 'submission_review_recorded'`) — vérifié réellement en production (voir `LOT_SEARCH_V5_PHASE3_TEST_REPORT.md`).

## 4. Intégration dans le référentiel (cahier des charges §4)

**Non implémentée dans cette phase, par construction.** Le cahier des charges exige qu'une acceptation ne soit « pas ajoutée automatiquement sans contrôle » et que l'intégration soit « transactionnelle et réversible ». L'écran de modération permet d'accepter une soumission (`status = 'acceptee'`), ce qui est la décision humaine elle-même — mais la création effective de l'entrée documentaire (`historical_facts`) ou du lien vers une référence existante (`lot_submissions.duplicate_of_reference_id`, `integrated_fact_id`) reste une action manuelle distincte, non automatisée par ce bouton, conformément au parcours décrit dans `LOT_SEARCH_V5_USER_FLOWS.md` §3. Une interface dédiée à cette étape d'intégration (recherche de doublon assistée, création guidée de `historical_facts`) est un développement de suite, hors du périmètre strict « contributions et modération » de cette Phase 3 — à confirmer en Phase 4/5.

## 5. Captures d'écran réelles

- `docs/lot-search-v5-screenshots/v5_moderation_access_denied.png` — refus d'accès réel pour un utilisateur non-administrateur (test de sécurité, voir `LOT_SEARCH_V5_SECURITY_REPORT.md`).

Une capture de l'interface de modération elle-même (vue administrateur) n'a pas été produite dans cette phase : elle nécessiterait de maintenir un compte administrateur persistant dans l'environnement de capture, ce que la rigueur de nettoyage systématique de ce projet (aucune donnée de test laissée en production) rend délibérément temporaire. Le fonctionnement réel de l'interface a néanmoins été validé de bout en bout via SQL direct sur la vraie base (voir rapport de tests), pas seulement en lecture de code.
