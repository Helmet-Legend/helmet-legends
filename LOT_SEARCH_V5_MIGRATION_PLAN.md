# LOT SEARCH V5 — Plan de migration et stratégie de retour arrière

Statut : **Phase 1 — Conception. Aucune migration n'a été appliquée en production.**
Date : 2026-12-08

## 1. Préalable — sauvegarde

Avant toute migration réelle (Phase 2) :
1. Export complet de `public/DATABASE_ULTIME_NORMALISEE.json` dans une archive horodatée, hors du dépôt applicatif (ex. stockage séparé), avec son `sha256`.
2. Dump Supabase (`pg_dump` du schéma `public`) avant d'appliquer la moindre nouvelle table.
3. Vérification que la branche de développement (`claude/helmet-legends-anonymous-auth-hs1k1a`) est à jour et que `main` est dans un état `READY` connu avant de commencer (déjà vérifié en clôture V4.1 : commit `6f51781`, déploiement Vercel READY).

## 2. Ordre d'application proposé (Phase 2, après validation de cette conception)

1. `admin_users` + `is_admin()` — infrastructure de rôle, sans dépendance.
2. `lot_reference_registry` — script de génération initial (lecture de `DATABASE_ULTIME_NORMALISEE.json`, calcul des `content_hash`, insertion). **Lecture seule du JSON, aucune écriture dans le fichier.**
3. `historical_sources`, `manufacturer_aliases` (dépendent uniquement de `auth.users`).
4. `historical_facts` + `historical_fact_sources` (dépendent de `lot_reference_registry` et `manufacturer_aliases` — d'où l'étape différée d'ajout de la contrainte de clé étrangère en fin de script SQL, §4 de `LOT_SEARCH_V5_SQL_PROPOSAL.sql`).
5. `manufacturer_alias_sources`.
6. `lot_submissions`, `lot_submission_media`, `lot_submission_reviews`.
7. `lot_data_versions` — **première ligne insérée immédiatement après l'étape 2**, avec `reference_count = 32668` et `manufacturer_counts` repris tel quel du baseline de `LOT_SEARCH_V5_SPEC.md` §2.2. Cette ligne constitue le point de référence `T0` pour tout contrôle ultérieur.
8. `lot_change_log` — dernière table, car certaines actions antérieures (ex. amorçage des 163 lignes `manufacturer_aliases` avec leur statut Phase 0) devraient elles-mêmes être journalisées rétroactivement comme `action_type = 'manufacturer_alias_validated'`, `justification = "Reprise des statuts établis en Phase 0 (audit)"`.

Chaque étape est une migration Supabase séparée (via `apply_migration`), jamais un script unique monolithique — permet un retour arrière ciblé si une étape échoue.

## 3. Contrôle d'intégrité après chaque étape

Après l'étape 2 (génération de `lot_reference_registry`) :
```sql
select count(*) from public.lot_reference_registry;
-- doit retourner exactement 32668
```
Si le résultat diffère de 32 668, **la migration s'arrête** et le script de génération est révisé avant toute nouvelle tentative — aucune table dépendante n'est créée sur un registre incomplet.

Après l'amorçage de `manufacturer_aliases` (163 entrées représentées par 15 lignes : 14 codes non vides + 1 ligne pour les entrées vides, selon l'option retenue en §6 de `LOT_SEARCH_V5_MANUFACTURER_ALIASES.md`) :
```sql
select raw_code, validation_status from public.manufacturer_aliases order by raw_code;
```
Comparaison manuelle avec le tableau §5 de l'audit Phase 0.

Après chaque migration future touchant potentiellement au volume de données (jamais prévu pour `DATABASE_ULTIME_NORMALISEE.json` lui-même dans le périmètre V5, mais applicable si une Phase ultérieure devait régénérer le registre après une mise à jour éditoriale du JSON) :
```sql
select * from public.check_reference_integrity('<version_precedente>', '<version_courante>');
```
Toute ligne `regression = true` doit être justifiée explicitement avant d'être acceptée (insertion manuelle dans `lot_change_log` avec `action_type = 'reference_exception_authorized'` et une `justification` documentée) — **jamais acceptée silencieusement**.

## 4. Stratégie de retour arrière

