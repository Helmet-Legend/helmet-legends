# LOT SEARCH V5 — Rapport de sécurité final (Phase 4, corrigé)

Date : 2026-12-08 (corrigé après audit indépendant)
Méthode : vérifications en **lecture seule** sur le projet Supabase réel (`mcp__Supabase__get_advisors`, `select` purs via `execute_sql`, requêtes sur `pg_proc`/`information_schema.role_table_grants`/`has_function_privilege`), consolidées avec les tests déjà exécutés en Phase 2 (PostgreSQL local) et Phase 3 (production réelle). **Aucune écriture effectuée dans cette phase.**

## 0. Correction par rapport à la version initiale de ce rapport

La version initiale de ce document concluait « aucune nouvelle vulnérabilité introduite » sur la seule base du comptage des findings **ERROR** (0) de l'audit automatisé Supabase, sans analyse individuelle des 28 findings **WARN**. Un audit indépendant a demandé cette analyse détaillée, réalisée dans `LOT_SEARCH_V5_SECURITY_WARNINGS_REVIEW.md`. **Cette analyse a révélé un finding réel qui n'avait pas été identifié ici** : voir §1.

## 1. Finding critique (voir analyse complète dans `LOT_SEARCH_V5_SECURITY_WARNINGS_REVIEW.md` §3.3)

**`purge_expired_submissions(boolean, uuid)`** est une fonction `SECURITY DEFINER` sans aucune vérification d'identité interne, dont `EXECUTE` est accordé à `anon` **et** `authenticated` (confirmé par requête directe sur les privilèges réels du projet). Un appel RPC non authentifié (clé publique `anon` seule) avec `{"dry_run": false}` s'exécuterait réellement et purgerait les soumissions éligibles, **en contournant la RLS** (les fonctions `SECURITY DEFINER` l'ignorent par construction).

- **Impact actuel** : nul tant qu'aucune soumission réelle n'existe en production (table vide, vérifié) — le risque devient concret dès la première soumission réelle vieille de plus de 12/24 mois.
- **Statut** : non corrigé dans cette passe, conformément à la consigne explicite de ne pas modifier les privilèges de production. Correctif proposé (texte seul, non appliqué) dans `LOT_SEARCH_V5_SECURITY_WARNINGS_REVIEW.md` §3.3.
- **Recommandation** : traiter en priorité, dans une passe séparée dédiée, avant toute activation réelle de la purge (qui reste de toute façon inactive à ce jour).

## 2. Deux findings mineurs identifiés, non bloquants

- `is_admin(uuid)` exposé en RPC public permet à quiconque de tester si un UUID donné est administrateur (oracle d'énumération, impact faible — aucune donnée modifiée).
- `check_reference_integrity(text, text)` exposée en RPC public divulgue une information déjà accessible par ailleurs (statistiques du moteur de recherche).

Détail complet, y compris pourquoi les fonctions-triggers listées par l'advisor ne présentent aucun risque réel : voir `LOT_SEARCH_V5_SECURITY_WARNINGS_REVIEW.md` §3.4.

## 3. Audit automatisé Supabase (advisors) — relevé final, inchangé depuis la version initiale

- **0 finding de niveau ERROR**, confirmé à nouveau lors de cette correction.
- Les 2 findings ERROR/WARN introduits par la migration V5 et corrigés en Phase 3 (vue `SECURITY DEFINER`, 3 fonctions à `search_path` mutable) **ne sont pas réapparus**.
- **Incohérence de documentation trouvée et corrigée pendant cette analyse** : le fichier `LOT_SEARCH_V5_SQL_PROPOSAL.sql` suivi dans le dépôt ne comportait pas le `search_path` explicite sur 3 fonctions (`check_historical_fact_has_source`, `check_reviewer_is_admin`, `check_reference_integrity`), bien que ce correctif ait été appliqué en production via une migration séparée (`lot_search_v5_security_fixes`) en Phase 3. **Vérifié par requête directe sur `pg_proc`** : la production est correcte (les 8 fonctions ont bien `search_path=public`) — seul le fichier source du dépôt était resté désynchronisé. Corrigé dans cette passe (documentation uniquement, voir diff dans l'archive d'audit).
- 28 lints au total, dont 25 sont **préexistants et communs** à l'ensemble des 23 tables de l'application (exposition GraphQL par défaut, extension `pg_net`, sessions anonymes, protection anti-mots de passe compromis non activée) — analysés individuellement et justifiés dans `LOT_SEARCH_V5_SECURITY_WARNINGS_REVIEW.md`.

## 4. État réel des tables sensibles (lecture seule, production, inchangé)

| Table | Lignes |
|---|---|
| `admin_users` | 0 |
| `lot_submissions` | 0 |
| `lot_submission_media` | 0 |
| `lot_submission_reviews` | 0 |
| `lot_change_log` | 0 |
| `manufacturer_aliases` | 15 |
| `lot_data_versions` | 1 |

## 5. Synthèse des garanties vérifiées (cumul Phases 2-4)

| Exigence | Statut |
|---|---|
| RLS active sur les 12 tables | ✅ |
| Isolation stricte entre utilisateurs | ✅ Testé réellement |
| Seuls les administrateurs accèdent à la modération | ✅ Testé réellement + RLS |
| Auto-attribution admin impossible | ✅ Testé réellement |
| Aucune clé `service_role` côté client | ✅ Revue de code |
| Vérification type/taille des fichiers | ✅ Testé réellement |
| Protection des journaux de modération | ✅ Testé réellement, découplage de purge vérifié |
| Aucune modification directe du référentiel officiel possible | ✅ |
| **Aucune fonction SECURITY DEFINER exploitable sans autorisation** | ❌ **Non vérifié initialement, FAUX pour `purge_expired_submissions` — voir §1** |

## 6. Conclusion (révisée)

**La conclusion initiale de ce rapport (« aucune régression de sécurité détectée ») était incomplète.** Un audit indépendant portant spécifiquement sur les findings WARN (plutôt que sur le seul comptage ERROR) a permis d'identifier un risque réel et démontrable, non critique dans l'état actuel (table vide) mais à corriger avant toute mise en usage réelle de la fonction de purge. Ce risque reste non corrigé à ce stade, par respect de la consigne de ne pas modifier les privilèges de production pendant cette passe — il doit être traité en priorité dans une prochaine passe dédiée.
