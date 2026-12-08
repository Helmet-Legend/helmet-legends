# LOT SEARCH V5 — Analyse individuelle des avertissements Supabase (Phase 4, correctif)

Date : 2026-12-08
Méthode : analyse à partir de `supabase_security_advisors_raw.json` (28 lints, re-vérifié en lecture seule) complétée par des requêtes `select` supplémentaires sur `pg_proc`, `information_schema.role_table_grants` et `has_function_privilege()` — **toutes en lecture seule, aucune écriture, aucune modification de privilège**.

**Constat central de ce document** : un avertissement WARN n'implique pas automatiquement une faille, mais **l'analyse ci-dessous a permis de démontrer un risque réel et concret**, non identifié comme tel dans le rapport de sécurité initial de la Phase 4 (`LOT_SEARCH_V5_SECURITY_FINAL_REPORT.md`), qui s'était arrêté au comptage des niveaux ERROR sans creuser les WARN. Voir §3 — **finding critique**.

## 0. Clarification architecturale préalable, nécessaire à la lecture de ce qui suit

Helmet Legends authentifie **tous** les utilisateurs via `supabase.auth.signInAnonymously()` dès l'ouverture de l'application (voir `src/App.js`). Un visiteur qui n'a jamais créé de compte email/mot de passe est donc, au sens Postgres/PostgREST, du rôle **`authenticated`** (avec la revendication `is_anonymous = true` dans son JWT), **pas** du rôle `anon`. Le rôle `anon` au sens strict ne correspond qu'à un appel HTTP direct à l'API REST/RPC Supabase **sans aucun JWT utilisateur** (seulement la clé publique `anon`) — un scénario que l'application elle-même ne produit jamais, mais qui reste **techniquement accessible à quiconque possède la clé `anon` publique du projet** (présente dans le code client, donc publique par construction). Les deux rôles sont donc tous deux pertinents pour cette analyse, et sont traités séparément ci-dessous.

## 1. Classement des 28 lints par catégorie

| Lint Supabase | Occurrences | Concerne V5 ? | Concerne l'existant ? |
|---|---|---|---|
| `extension_in_public` (pg_net) | 1 | Non | Oui (préexistant) |
| `pg_graphql_anon_table_exposed` | 23 | **Oui** (12 des 13 tables V5 listées) | Oui (11 tables préexistantes également listées) |
| `pg_graphql_authenticated_table_exposed` | 23 | **Oui** (idem) | Oui (idem) |
| `anon_security_definer_function_executable` | 23 | **Oui** (5 fonctions V5 : `am_i_admin`, `get_my_submission_reviews`, `is_admin`, `purge_expired_submissions`, `record_review_in_change_log`) | Oui (18 fonctions préexistantes) |
| `authenticated_security_definer_function_executable` | 23 | **Oui** (mêmes 5 fonctions) | Oui (idem) |
| `auth_allow_anonymous_sign_ins` | 24 (une par table ayant une politique RLS applicable aux sessions anonymes) | **Oui** (11 des 13 tables V5) | Oui (13 tables préexistantes) |
| `auth_leaked_password_protection` | 1 | Non | Oui (réglage global du projet) |

## 2. Analyse table par table (tables explicitement demandées)

Pour chaque table : GRANT réel constaté (lecture seule, `information_schema.role_table_grants`), politiques RLS réelles, et verdict.

