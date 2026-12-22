# LOT SEARCH V5 — Tests du correctif de sécurité `purge_expired_submissions()`

Date : 2026-12-08
Environnement : **PostgreSQL 16 local et jetable**, schéma V5 complet reconstruit à l'identique (12 tables, fonctions, triggers, RLS). **Aucune exécution contre le projet Supabase réel.**

## 1. Préparation

- Un administrateur de test (`99999999-9999-9999-9999-999999999999`), enregistré dans `admin_users` via `service_role`.
- Trois soumissions réelles créées pour couvrir les trois cas de non-éligibilité et d'éligibilité :
  - `OLD-REFUSED-13MO` — statut `refusee`, `updated_at` il y a 13 mois → **éligible** (seuil : 12 mois).
  - `OLD-ACCEPTED-5YR` — statut `acceptee`, 5 ans → **jamais éligible** quel que soit l'âge.
  - `OLD-PENDING-5YR` — statut `soumise`, 5 ans → **jamais éligible** quel que soit l'âge.
- Un média lié à la soumission éligible (`lot_submission_media`).
- Une décision de modération préalable (`lot_submission_reviews`) sur la soumission éligible, pour vérifier sa survie après purge.

## 2. Confirmation du défaut AVANT correctif

```sql
select has_function_privilege('anon', 'public.purge_expired_submissions(boolean, uuid)', 'EXECUTE');
-- Résultat : t  (anon pouvait exécuter la fonction — défaut confirmé)
```

## 3. Application du correctif (environnement local uniquement)

`security_fix.sql` appliqué sans erreur (`REVOKE` ×3, `GRANT`, `CREATE OR REPLACE FUNCTION`, `REVOKE` ×3, `GRANT`).

```sql
select
  has_function_privilege('anon', 'public.purge_expired_submissions(boolean, uuid)', 'EXECUTE') as anon,
  has_function_privilege('authenticated', '...', 'EXECUTE') as authenticated,
  has_function_privilege('service_role', '...', 'EXECUTE') as service_role;
--  anon | authenticated | service_role
-- ------+---------------+--------------
--  f    | f             | t
```

## 4. Résultats des 12 tests obligatoires

| # | Test | Résultat attendu | Résultat obtenu |
|---|---|---|---|
| 1 | Appel par `anon` | Refusé | ✅ `ERROR: permission denied for function purge_expired_submissions` |
| 2 | Appel par `authenticated` non-admin | Refusé | ✅ `ERROR: permission denied for function purge_expired_submissions` |
| 3 | Appel par le processus serveur autorisé (`service_role`) | Autorisé | ✅ Réussit, retourne la soumission éligible en dry-run |
| 4 | Dry-run | Aucune suppression | ✅ `count = 3` (les 3 soumissions de test toutes encore présentes) |
| 5 | Purge réelle autorisée | Suppression des seules soumissions éligibles | ✅ 1 ligne traitée, `action = "SUPPRIMÉ"` |
| 6 | Soumission acceptée | Jamais supprimée | ✅ `count = 1` (toujours présente) |
| 7 | Soumission en attente | Jamais supprimée | ✅ `count = 1` (toujours présente) |
| — | Soumission refusée éligible | Réellement supprimée | ✅ `count = 0` après purge réelle |
| 8 | Journal de modération | Conservé | ✅ `count = 1` (la review antérieure à la purge survit, cf. découplage Phase 3) |
| 9 | `actor_id` falsifié | Refusé ou remplacé par une identité vérifiée | ✅ **Refusé** : `ERROR: purge_expired_submissions : actor_id (55555555-...) ne correspond à aucun administrateur enregistré dans admin_users` |
| 10 | Médias Cloudinary | Suppression ciblée et tracée | ✅ Média retiré de `lot_submission_media` (`count = 0`), trace séparée `submission_media_deleted` présente (`count = 1`), trace `submission_purged` présente (`count = 1`) |
| 11 | Autres fonctions/écrans (`am_i_admin`, écriture admin, modération) | Continuent de fonctionner | ✅ `am_i_admin()` retourne `true` pour l'admin ; écriture admin sur `historical_sources` réussit ; insertion d'une nouvelle décision de modération réussit |

*(Numérotation du tableau alignée sur la liste de la demande ; la vérification « soumission refusée éligible réellement supprimée » est intercalée entre les tests 7 et 9 du tableau d'origine.)*

## 5. Journal brut complet

Voir `test_results/security_fix/security_fix_tests_raw_output.log` dans l'archive — sortie psql intégrale de l'exécution ci-dessus, incluant les 3 erreurs attendues (tests 1, 2, 9) et tous les comptages de vérification.

## 6. Nettoyage

Toutes les données de test ont été supprimées en fin de script sur l'environnement jetable : `submissions=0, media=0, reviews=0, change_log=0, sources=0, admins=0`.

## 7. Résultat global

**12/12 tests réussis.** Aucune régression détectée sur les fonctionnalités existantes (administration, modération, `am_i_admin()`). Le correctif remplit toutes les conditions de la demande.
