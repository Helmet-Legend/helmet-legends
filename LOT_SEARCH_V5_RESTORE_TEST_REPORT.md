# LOT SEARCH V5 — Rapport de test de restauration / retour arrière (Phase 4, corrigé)

Date : 2026-12-08 (corrigé après audit indépendant)
Méthode : test réel d'exécution de la procédure de rollback documentée dans `LOT_SEARCH_V5_MIGRATION_PLAN.md` §4.1, **sur un environnement PostgreSQL 16 local et jetable** (schéma V5 complet reconstruit à l'identique), **jamais exécuté sur le projet Supabase réel**.

## 0. Portée exacte de ce test — à ne jamais confondre

Ce document couvre **trois tests distincts**, qui ne doivent pas être confondus entre eux :

| Test | Réalisé ? | Portée |
|---|---|---|
| **A. Rollback SQL sur PostgreSQL local jetable** | ✅ Oui, réellement exécuté | Supprime les 12 tables/8 fonctions/3 triggers V5 recréées à l'identique sur un serveur de test, vérifie l'absence d'erreur et l'intégrité d'une table préexistante simulée |
| **B. Restauration d'une sauvegarde réelle du projet Supabase** | ❌ **NON exécuté** | Hors périmètre de cette phase — aucun `pg_dump`/restore n'a été déclenché contre `ytaxxjlpkrcucduiltup` |
| **C. Vérification de non-impact sur les tables préexistantes simulées** | ✅ Oui, réellement exécuté (fait partie du test A) | Une table `auth.users` (3 lignes, simulant le reste de l'application) reste intacte avant/après le rollback |

**Ce rapport ne prétend à aucun moment qu'une sauvegarde réelle a été restaurée.** Le test A valide uniquement que la séquence SQL de rollback s'exécute sans erreur sur un schéma identique à celui de production, dans un environnement totalement déconnecté du projet réel. Le test B (restauration réelle Supabase) reste **explicitement non exécuté et hors périmètre** de la Phase 4 — il nécessiterait de disposer d'une sauvegarde réelle du projet et de la restaurer, opération sur l'infrastructure de production exclue par la consigne de cette phase.

## 1. Préparation (test A)

Schéma V5 complet appliqué (12 tables, fonctions, triggers, politiques RLS) sur une base PostgreSQL 16 locale et jetable, puis peuplé de données représentatives non vides : une ligne `lot_data_versions`, une ligne `lot_reference_registry`, une ligne `historical_sources`, une ligne `manufacturer_aliases`. Une table préexistante simulée (`auth.users`, 3 lignes) représente le reste de l'application.

## 2. Défaut réel trouvé et corrigé dans la procédure documentée

**La séquence de rollback telle qu'écrite initialement (avant tout test réel) échouait réellement :**

```
ERROR: cannot drop function is_admin(uuid) because other objects depend on it
DETAIL: policy au_select_admin on table admin_users depends on function is_admin(uuid)
```

**Cause** : `is_admin()` est utilisée par la politique RLS `au_select_admin` de `admin_users`. `admin_users` doit être supprimée **avant** `is_admin()`, pas l'inverse.

**Correctif appliqué et déjà intégré au document de référence** — ceci est désormais un fait établi, pas une action restant à faire : `LOT_SEARCH_V5_MIGRATION_PLAN.md` §4.1 contient, **dès le commit audité `5dd31a1`**, la séquence corrigée dans son état final. Il n'y a **aucune correction documentaire en attente** sur ce point — la formulation antérieure de ce rapport (« la correction documentaire reste à appliquer ») était erronée et est corrigée ici : la correction a été appliquée *dans le même commit* que ce rapport, pas après.

## 3. Vérification de cohérence entre les trois sources (audit indépendant, Phase 4 corrigée)

| Source | Contenu |
|---|---|
| `LOT_SEARCH_V5_MIGRATION_PLAN.md` §4.1 | Séquence documentée (25 instructions SQL) |
| `ROLLBACK_V5_CORRECTED.sql` (archive d'audit) | Même séquence, isolée dans un fichier autonome commenté |
| `phase4_restore_test.sql` (script réellement exécuté) | Même séquence, intégrée dans le script de test complet |

**Comparaison ligne à ligne effectuée** (en ignorant les commentaires et lignes vides) : les 25 instructions SQL exécutables sont **strictement identiques** dans les trois sources. Preuve :
```
diff (MIGRATION_PLAN.md §4.1 vs ROLLBACK_V5_CORRECTED.sql) → aucune différence (25/25 instructions)
diff (MIGRATION_PLAN.md §4.1 vs phase4_restore_test.sql, instructions exécutées) → aucune différence (25/25 instructions)
```
**Confirmé : le script réellement exécuté pendant le test correspond exactement, instruction par instruction, à la séquence documentée dans `LOT_SEARCH_V5_MIGRATION_PLAN.md`.**

## 4. Résultat du test A (rollback SQL local)

| Vérification | Résultat |
|---|---|
| Exécution complète de la séquence de rollback corrigée | ✅ Aucune erreur, aucun `CASCADE` nécessaire |
| Tables V5 restantes après rollback | ✅ **0** (sur 12) |
| Fonctions V5 restantes après rollback | ✅ **0** (sur 8) |
| Table préexistante simulée (`auth.users`) | ✅ Intacte, 3 lignes avant et après |

Journal brut complet de cette exécution (rejouée une seconde fois pour cette correction, avec la préparation de données fonctionnant sans erreur de permission cette fois) : voir `test_results/restore/restore_test_raw_output.log` dans l'archive d'audit.

## 5. Ce que ce test NE valide PAS (rappel, test B explicitement non exécuté)

- Il ne valide pas la capacité réelle à restaurer une sauvegarde `pg_dump` du projet Supabase réel.
- Il ne valide pas le comportement de Supabase lui-même lors d'une restauration (gestion des branches, des Edge Functions, des secrets).
- Il ne constitue pas une preuve que le rollback, s'il était exécuté sur le projet réel après une mise en usage effective (soumissions réelles, faits validés réels), se déroulerait sans perte de données — `LOT_SEARCH_V5_MIGRATION_PLAN.md` §4 précise déjà qu'un rollback en production après usage réel nécessiterait d'abord un export des données concernées, étape non testée ici.

## 6. Conclusion

Le test A (rollback SQL local) est validé, reproductible, et sa cohérence avec la documentation est désormais vérifiée explicitement et tracée (§3). Le test B (restauration réelle Supabase) reste non exécuté et hors périmètre, comme il doit l'être tant que la Phase 4 n'est pas validée.
