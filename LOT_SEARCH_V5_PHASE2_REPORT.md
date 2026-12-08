# LOT SEARCH V5 — Rapport Phase 2 (Développement documentaire — conception finalisée)

Date : 2026-12-08
Statut : **Schéma finalisé selon les 4 arbitrages validés. Tests sur environnement isolé (branche Supabase) bloqués — autorisation explicite requise (coût de calcul horaire). Aucune migration appliquée en production.**

## 1. Arbitrages intégrés

1. **Fabricants vides** : `manufacturer_aliases` ne contient plus qu'une ligne `raw_code = ""` (26 entrées, `non_exploitable`). Les 2 entrées à anomalie de colonne suspectée sont sorties de `manufacturer_aliases` (qui aurait entraîné une collision d'unicité) et documentées individuellement via `historical_facts` (`subject_type = 'lot_reference'`, `field = 'data_anomaly_note'`, `validation_status = 'pending'`) — voir `LOT_SEARCH_V5_MANUFACTURER_ALIASES.md` §6 mis à jour.
2. **Attribution administrateur** : procédure documentée dans `LOT_SEARCH_V5_ADMIN_INIT.sql` — attribution/révocation manuelles via `service_role`, chaque opération tracée à la fois dans `admin_users` et dans `lot_change_log`, contrôle des droits par requête de vérification fournie, procédure de récupération documentée (dépendance explicite au porteur de la clé `service_role` du projet, jamais un mécanisme applicatif de contournement). `lot_change_log.action_type` étendu avec `admin_role_granted`/`admin_role_revoked`.
3. **Rétention des soumissions** : fonction `purge_expired_submissions()` conçue dans `LOT_SEARCH_V5_RETENTION_PURGE.sql` — mode `dry_run` par défaut, purge réelle (refusées > 12 mois, archivées > 24 mois) tracée dans `lot_change_log` avant suppression, aucune tâche planifiée créée (activation = décision manuelle explicite future). Point ouvert documenté §2 du fichier : la cascade de suppression sur `lot_submission_reviews` lors d'une purge entre en tension avec « conservation durable du journal de modération » — résolu en interprétant la conservation durable comme portée par le résumé permanent dans `lot_change_log`, **à reconfirmer explicitement avant toute activation réelle**.
4. **Cloudinary** : préfixe `lot-submissions/<submission_id>/...` confirmé et documenté dans `LOT_SEARCH_V5_RLS_DESIGN.md` §4 — isolation stricte, accès privé par défaut (RLS), aucune publication automatique, suppression ciblée par préfixe disjoint des médias de casques publiés.

## 2. Ce qui a été fait

- Mise à jour de `LOT_SEARCH_V5_MANUFACTURER_ALIASES.md`, `LOT_SEARCH_V5_RLS_DESIGN.md`, `LOT_SEARCH_V5_DATABASE_DESIGN.md` et `LOT_SEARCH_V5_SQL_PROPOSAL.sql` pour intégrer les 4 arbitrages.
- Rédaction de `LOT_SEARCH_V5_ADMIN_INIT.sql` (procédure d'attribution/révocation administrateur, traçable, sans auto-attribution possible).
- Rédaction de `LOT_SEARCH_V5_RETENTION_PURGE.sql` (fonction de purge contrôlée, dry-run par défaut, journalisée).
- Revue manuelle de cohérence du SQL complet (types, contraintes, FK, ordre de création, cohérence des `check` avec les valeurs utilisées dans les scripts d'initialisation/purge).

## 3. Ce qui N'A PAS pu être fait — blocage à signaler

Le cahier des charges Phase 2 demande des « migrations SQL proposées, relues et **testées hors production** avant toute application ». La méthode prévue dans `LOT_SEARCH_V5_MIGRATION_PLAN.md` consiste à créer une branche de développement Supabase (`mcp__Supabase__create_branch`), y appliquer les migrations, vérifier les contraintes et la RLS avec des requêtes réelles, puis supprimer la branche sans jamais la fusionner en production.

**Cette création de branche a été refusée par le classificateur de permissions de la session** (motif : action à coût d'usage — la branche facture du calcul horaire tant qu'elle existe), qui exige une confirmation explicite de ta part avant de pouvoir créer une ressource facturée.

En conséquence, à ce stade :
- Les migrations SQL ont été **relues manuellement** (cohérence des types, des contraintes, de l'ordre des dépendances, des valeurs utilisées dans les triggers et fonctions) mais **pas exécutées** sur une base réelle, même isolée.
- Aucune vérification RLS en conditions réelles (requête effective en tant qu'utilisateur anonyme/authentifié/administrateur) n'a été réalisée.
- Les fonctions `purge_expired_submissions()` et `check_reference_integrity()` n'ont pas été exécutées.

## 4. Décision requise avant de clore la Phase 2

Il faut ton autorisation explicite pour l'une des deux options suivantes :
1. **Autoriser la création d'une branche Supabase temporaire** (coût horaire facturé tant qu'elle existe, supprimée immédiatement après les tests, jamais fusionnée en production) pour exécuter réellement les migrations et les tests RLS avant de clore la Phase 2.
2. **Clore la Phase 2 sur la seule base de la revue manuelle** (sans exécution réelle), en acceptant que la preuve de test soit reportée au moment de l'application réelle en Phase 3/production, sous supervision renforcée à ce moment-là.

Sans cette décision, la Phase 2 reste **non close** au sens strict du critère de clôture du cahier des charges (« examen du schéma, des migrations proposées, des règles de sécurité, des interfaces et des tests »).

## 5. Conformité aux interdictions (malgré le blocage)

- Aucun changement du moteur V4.1.
- Aucune modification du référentiel de 32 668 références.
- Aucun dédoublonnage automatique.
- Aucune fusion automatique de fabricants (y compris dans la résolution retenue pour les 28 entrées vides, §6 de `LOT_SEARCH_V5_MANUFACTURER_ALIASES.md`).
- Aucune migration appliquée en production.