- Toutes les tables proposées sont **additives** : aucune migration de retour arrière n'affecte `helmets`, `messages`, `media_deletion_log`, ni le fichier JSON de recherche. Un rollback complet de la V5 se limite donc à `drop table` des 11 nouvelles tables (dans l'ordre inverse de dépendance) et `drop function`/`drop trigger` associés — sans aucune perte sur le reste de l'application.
- Avant tout `drop`, vérifier qu'aucune donnée utilisateur réelle (soumissions, faits validés) n'existe encore dans l'environnement visé — un rollback en développement/test est trivial ; un rollback en production après mise en usage réel nécessiterait d'abord un export des données concernées (hors périmètre Phase 1, à traiter si la situation se présentait réellement).
- Chaque migration Supabase (`apply_migration`) reste individuellement identifiable et réversible via une migration `down` correspondante, à écrire en Phase 2 au moment de l'application réelle (non fournie en Phase 1, qui ne livre que la conception).

### 4.1 Séquence de rollback vérifiée (ajoutée en Phase 4)

La séquence suivante a été testée réellement sur un environnement PostgreSQL local jetable reproduisant le schéma V5 complet (voir `LOT_SEARCH_V5_RESTORE_TEST_REPORT.md`) et s'exécute sans erreur ni `CASCADE` :

```sql
drop function if exists public.purge_expired_submissions(boolean, uuid);
drop function if exists public.get_my_submission_reviews(uuid);
drop function if exists public.am_i_admin();
drop function if exists public.check_reference_integrity(text, text);
drop view if exists public.lot_submission_reviews_public;
drop trigger if exists trg_lot_submission_reviews_log on public.lot_submission_reviews;
drop function if exists public.record_review_in_change_log();
drop table if exists public.lot_change_log;
drop table if exists public.lot_data_versions;
drop trigger if exists trg_lot_submission_reviews_admin_only on public.lot_submission_reviews;
drop function if exists public.check_reviewer_is_admin();
drop table if exists public.lot_submission_reviews;
drop table if exists public.lot_submission_media;
drop table if exists public.lot_submissions;
drop table if exists public.manufacturer_alias_sources;
alter table if exists public.historical_facts drop constraint if exists historical_facts_manufacturer_alias_fk;
drop table if exists public.manufacturer_aliases;
drop trigger if exists trg_historical_facts_require_source on public.historical_facts;
drop function if exists public.check_historical_fact_has_source();
drop table if exists public.historical_fact_sources;
drop table if exists public.historical_facts;
drop table if exists public.historical_sources;
drop table if exists public.lot_reference_registry;
drop table if exists public.admin_users;
drop function if exists public.is_admin(uuid);
```

**Point important découvert par le test réel** : `admin_users` doit être supprimée **avant** `is_admin()`, et non l'inverse — la politique RLS `au_select_admin` de `admin_users` dépend de `is_admin()`, et sa suppression anticipée provoque `ERROR: cannot drop function is_admin(uuid) because other objects depend on it`. Une première version de cette séquence, écrite sans test réel, inversait ces deux lignes et aurait échoué si appliquée telle quelle en production.

## 5. Ce qui N'EST PAS fait dans cette Phase 1

- Aucune des migrations ci-dessus n'a été exécutée (`mcp__Supabase__apply_migration` n'a pas été appelé pour cette V5).
- Aucune Edge Function n'a été créée ou modifiée.
- Le moteur `search-lot-registry` (V4.1, version 8 en production) n'a pas été touché.
- Le fichier `DATABASE_ULTIME_NORMALISEE.json` n'a pas été modifié.

## 6. Conditions de passage à la Phase 2

1. Validation explicite du modèle de données (`LOT_SEARCH_V5_DATABASE_DESIGN.md`, `LOT_SEARCH_V5_SQL_PROPOSAL.sql`).
2. Arbitrage du point ouvert §6 de `LOT_SEARCH_V5_MANUFACTURER_ALIASES.md` (représentation des 28 entrées vides : une ligne ou plusieurs).
3. Validation du schéma RLS (`LOT_SEARCH_V5_RLS_DESIGN.md`), en particulier le mécanisme d'attribution du rôle administrateur.
4. Confirmation que le baseline quantitatif (32 668 références, 21 fabricants) reste la référence à utiliser par `check_reference_integrity`.