### `admin_users`
- **GRANT réel** : `SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER` accordés à `anon` **et** `authenticated` (confirmé par requête directe — c'est le réglage par défaut du projet Supabase, identique sur les 22 autres tables de l'application, **pas une particularité introduite par V5**).
- **RLS réelle** : une seule politique, `au_select_admin` (`select using (is_admin(auth.uid()))`). **Aucune politique `insert`/`update`/`delete` pour `anon` ni `authenticated`.**
- **Conséquence du GRANT large sans politique correspondante** : en PostgreSQL/RLS, l'absence de politique pour une opération équivaut à un refus total de cette opération pour les rôles non `BYPASSRLS` — donc malgré le `GRANT INSERT`, toute tentative d'insertion par `anon` ou `authenticated` échoue (`new row violates row-level security policy`), **vérifié réellement** (Phase 2, test réel : tentative d'auto-attribution admin par Bob → `ERROR`).
- **Lecture (`SELECT`)** : la politique filtre déjà `is_admin(auth.uid())` — pour `anon` (`auth.uid()` = `NULL`), `is_admin(NULL)` retourne `false` (vérifié), donc 0 ligne retournée. **Aucune fuite de données.**
- **Exposition réelle** : uniquement la **visibilité du nom de la table et de ses colonnes** via l'introspection GraphQL (`pg_graphql_anon_table_exposed`) — pas d'accès aux données.
- **Décision : CONSERVER, avec justification.** Le GRANT large est un réglage de plateforme global à tout le projet (pas spécifique à V5), neutralisé par la RLS. Un durcissement (`revoke select on admin_users from anon`) est possible mais non prioritaire : il ne changerait rien à la sécurité réelle (déjà 0 ligne retournée), seulement à la visibilité du schéma.

### `lot_submissions`
- **GRANT réel** : identique au cas général (`anon`/`authenticated` : tous privilèges).
- **RLS réelle** : `ls_select_own_or_admin`, `ls_insert_own` (`with check (submitted_by = auth.uid())`), `ls_update_own` (fenêtre de statut), `ls_update_admin`, `ls_delete_admin`.
- **Pour `anon` strict** (sans JWT) : `auth.uid()` = `NULL`. `ls_insert_own` exige `submitted_by = auth.uid()` ; une ligne ne peut avoir `submitted_by = NULL` car la colonne est `not null` — **insertion impossible**. `ls_select_own_or_admin` retourne 0 ligne. **Aucun accès ni écriture possible pour `anon` strict.**
- **Décision : CONSERVER.** RLS complète et vérifiée réellement (Phase 2/3).

### `lot_submission_media`
- Mêmes conclusions que `lot_submissions` : la politique d'insertion exige l'existence d'une soumission possédée par l'appelant (`auth.uid()`), impossible pour `anon` strict.
- **Décision : CONSERVER.**

### `lot_submission_reviews`
- **RLS réelle** : `lsr_select_admin`, `lsr_insert_admin` — **aucune politique pour un utilisateur non-admin**, ni en lecture ni en écriture.
- Le trigger `check_reviewer_is_admin` ajoute une seconde barrière indépendante de la RLS : même si une politique RLS était mal configurée, le trigger refuserait toute insertion dont `reviewer_id` n'est pas dans `admin_users`.
- **Décision : CONSERVER.** Défense en profondeur réelle (RLS + trigger), vérifiée réellement en Phase 2.

### `lot_change_log`
- **RLS réelle** : `lcl_select_admin`, `lcl_insert_admin` uniquement. Pas de politique `update`/`delete` pour quiconque (y compris les administrateurs via l'application) — journal réellement immuable.
- **Décision : CONSERVER.**

### `manufacturer_aliases` / `historical_sources` / `historical_facts`
- Lecture publique **intentionnelle** (`ma_select_public`, `historical_sources_select_public`, `historical_facts_select_public` filtrée sur `validation_status = 'validated'`) — c'est une fonctionnalité voulue (audit transparent, sources consultables), pas une fuite.
- Écriture réservée aux administrateurs (`*_write_admin`, vérifié réellement : triggers + RLS).
- `historical_facts_select_public` : vérifié réellement que les faits `pending`/`rejected` sont invisibles pour un non-administrateur (Phase 2, test réel : Alice voit 0 fait `pending`, l'administrateur en voit 1).
- **Décision : CONSERVER.**

## 3. Analyse des fonctions `SECURITY DEFINER` — FINDING CRITIQUE IDENTIFIÉ

Vérification réelle (lecture seule, `pg_proc`/`has_function_privilege`) :

| Fonction | `SECURITY DEFINER` | `search_path` fixé | `anon` peut exécuter | `authenticated` peut exécuter | Vérification d'identité interne |
|---|---|---|---|---|---|
| `is_admin(uuid)` | Oui | `public` | **Oui** | Oui | Aucune — prend n'importe quel UUID en paramètre |
| `am_i_admin()` | Oui | `public` | Oui | Oui | S'appuie sur `auth.uid()` du **vrai** appelant (sûr) |
| `get_my_submission_reviews(uuid)` | Oui | `public` | Oui (échoue par exception) | Oui | **Oui** — vérifie explicitement la propriété ou le statut admin avant de retourner quoi que ce soit |
| `check_reference_integrity(text, text)` | **Non** | `public` | Oui | Oui | Aucune — mais fonction purement informative (lecture de `lot_data_versions`) |
| **`purge_expired_submissions(boolean, uuid)`** | **Oui** | `public` | **OUI — CONFIRMÉ** | **OUI — CONFIRMÉ** | **AUCUNE** |
| `check_reviewer_is_admin()` | Non | `public` | Formellement oui, mais `returns trigger` | idem | N/A — ne peut être appelée que comme trigger (Postgres refuse un appel direct : *"trigger functions can only be called as triggers"*) |
| `check_historical_fact_has_source()` | Non | `public` | idem | idem | idem (trigger) |
| `record_review_in_change_log()` | Oui | `public` | idem | idem | idem (trigger, appel direct impossible) |

### 3.1 `is_admin(uuid)` — risque réel mais mineur : oracle d'énumération

N'importe qui disposant de la clé publique `anon` du projet peut appeler `rpc/is_admin` avec un UUID quelconque et apprendre s'il correspond à un administrateur. **Conséquence possible** : si un attaquant obtient par ailleurs des UUID d'utilisateurs (ex. fuite d'un autre canal), il peut vérifier lesquels sont administrateurs, facilitant une attaque ciblée (ingénierie sociale, phishing). **Aucune donnée n'est modifiée**, et aucun contenu autre qu'un booléen n'est exposé.
**Décision : INVESTIGUER / CORRECTION MINEURE RECOMMANDÉE (non appliquée dans cette passe).** Proposition pour une passe séparée : restreindre l'exécution à `authenticated` seul (retirer `anon`) ne suffirait pas à éliminer le risque (un utilisateur authentifié anonyme peut aussi scanner) — une limitation plus efficace serait de ne garder cette fonction que pour un usage interne (SQL/trigger) et de ne jamais l'exposer en RPC public, `am_i_admin()` suffisant pour tous les besoins client réels.

### 3.2 `check_reference_integrity(text, text)` — risque réel mais mineur : divulgation d'information interne

N'importe qui peut appeler cette fonction avec les deux labels de version (ex. deviner `'2026-12-08-v5-phase0-baseline'`, seule valeur existant actuellement) et obtenir la répartition par fabricant interne. C'est une information déjà publique par ailleurs (la recherche elle-même expose les comptages via l'action `"stats"` du moteur V4.1), donc la divulgation est redondante, pas nouvelle.
**Décision : CONSERVER avec justification.** Aucune donnée sensible nouvelle exposée.

### 3.3 `purge_expired_submissions(boolean, uuid)` — **FINDING CRITIQUE, DÉMONTRÉ, NON CORRIGÉ DANS CETTE PASSE**

**Démonstration du risque (analyse de code + vérification des privilèges réels, SANS exécution réelle contre la production, conformément à la consigne) :**

1. La fonction est déclarée `SECURITY DEFINER` : elle s'exécute avec les privilèges de son **créateur** (qui contourne la RLS par construction), pas avec ceux de l'appelant.
2. **Son corps ne contient aucune vérification d'identité ni d'autorisation** (ni `is_admin(auth.uid())`, ni aucun contrôle de rôle) — relecture confirmée dans `LOT_SEARCH_V5_RETENTION_PURGE.sql`.
3. Le GRANT réel sur le projet (vérifié par `has_function_privilege`) confirme que `EXECUTE` est accordé à `anon` **et** `authenticated` — aucun `REVOKE` n'a jamais été appliqué (ni dans le fichier source, ni en production).
4. **Conséquence démontrée** : un appel HTTP non authentifié (clé `anon` publique uniquement, sans JWT utilisateur) vers `POST /rest/v1/rpc/purge_expired_submissions` avec le corps `{"dry_run": false, "actor_id": null}` **s'exécuterait avec succès** et supprimerait réellement toute soumission `refusee` depuis plus de 12 mois ou `archivee` depuis plus de 24 mois — **en contournant entièrement la RLS**, puisque `SECURITY DEFINER` l'ignore par nature.
5. **Ce n'est pas théorique** : la combinaison (a) fonction `SECURITY DEFINER`, (b) `EXECUTE` non restreint, (c) absence de contrôle interne, est précisément le anti-pattern que les lints `anon_security_definer_function_executable` / `authenticated_security_definer_function_executable` sont conçus pour détecter — et c'est le seul des 5 cas V5 où les trois conditions sont réunies simultanément.
6. **Facteur atténuant actuel** : la table `lot_submissions` est vide en production à ce jour (0 ligne, vérifié) — l'impact réel immédiat est donc **nul tant qu'aucune soumission réelle n'existe**. Le risque devient concret dès la première soumission réelle vieille de plus de 12/24 mois.
7. **Facteur atténuant supplémentaire** : la purge automatique n'est, par construction, **jamais déclenchée automatiquement** (aucune tâche planifiée) — seul un appel RPC explicite, qu'il soit légitime ou non, peut la déclencher. Ce finding porte donc sur un **appel non autorisé déclenché manuellement par un tiers**, pas sur un risque d'activation accidentelle.

**Décision : CORRECTION NÉCESSAIRE, À TRAITER DANS UNE PASSE SÉPARÉE, AVEC SON PROPRE PLAN D'IMPACT ET DE TEST — non appliquée ici conformément à la consigne explicite de ne pas modifier les privilèges en production dans cette passe.**

**Proposition de correctif (texte seulement, NON appliqué)** pour une passe future, à valider séparément :
```sql
-- Option retenue recommandée : restreindre l'exécution au seul service_role.
revoke execute on function public.purge_expired_submissions(boolean, uuid) from public, anon, authenticated;
-- + défense en profondeur, même en cas d'appel futur mal autorisé :
-- ajouter en tête du corps de la fonction :
--   if not public.is_admin(auth.uid()) and current_user <> 'service_role' then
--     raise exception 'purge_expired_submissions : appelant non autorisé';
--   end if;
```
Impact de ce correctif : aucun (la fonction n'est actuellement invoquée par aucune route de l'application — elle est seulement prévue pour un déclenchement manuel futur par un administrateur via le dashboard, qui conserve l'accès `service_role`). Plan de test : rejouer les tests 14/15 de `LOT_SEARCH_V5_PHASE3_TEST_REPORT.md` (purge dry-run puis réelle) après correctif, sur l'environnement jetable, pour confirmer qu'un administrateur légitime (`service_role`) peut toujours l'appeler.

### 3.4 Fonctions-triggers (`check_reviewer_is_admin`, `check_historical_fact_has_source`, `record_review_in_change_log`)

Bien que listées par l'advisor comme "exécutables" par `anon`/`authenticated` (le GRANT existe formellement), **PostgreSQL refuse structurellement tout appel direct** à une fonction déclarée `returns trigger` en dehors du contexte d'un trigger (`ERROR: trigger functions can only be called as triggers`). **Aucun risque réel**, quel que soit le GRANT.
**Décision : CONSERVER, aucune action nécessaire.**

## 4. `pg_graphql_*_table_exposed` (23 occurrences chacun)

Ces deux lints signalent uniquement que le **schéma** (noms de table/colonnes) est visible via l'introspection GraphQL, **pas** que les données le sont — la RLS s'applique normalement à toute requête GraphQL comme à toute requête REST. Confirmé : les 13 tables V5 et les 10 tables préexistantes de l'application partagent exactement le même GRANT de plateforme (`anon`/`authenticated` sur tout), ce lint n'est donc pas spécifique à V5.
**Décision : CONSERVER avec justification** — cohérent avec le reste de l'application, aucune donnée exposée au-delà de ce que la RLS autorise déjà (vérifié table par table en §2).

## 5. `auth_allow_anonymous_sign_ins` (24 occurrences)

Signale que des politiques RLS existantes s'appliquent aussi aux sessions anonymes (`authenticated` + `is_anonymous=true`). C'est **le modèle de fonctionnement voulu de toute l'application** (tout visiteur est une session anonyme par défaut, voir §0) — pas une anomalie V5.
**Décision : CONSERVER**, cohérent avec l'architecture globale de Helmet Legends, déjà acceptée pour les 13 tables préexistantes avant même V5.

## 6. `extension_in_public` (pg_net) et `auth_leaked_password_protection`

Aucun rapport avec V5 — réglages globaux du projet, présents avant la Phase 0. **Décision : HORS PÉRIMÈTRE**, non traités ici.

## 7. Synthèse des décisions

| Objet | Décision |
|---|---|
| `admin_users`, `lot_submissions`, `lot_submission_media`, `lot_submission_reviews`, `lot_change_log`, `manufacturer_aliases`, `historical_sources`, `historical_facts` | **CONSERVER** — RLS vérifiée réellement, GRANT large neutralisé, cohérent avec le reste de l'application |
| `am_i_admin()`, `get_my_submission_reviews()` | **CONSERVER** — contrôle d'identité interne réel, sûr |
| `is_admin(uuid)` exposé en RPC public | **INVESTIGUER / correction mineure recommandée en passe séparée** (oracle d'énumération, faible impact) |
| `check_reference_integrity()` exposée en RPC public | **CONSERVER avec justification** (information déjà publique par ailleurs) |
| **`purge_expired_submissions()` exécutable par `anon`/`authenticated`** | **CORRIGER — PASSE SÉPARÉE REQUISE, PRIORITAIRE.** Finding réel et démontré, non appliqué dans cette passe. |
| Fonctions-triggers | **CONSERVER** — appel direct structurellement impossible |
| `pg_graphql_*`, `auth_allow_anonymous_sign_ins`, `extension_in_public`, `auth_leaked_password_protection` | **CONSERVER / HORS PÉRIMÈTRE** — réglages de plateforme globaux, non spécifiques à V5 |

## 8. Conformité à la consigne de cette passe

Aucune commande `revoke`/`grant`/`alter function` n'a été exécutée contre le projet réel. Toutes les requêtes utilisées pour cette analyse sont des `select` sur les catalogues système (`pg_proc`, `information_schema.role_table_grants`) et l'appel en lecture seule à `mcp__Supabase__get_advisors`. Le correctif proposé en §3.3 reste un texte non appliqué, à valider et tester séparément.
