# LOT SEARCH V5 — Rapport de test de restauration / retour arrière (Phase 4)

Date : 2026-12-08
Méthode : test réel d'exécution de la procédure de rollback documentée dans `LOT_SEARCH_V5_MIGRATION_PLAN.md` §4, **sur un environnement PostgreSQL 16 local et jetable** (schéma V5 complet reconstruit à l'identique), **jamais exécuté sur le projet Supabase réel** — conformément à la consigne de cette phase.

## 1. Préparation

Schéma V5 complet appliqué (12 tables, fonctions, triggers, politiques RLS), puis peuplé de données représentatives non vides : une ligne `lot_data_versions`, une ligne `lot_reference_registry`, une ligne `historical_sources`, une ligne `manufacturer_aliases`. Une table préexistante simulée (`auth.users`, 3 lignes) représente le reste de l'application, pour vérifier qu'il n'est jamais affecté.

## 2. Défaut réel trouvé et corrigé dans la procédure documentée

**La séquence de rollback telle que documentée initialement dans `LOT_SEARCH_V5_MIGRATION_PLAN.md` §4 échouait réellement :**

```
ERROR: cannot drop function is_admin(uuid) because other objects depend on it
DETAIL: policy au_select_admin on table admin_users depends on function is_admin(uuid)
```

**Cause** : la fonction `is_admin()` est utilisée par la politique RLS `au_select_admin` de la table `admin_users`. La documentation initiale proposait de supprimer les fonctions avant les tables ; or `admin_users` doit être supprimée **avant** `is_admin()`, pas après (la suppression de la table emporte automatiquement sa politique, qui est la seule dépendance bloquante).

**Correctif appliqué** : inversion de l'ordre (`drop table admin_users` puis `drop function is_admin(uuid)`), re-testé avec succès — voir §3. `LOT_SEARCH_V5_MIGRATION_PLAN.md` doit être mis à jour en conséquence (changement proposé, non encore appliqué au document — voir §5).

## 3. Résultat après correction

| Vérification | Résultat |
|---|---|
| Exécution complète de la séquence de rollback corrigée | ✅ Aucune erreur, aucun `CASCADE` nécessaire |
| Tables V5 restantes après rollback | ✅ **0** (sur 12) |
| Fonctions V5 restantes après rollback | ✅ **0** (sur 8 : `is_admin`, `am_i_admin`, `get_my_submission_reviews`, `check_reference_integrity`, `purge_expired_submissions`, `check_reviewer_is_admin`, `check_historical_fact_has_source`, `record_review_in_change_log`) |
| Table préexistante simulée (`auth.users`) | ✅ Intacte, 3 lignes avant et après — aucune table hors V5 affectée |

## 4. Portée et limite de ce test

- Ce test valide que **la séquence SQL du rollback fonctionne techniquement sans erreur** et ne touche que les objets V5.
- Il ne constitue pas un test de restauration d'une sauvegarde réelle (`pg_dump`/restore) du projet Supabase réel, qui n'a pas été exécuté dans cette phase (aucune sauvegarde réelle n'a été déclenchée ni restaurée, pour respecter la consigne de n'apporter aucune modification à la production).
- Le rollback n'a, à ce stade, **jamais été exécuté sur le projet réel** — il reste une procédure documentée et vérifiée en conditions de schéma identiques, pas un acte réalisé en production.

## 5. Changement proposé (non appliqué, en attente de validation)

Correction à apporter à `LOT_SEARCH_V5_MIGRATION_PLAN.md` §4 :

```diff
- drop table if exists public.lot_reference_registry;
- drop function if exists public.is_admin(uuid);
- drop table if exists public.admin_users;
+ drop table if exists public.lot_reference_registry;
+ drop table if exists public.admin_users;
+ drop function if exists public.is_admin(uuid);
```

Cette correction documentaire sera appliquée dans le même commit que ce rapport (modification de documentation uniquement, aucune exécution sur le projet réel).
