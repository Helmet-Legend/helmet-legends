# LOT SEARCH V5 — Rapport du correctif de sécurité prioritaire

Date : 2026-12-08
Statut : **Correctif préparé et testé intégralement sur PostgreSQL local jetable. NON appliqué sur le projet Supabase réel. En attente d'autorisation explicite.**

## 1. Rappel du défaut corrigé

`purge_expired_submissions(boolean, uuid)` — fonction `SECURITY DEFINER`, exécutable par `anon` et `authenticated` (confirmé par requête directe sur le projet réel lors de l'audit précédent), sans aucune vérification d'identité interne. Un appel RPC non authentifié avec `{"dry_run": false}` aurait pu purger réellement des soumissions, en contournant la RLS.

## 2. Correctif appliqué (testé, non déployé)

1. **Révocation de l'exécution** pour `PUBLIC`, `anon`, `authenticated`.
2. **Attribution exclusive à `service_role`.**
3. **Validation interne de `actor_id`** : la fonction refuse désormais de s'exécuter si `actor_id` est fourni mais ne correspond à aucune ligne de `admin_users`.
4. **Aucun contrôle `current_user = 'service_role'`** n'a été ajouté — choix délibéré, justifié ci-dessous (§3).

## 3. Pourquoi aucun contrôle `current_user` n'a été ajouté

Une fonction `SECURITY DEFINER` s'exécute, pour ses requêtes internes, avec les privilèges de son **créateur** — mais ceci ne change pas le mécanisme par lequel PostgreSQL décide si l'**appel lui-même** est autorisé : cette décision se prend **avant** l'entrée dans le corps de la fonction, en comparant le rôle de l'appelant réel aux privilèges `EXECUTE` accordés. Une fois à l'intérieur du corps, `current_user` reflète le créateur de la fonction (ou le rôle courant selon le contexte d'appel), **pas nécessairement l'appelant d'origine** — un contrôle `if current_user <> 'service_role' then raise exception` serait donc soit toujours vrai dans un contexte où il ne devrait pas l'être, soit sans rapport réel avec qui a déclenché l'appel, et donnerait une fausse impression de sécurité supplémentaire sans rien vérifier d'utile. **Le `REVOKE`/`GRANT` est le mécanisme correct et suffisant** : il agit au niveau où PostgreSQL vérifie réellement l'identité de l'appelant, pas à l'intérieur d'un contexte déjà transformé par `SECURITY DEFINER`.

## 4. `is_admin(uuid)` — investigation menée, AUCUN changement appliqué

### 4.1 Ce qui semblait possible au premier abord

Recherche dans `src/` : aucun appel RPC direct à `is_admin()` — seul `am_i_admin()` est utilisé côté client (`LotSearch.jsx`, `LotModeration.jsx`). Un retrait de l'exécution publique semblait donc envisageable.

### 4.2 Ce que l'investigation plus poussée a révélé

`is_admin(uuid)` est appelée **directement dans les clauses `USING` de la quasi-totalité des politiques RLS "réservées aux administrateurs"** du schéma V5 : `admin_users.au_select_admin`, `historical_sources_write_admin`, `historical_facts_select_admin`/`historical_facts_update_admin`, `manufacturer_aliases.ma_write_admin`, `lot_submissions.ls_update_admin`/`ls_delete_admin`, `lot_submission_reviews.lsr_select_admin`/`lsr_insert_admin`, `lot_data_versions.ldv_all_admin`, `lot_change_log.lcl_select_admin`/`lcl_insert_admin`.

Ces politiques sont évaluées **avec les privilèges du rôle qui exécute réellement la requête** (`anon` ou `authenticated`), pas avec ceux du propriétaire d'une fonction `SECURITY DEFINER` — la distinction SECURITY DEFINER ne s'applique qu'à l'intérieur du corps d'une fonction, pas à l'évaluation d'une expression RLS. **Un administrateur réel est, au sens du rôle PostgreSQL, un simple utilisateur `authenticated`** (la distinction admin/non-admin est une donnée dans `admin_users`, pas un rôle Postgres séparé).

