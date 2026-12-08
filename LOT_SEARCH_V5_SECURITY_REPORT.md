# LOT SEARCH V5 — Rapport de sécurité (Phase 3)

Date : 2026-12-08
Portée : vérification réelle, en production, des garanties de sécurité du schéma V5 déployé (schéma, RLS, fonctions) et de l'interface de contribution/modération.

## 1. RLS active

Confirmé via `mcp__Supabase__list_tables` : les 12 tables V5 (`admin_users`, `lot_reference_registry`, `historical_sources`, `historical_facts`, `historical_fact_sources`, `manufacturer_aliases`, `manufacturer_alias_sources`, `lot_submissions`, `lot_submission_media`, `lot_submission_reviews`, `lot_data_versions`, `lot_change_log`) ont toutes `rls_enabled: true`.

## 2. Un utilisateur ne consulte que ses propres contributions

Vérifié réellement (local, 15 scénarios Phase 2) et en conditions réelles de production (Phase 3) :
- Création d'une soumission réelle par un compte anonyme jetable (`02f1c814-…`) : visible uniquement par lui-même via `lot_submissions` (RLS `submitted_by = auth.uid()`).
- Historique des décisions exposé au contributeur **uniquement** via la fonction `get_my_submission_reviews()`, qui vérifie explicitement la propriété de la soumission avant de retourner quoi que ce soit, et ne retourne jamais `internal_notes` ni `reviewer_id` — y compris si la table brute venait un jour à recevoir une politique `select` plus large (la fonction ne dépend pas des privilèges de table, elle contrôle elle-même l'autorisation).

## 3. Seuls les administrateurs autorisés accèdent à la modération

- Testé réellement : un compte sans ligne `admin_users` reçoit, en accédant à l'écran `LotModeration`, l'écran « Accès réservé aux administrateurs autorisés » (capture `docs/lot-search-v5-screenshots/v5_moderation_access_denied.png`).
- Ce contrôle client est un confort d'affichage. La garantie réelle est la RLS : `lot_submission_reviews` n'a aucune politique `select`/`insert` pour un rôle non-administrateur ; toute tentative d'accès direct à l'API REST échouerait indépendamment de l'interface.

## 4. Aucun utilisateur ne peut s'attribuer le rôle administrateur

- `admin_users` n'a **aucune** politique RLS `insert`/`update`/`delete` pour `anon`/`authenticated` — confirmé dans `LOT_SEARCH_V5_SQL_PROPOSAL.sql` et dans les politiques réellement appliquées en production (`LOT_SEARCH_V5_RLS_POLICIES.sql`).
- Testé réellement en Phase 2 (local) : tentative d'insertion de Bob dans `admin_users` pour lui-même → `ERROR: new row violates row-level security policy`.
- L'attribution reste une opération manuelle `service_role`, documentée et procédurée dans `LOT_SEARCH_V5_ADMIN_INIT.sql`.

## 5. Aucune clé `service_role` côté client

- Aucune clé `service_role` n'apparaît dans le code React (`src/`) ni dans les appels client. Toutes les opérations d'attribution admin et de purge passent par des requêtes SQL exécutées hors application (dashboard/MCP), jamais par un appel depuis le navigateur.
- Les fonctions SQL sensibles (`is_admin`, `am_i_admin`, `get_my_submission_reviews`) sont `security definer` mais ne font que lire/calculer un résultat borné — elles n'exposent aucun secret et leurs permissions d'exécution sont explicitement accordées (`grant execute … to authenticated`), jamais à un rôle non authentifié de façon à élever ses privilèges au-delà de ce que la fonction retourne.

## 6. Vérification des types et tailles de fichiers

- Contrainte SQL stricte : `lot_submission_media.mime_type check (… in ('image/jpeg','image/png','image/webp'))`, `file_size_bytes check (> 0 and <= 15728640)`.
- Contrôle client redondant (défense en profondeur) dans `uploadSubmissionMedia()` (`src/utils/cloudinary.js`) : rejet avant upload si type ou taille hors limites.
- Testé réellement : upload d'un fichier PNG de test via le vrai formulaire, accepté et correctement enregistré avec son `mime_type`/`file_size_bytes` réels.

## 7. Protection des journaux de modération

- `lot_submission_reviews` : aucune politique `update`/`delete`, pour personne, y compris les administrateurs via l'application — vérifié réellement (Phase 2, local) : tentative de modification/suppression par l'administrateur lui-même → `UPDATE 0` / `DELETE 0`.
- `lot_change_log` : même garantie structurelle (aucune politique `update`/`delete`).
- Découplage de `lot_submission_reviews` vis-à-vis de la suppression (purge) de `lot_submissions` : la review survit à la purge de sa soumission d'origine (vérifié réellement en local, Phase 3 — voir `LOT_SEARCH_V5_PHASE2_REPORT.md`/`LOT_SEARCH_V5_PHASE3_TEST_REPORT.md`).

## 8. Audit de sécurité Supabase (advisors)

Deux findings introduits par la migration V5 ont été détectés par `mcp__Supabase__get_advisors` puis corrigés immédiatement, dans la même session :
- **ERROR** `security_definer_view` sur `lot_submission_reviews_public` → corrigé (`security_invoker = true`). Note : cette vue reste néanmoins inutilisée par l'application (remplacée par `get_my_submission_reviews()` pour les raisons exposées en §2) ; elle est conservée pour compatibilité documentaire du schéma mais pourrait être supprimée en Phase 4 si jugée superflue.
- **WARN** `function_search_path_mutable` sur 3 fonctions → corrigé (`set search_path = public` ajouté explicitement).

Confirmé par un second passage de l'advisor : aucune des deux alertes ne réapparaît. Les autres avertissements WARN restants (exposition GraphQL par défaut de certaines tables, extension `pg_net` dans le schéma public, etc.) sont **préexistants**, communs à l'ensemble du schéma de l'application (23 tables concernées, V5 incluse comme le reste), et hors du périmètre de cette migration — non traités ici pour ne pas élargir le périmètre de la Phase 3 au-delà de ce qui a été demandé.

## 9. Tentative d'accès aux données d'un autre utilisateur

Testé réellement (Phase 2, local, rejoué en conditions équivalentes de schéma en Phase 3) : Bob ne voit aucune des soumissions d'Alice (`count = 0`), ne peut pas les modifier (`UPDATE 0`).

## 10. Tentative de modification directe de la base officielle

Il n'existe, dans le schéma V5, **aucune route** permettant de modifier `DATABASE_ULTIME_NORMALISEE.json` ou son registre dérivé `lot_reference_registry` depuis l'application : `lot_reference_registry` n'a aucune politique `insert`/`update`/`delete` pour `anon`/`authenticated`, seul `service_role` (jamais côté client) peut y écrire via le script de migration.
