# LOT SEARCH V5 — Rapport final Phase 4 (Validation, corrigé après audit indépendant)

Date : 2026-12-08 (version corrigée)
Statut : **Phase 4 toujours NON close — un finding de sécurité réel reste ouvert (voir §2). Aucune nouvelle modification de production. Purge automatique toujours inactive.**

## 1. Rappel de la consigne reçue et respect de celle-ci

« Aucune nouvelle modification de production ni activation de purge automatique avant [l'] examen [de l'utilisateur]. » — **Respectée intégralement dans cette passe de correction également** : toutes les analyses supplémentaires (recomptage de la non-régression, requêtes sur `pg_proc`/`information_schema.role_table_grants`/`has_function_privilege`) ont été effectuées en lecture seule.

## 2. Finding critique non résolu — à traiter avant toute validation de clôture

L'audit indépendant a demandé une analyse individuelle des 28 avertissements WARN de l'advisor Supabase, qui n'avait pas été faite dans la version initiale de ce dossier (seul le compte des ERROR, à 0, avait été vérifié). Cette analyse (`LOT_SEARCH_V5_SECURITY_WARNINGS_REVIEW.md`) a révélé que :

> **`purge_expired_submissions()` est une fonction `SECURITY DEFINER` exécutable par un appelant non authentifié (`anon`), sans aucune vérification d'identité interne.** Un appel RPC direct avec `dry_run=false` purgerait réellement des données en contournant la RLS. Impact actuel nul (table vide), mais le défaut est réel et doit être corrigé avant toute mise en service réelle de la fonction de purge.

**Ce finding n'a pas été corrigé dans cette passe** (consigne explicite de ne pas modifier les privilèges de production). Un correctif précis est proposé (texte seul) dans `LOT_SEARCH_V5_SECURITY_WARNINGS_REVIEW.md` §3.3, avec son impact et son plan de test, prêt à être appliqué dans une passe séparée après autorisation explicite.

**Recommandation** : ne pas considérer la Phase 4 close tant que ce correctif n'a pas été appliqué (en production, sous autorisation explicite) ou que la fonction n'a pas été rendue inoffensive d'une autre manière (ex. suppression pure et simple tant qu'elle n'est pas utilisée).

## 3. Corrections apportées suite à l'audit indépendant

| Incohérence signalée | Correction apportée |
|---|---|
| 5 801 vs 9 123 cas de non-régression | Harmonisé : **9 123** est désormais l'unique chiffre de référence dans tous les documents ; origine de l'écart expliquée (granularité de comptage, pas une divergence de résultat) dans `LOT_SEARCH_V5_REGRESSION_REPORT.md` §2 |
| Rapport de restauration prétendant une correction « restant à appliquer » alors qu'elle l'était déjà | Corrigé : `LOT_SEARCH_V5_RESTORE_TEST_REPORT.md` précise désormais que la correction était déjà intégrée au commit audité, et sépare explicitement rollback SQL local (fait) / restauration réelle Supabase (non fait, hors périmètre) |
| Absence d'analyse individuelle des 28 WARN | Fournie intégralement dans `LOT_SEARCH_V5_SECURITY_WARNINGS_REVIEW.md` (nouveau document), avec examen explicite de chaque table et fonction demandée |
| Désynchronisation entre `LOT_SEARCH_V5_SQL_PROPOSAL.sql` (dépôt) et le code réellement déployé | Détectée (3 fonctions sans `search_path` explicite dans le fichier source, alors que la production les a) et corrigée — documentation uniquement, aucune ré-application en production nécessaire (déjà correct en production) |

## 4. Rejeu complet de la non-régression (confirmation)

9 123 assertions rejouées une seconde fois pour cette correction, résultat identique : 0 faux positif, 0 correspondance perdue, cohérence vérifiée automatiquement entre le résumé, le détail complet et la liste des échecs (vide).

## 5. Confirmation des exigences du cahier des charges (mise à jour)

| Exigence | Statut |
|---|---|
| Aucun changement du moteur Lot Search V4.1 | ✅ |
| Conservation intégrale des 32 668 références | ✅ |
| Aucun dédoublonnage destructif | ✅ |
| Aucune fusion automatique de fabricants | ✅ |
| Aucune modification du référentiel sans validation explicite | ✅ |
| RLS activée et vérifiée | ✅ (vérification approfondie table par table, §2 de `LOT_SEARCH_V5_SECURITY_WARNINGS_REVIEW.md`) |
| Procédure de rollback documentée, cohérente et testée | ✅ (cohérence désormais vérifiée explicitement entre les trois sources) |
| **Aucune fonction exploitable sans autorisation** | ❌ **Non — voir §2, finding critique ouvert** |

## 6. Détail exact de ce qui a touché la production dans cette passe de correction

**Rien en écriture, strictement.** Opérations supplémentaires, toutes en lecture seule :
- Requêtes `select` sur `pg_proc` (propriétés `security_definer`, `search_path` des 8 fonctions V5).
- Requêtes `has_function_privilege()` (droits `EXECUTE` réels de `anon`/`authenticated` sur ces 8 fonctions).
- Requête sur `information_schema.role_table_grants` (droits de table réels sur 10 tables V5).
- Un nouveau passage de `mcp__Supabase__get_advisors`.

## 7. Points qui restent ouverts

1. **[PRIORITAIRE]** `purge_expired_submissions()` exécutable sans autorisation — correctif proposé, non appliqué.
2. `is_admin(uuid)` exposée en RPC public — oracle d'énumération mineur, correctif proposé, non appliqué.
3. Vue `lot_submission_reviews_public` inutilisée (code mort) — à retirer ou documenter en Phase 5.
4. Intégration automatique d'une soumission acceptée — non automatisée par choix de conception, reste à développer si souhaité.
5. Mesure de cache froid limitée à un point d'observation naturelle.
6. `check_reference_integrity()` non exercée contre deux versions réelles (une seule version existe).

## 8. Prochaine étape

Ce dossier corrigé est soumis à un nouvel examen. **La Phase 4 ne peut être validée tant que le point 1 de la section 7 n'a pas reçu une décision explicite** (correction autorisée séparément, ou mitigation alternative, ou acceptation documentée du risque avec justification écrite).