### 4.3 Démonstration empirique (PostgreSQL local jetable)

```
=== AVANT REVOKE : un administrateur peut écrire dans historical_sources ===
INSERT 0 1   -- succès

=== REVOKE EXECUTE sur is_admin(uuid) pour PUBLIC, anon et authenticated ===
REVOKE

=== APRÈS REVOKE : le MÊME administrateur tente la MÊME action ===
ERROR: permission denied for function is_admin

=== RÉTABLISSEMENT ===
GRANT
INSERT 0 1   -- succès à nouveau
```

**L'administration aurait été cassée.** Journal complet : `test_results/security_fix/is_admin_revoke_test_raw_output.log` dans l'archive.

### 4.4 Décision

**`is_admin(uuid)` n'est pas modifiée.** Aucune ligne SQL n'a été exécutée pour cette fonction. `LOT_SEARCH_V5_SECURITY_FIX.sql` §2 documente explicitement cette décision et la preuve empirique qui la justifie, conformément à la demande (« ne pas casser le fonctionnement de l'administration »). Le risque résiduel (oracle d'énumération mineur) reste accepté en l'état — toute correction viable nécessiterait une refonte plus large (ex. remplacer les appels directs à `is_admin()` dans les politiques RLS par une fonction interne dédiée non exposée publiquement), hors du périmètre de ce correctif ciblé.

## 5. Tests exécutés

12/12 tests réussis — détail complet dans `LOT_SEARCH_V5_SECURITY_FIX_TESTS.md`. Synthèse : `anon`/`authenticated` refusés, `service_role` autorisé, dry-run inoffensif, purge réelle ciblée (seule la soumission éligible disparaît, acceptée et en attente préservées), journal de modération conservé, `actor_id` falsifié refusé, médias tracés séparément, aucune régression sur `am_i_admin()`/écriture admin/modération.

## 6. Diff exact

`LOT_SEARCH_V5_SECURITY_FIX_DIFF.patch` — diff Git exact entre l'état avant correctif (commit `42dd49f`, fichier `LOT_SEARCH_V5_RETENTION_PURGE.sql`) et l'état après correctif (ce commit), montrant précisément les lignes `revoke`/`grant` ajoutées et la validation `actor_id` insérée dans le corps de la fonction.

## 7. Plan de retour arrière

`LOT_SEARCH_V5_SECURITY_ROLLBACK.sql` — restaure `purge_expired_submissions()` dans son état exact d'avant correctif (y compris le `GRANT` à `PUBLIC`/`anon`/`authenticated`), avec un avertissement explicite que cela réintroduit le finding de sécurité. Ce script n'a lui non plus jamais été exécuté — ni en local, ni en production.

## 8. Préservation confirmée

- `DATABASE_ULTIME_NORMALISEE.json` : non ouvert, non modifié.
- 32 668 références, 1 779 entrées atypiques, 9 380 groupes de doublons potentiels : aucune requête de ce correctif ne les touche (le correctif ne concerne que `purge_expired_submissions()`, qui n'agit que sur `lot_submissions`/`lot_submission_media`/`lot_change_log`).
- Moteur de recherche V4.1 et règles de compatibilité fabricant/branche : fichiers non ouverts dans cette passe.
- Purge automatique : toujours aucune tâche planifiée, toujours aucun déclenchement réel.

## 9. Ce qui N'A PAS été fait (conformément à la consigne)

- Aucune migration appliquée sur le projet Supabase réel (`mcp__Supabase__apply_migration` non appelé).
- Aucune fusion dans `main`.
- Aucun déploiement Vercel.
- Aucune modification des privilèges RLS en production.

## 10. Prochaine étape

Ce correctif, entièrement testé et documenté, est prêt à être appliqué sur le projet réel **dès autorisation explicite**. L'application réelle suivrait exactement `LOT_SEARCH_V5_SECURITY_FIX.sql`, puis une vérification en production par les mêmes requêtes `has_function_privilege()` qu'en local (lecture seule, sans risque).
