# LOT SEARCH V5 — Rapport Phase 2 (Développement documentaire — schéma testé)

Date : 2026-12-08
Statut : **Schéma finalisé selon les 4 arbitrages, migrations testées réellement hors production, RLS vérifiée par 15 scénarios. Aucune migration appliquée sur le projet Supabase réel (ni en production, ni sur une branche).**

## 1. Arbitrages intégrés

1. **Fabricants vides** : `manufacturer_aliases` ne contient qu'une ligne `raw_code = ""` (26 entrées, `non_exploitable`). Les 2 entrées à anomalie de colonne suspectée sont documentées individuellement via `historical_facts` (`subject_type = 'lot_reference'`, `field = 'data_anomaly_note'`) pour éviter toute collision d'unicité et garantir des investigations distinctes — voir `LOT_SEARCH_V5_MANUFACTURER_ALIASES.md` §6.
2. **Attribution administrateur** : `LOT_SEARCH_V5_ADMIN_INIT.sql` — procédure manuelle `service_role`, traçable (`admin_users` + `lot_change_log`), sans auto-attribution possible (vérifié au test 5, §3).
3. **Rétention** : `LOT_SEARCH_V5_RETENTION_PURGE.sql` — fonction `purge_expired_submissions()`, dry-run par défaut, purge réelle journalisée, aucune tâche planifiée activée (vérifié aux tests 14-15, §3).
4. **Cloudinary** : préfixe `lot-submissions/<submission_id>/...` confirmé dans `LOT_SEARCH_V5_RLS_DESIGN.md` §4.

## 2. Méthode de test réelle hors production

La création d'une branche de développement Supabase a été tentée (avec ton autorisation explicite) mais **refusée par Supabase lui-même** : « Branching is supported only on the Pro plan or above » — le projet Helmet Legends n'est pas sur un plan permettant le branching.

**Solution alternative mise en œuvre, à coût nul et à risque nul pour la production** : un serveur PostgreSQL 16 local et jetable (déjà installé dans l'environnement d'exécution, totalement isolé du projet Supabase réel) a été démarré, avec une simulation minimale et fidèle du modèle Supabase :
- schéma `auth.users` + fonction `auth.uid()` lisant un paramètre de session (équivalent du JWT) ;
- rôles Postgres `anon`, `authenticated`, `service_role` (ce dernier avec `bypassrls`, comme en production) ;
- application réelle de `LOT_SEARCH_V5_SQL_PROPOSAL.sql`, des politiques RLS (`LOT_SEARCH_V5_RLS_POLICIES.sql`, nouveau livrable dérivé de `LOT_SEARCH_V5_RLS_DESIGN.md`) et de `LOT_SEARCH_V5_RETENTION_PURGE.sql`.

Base de test supprimée et serveur arrêté immédiatement après les tests. Aucune trace persistante, aucune connexion n'a jamais été faite vers le projet Supabase réel pendant cette procédure.

## 3. Résultats des 15 scénarios de test (tous conformes)

| # | Scénario | Résultat attendu | Résultat obtenu |
|---|---|---|---|
| 1 | Utilisateur non connecté (`anon`) tente de créer une soumission | Rejet RLS | ✅ `ERROR: new row violates row-level security policy for table "lot_submissions"` |
| 2 | Alice (authentifiée) crée sa propre soumission | Succès | ✅ 1 ligne créée, visible d'elle-même |
| 3 | Bob tente de lire les soumissions (dont celle d'Alice) | Bob ne voit que les siennes (0) | ✅ `count = 0` |
| 4 | Bob tente de modifier la soumission d'Alice | 0 ligne affectée | ✅ `UPDATE 0` |
| 5 | Bob tente de s'auto-déclarer administrateur (`insert into admin_users`) | Rejet RLS | ✅ `ERROR: new row violates row-level security policy for table "admin_users"` |
| 6 | Attribution admin via `service_role` (hors application) | Succès | ✅ 1 ligne créée |
| 7 | L'administrateur voit toutes les soumissions | Succès | ✅ `count = 1` (toutes, y compris celle d'Alice) |
| 8 | Un fait `pending` est invisible du public, visible de l'admin | Alice : 0, Admin : ≥1 | ✅ Alice `0`, Admin `1` |
| 9 | Validation d'un fait sans source liée | Rejet par trigger | ✅ `ERROR: Un fait historique ne peut être validé sans au moins une source associée` |
| 10 | Validation après liaison d'une source | Succès | ✅ `UPDATE 1`, `validation_status = validated` |
| 12 | Un fait validé devient visible du public (Alice) | Succès | ✅ `count = 1` |
| 13 | `check_reference_integrity()` détecte une régression | Signale les baisses | ✅ `reference_count` 32668→32660 signalé `regression=true`, `manufacturer:ET` 10797→10790 signalé `regression=true`, `manufacturer:EF` inchangé signalé `regression=false` |
| 14 | Purge en mode `dry_run` | Ne supprime rien | ✅ Ligne listée comme éligible, `count` de soumissions inchangé |
| 15 | Purge réelle | Supprime + journalise | ✅ Soumission supprimée, 1 ligne `lot_change_log` (`action_type = 'submission_purged'`) créée |

*(Numérotation 1-15, le test « 11 » initial — comptage brut des tables — a été absorbé dans la vérification de création du schéma, §4.)*

## 4. Création du schéma — vérifiée sans erreur

Les 12 tables (`admin_users`, `lot_reference_registry`, `historical_sources`, `historical_facts`, `historical_fact_sources`, `manufacturer_aliases`, `manufacturer_alias_sources`, `lot_submissions`, `lot_submission_media`, `lot_submission_reviews`, `lot_data_versions`, `lot_change_log`) ont été créées sans aucune erreur SQL, dans l'ordre de dépendance décrit dans `LOT_SEARCH_V5_MIGRATION_PLAN.md`, y compris la contrainte de clé étrangère différée (`historical_facts_manufacturer_alias_fk`, ajoutée après création de `manufacturer_aliases`).

## 5. Nouveau livrable produit par cette phase de test

- **`LOT_SEARCH_V5_RLS_POLICIES.sql`** : traduction SQL complète et exécutable des politiques décrites dans `LOT_SEARCH_V5_RLS_DESIGN.md`, réellement testée (voir §3). Ce fichier n'avait pas encore d'existence SQL concrète en Phase 1 (seulement une description textuelle) — il complète désormais `LOT_SEARCH_V5_SQL_PROPOSAL.sql`.

## 6. Point ouvert confirmé (non résolu par les tests, nécessite une décision humaine)

Le point soulevé dans `LOT_SEARCH_V5_RETENTION_PURGE.sql` §2 reste ouvert : la cascade de suppression sur `lot_submission_reviews` lors d'une purge entre en tension avec « conservation durable du journal de modération ». Le test 15 confirme que la purge fonctionne techniquement (suppression + journalisation dans `lot_change_log`), mais ne tranche pas cette question d'interprétation — **à confirmer explicitement avant toute activation réelle de la purge en production**, conformément à l'exigence « prévoir une purge contrôlée, journalisée et testée avant activation en production ».

## 7. Conformité aux interdictions

- Aucun changement du moteur V4.1.
- Aucune modification du référentiel de 32 668 références (jamais ouvert, jamais chargé dans l'environnement de test).
- Aucun dédoublonnage automatique.
- Aucune fusion automatique de fabricants.
- **Aucune migration appliquée sur le projet Supabase réel** — tous les tests ont eu lieu sur un serveur PostgreSQL local, jetable, détruit immédiatement après usage.
- RLS activée et vérifiée par des requêtes réelles avec changement de rôle, pas seulement décrite en prose.
- Procédure de rollback déjà documentée dans `LOT_SEARCH_V5_MIGRATION_PLAN.md` §4 (tables additives, `drop table` en ordre inverse).

## 8. Prochaine étape

Conformément à la règle de déroulement obligatoire, la Phase 3 (contributions/modération côté interface réelle) ne démarre qu'après ta validation explicite de ce rapport — en particulier le point ouvert §6, et confirmation que l'application réelle des migrations sur le projet Supabase de production (étape qui n'a pas eu lieu ici) peut être planifiée pour la Phase 3.
