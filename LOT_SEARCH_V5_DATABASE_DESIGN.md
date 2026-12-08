# LOT SEARCH V5 — Conception du modèle de données

Statut : **Phase 1 — Conception. Aucune migration n'a été appliquée en production.**
Date : 2026-12-08

## 0. Principe directeur : le référentiel JSON reste la source de vérité

`public/DATABASE_ULTIME_NORMALISEE.json` (32 668 entrées) reste la **seule** source de vérité pour la recherche de lot. Aucune des tables ci-dessous ne le remplace, ne le duplique en écriture, ni ne permet de le modifier depuis l'application. Elles s'y **rattachent** en lecture, par un identifiant stable décrit en §1.

## 1. Préalable technique : un identifiant stable pour les références JSON

Les 32 668 entrées du fichier n'ont aujourd'hui aucun identifiant stable — seulement une position dans un tableau, qui n'est pas garantie de rester identique entre deux exports du fichier. Pour relier une information historique ou un alias de fabricant à une référence précise sans jamais réécrire le fichier JSON ni ses identifiants (interdiction explicite du cahier des charges), la Phase 1 propose une table **dérivée et non destructive** :

### `lot_reference_registry` (infrastructure technique, pas une table « métier » listée au §1 du cahier des charges, mais prérequis indispensable à toutes les autres)

| Colonne | Type | Description |
|---|---|---|
| `id` | `uuid` (PK, `default gen_random_uuid()`) | Identifiant stable, interne à la base, jamais réutilisé. |
| `content_hash` | `text not null` | `sha256(manufacturer \|\| '\|' \|\| lot_raw \|\| '\|' \|\| model \|\| '\|' \|\| coalesce(branch,'') \|\| '\|' \|\| array_to_string(sources, ','))`. Recalculable à tout moment à partir du JSON — permet de retrouver une entrée sans dépendre de sa position. |
| `source_array_index` | `integer not null` | Position dans le tableau JSON au moment de la génération de ce registre — conservée à titre de traçabilité, jamais utilisée seule comme clé stable (la position peut changer entre deux exports). |
| `manufacturer` | `text` | Copie en lecture du champ `manufacturer` de l'entrée, pour l'indexation et les jointures (pas une source de vérité — en cas de divergence avec le JSON, le JSON prévaut). |
| `lot_raw` | `text` | Copie en lecture du marquage brut, mêmes réserves. |
| `database_version` | `text not null` | Référence la ligne `lot_data_versions` correspondant à la version du fichier JSON utilisée pour générer ce registre. |
| `created_at` | `timestamptz not null default now()` | |

**Contrainte d'unicité** : `unique (content_hash, source_array_index, database_version)` — deux entrées strictement identiques en contenu (doublons exacts déjà documentés dans l'audit V4) obtiennent chacune leur propre ligne de registre, distinguées par leur position d'origine, jamais fusionnées.

**Régénération** : ce registre est reconstruit par un script de migration (voir `LOT_SEARCH_V5_MIGRATION_PLAN.md`) à chaque nouvelle version du fichier JSON. Les lignes existantes ne sont **jamais supprimées** lors d'une régénération, seulement complétées — une entrée qui disparaîtrait du JSON garde son historique de faits documentaires associés, consultable même si elle n'est plus trouvable par la recherche (traçabilité exigée par le cahier des charges : « permettre de retrouver une référence même si sa documentation est absente » s'applique aussi en miroir : ne jamais perdre la documentation si la référence venait à changer de forme).

Toutes les tables « métier » ci-dessous référencent `lot_reference_registry.id`, jamais directement une position de tableau JSON.

## 2. Tables métier

### 2.1 `historical_sources`

**Rôle** : référentiel bibliographique. Une source doit être identifiable et consultable ; jamais inventée.

| Colonne | Type | Contrainte |
|---|---|---|
| `id` | `uuid` | PK, `default gen_random_uuid()` |
| `title` | `text not null` | |
| `author` | `text` | nullable |
| `publisher` | `text` | nullable |
| `publication_year` | `integer` | nullable, `check (publication_year is null or publication_year between 1800 and 2200)` |
| `page` | `text` | nullable (texte libre : « p. 42 », « pl. XII », etc.) |
| `url` | `text` | nullable |
| `source_type` | `text not null` | `check (source_type in ('book','archive','museum','academic','manufacturer_document','specialist_publication','other'))` |
| `source_tier` | `text not null default 'unverified'` | `check (source_tier in ('primary','secondary','unverified'))` — distingue source primaire (document d'époque, archive originale) de source secondaire (publication qui interprète une source primaire) ; voir `LOT_SEARCH_V5_DATA_PROVENANCE.md`. |
| `accessed_at` | `timestamptz` | nullable |
| `created_by` | `uuid` | FK `auth.users(id)`, `on delete set null` |
| `created_at` | `timestamptz not null default now()` | |

**Index** : `(source_type)`, `(source_tier)`, recherche plein texte optionnelle sur `title`/`author` (`gin` sur `to_tsvector`).
**RLS** : lecture publique (sources validées = information utile aux visiteurs) ; écriture réservée aux administrateurs (voir `LOT_SEARCH_V5_RLS_DESIGN.md`).
**Suppression** : jamais de suppression physique — une source citée par un fait validé ne doit jamais disparaître silencieusement. Prévoir uniquement une désactivation logique (`is_archived boolean not null default false`) si une source doit être retirée après erreur, journalisée dans `lot_change_log`.

### 2.2 `historical_facts`

**Rôle** : une information historique datée, sourcée et qualifiée, jamais présentée comme certaine sans justification.

| Colonne | Type | Contrainte |
|---|---|---|
| `id` | `uuid` | PK |
| `subject_type` | `text not null` | `check (subject_type in ('lot_reference','manufacturer'))` — cible polymorphe contrôlée. |
| `subject_reference_id` | `uuid` | FK `lot_reference_registry(id)`, nullable, `on delete cascade` (le fait suit la référence tant qu'elle existe dans le registre). |
| `subject_manufacturer_alias_id` | `uuid` | FK `manufacturer_aliases(id)`, nullable, `on delete cascade`. |
| | | `check ((subject_type = 'lot_reference' and subject_reference_id is not null and subject_manufacturer_alias_id is null) or (subject_type = 'manufacturer' and subject_manufacturer_alias_id is not null and subject_reference_id is null))` — un seul sujet renseigné, cohérent avec `subject_type`. |
| `field` | `text not null` | Nom du champ documentaire (ex. `"period"`, `"country"`, `"helmet_model_note"`, `"marking_particularity"`). Vocabulaire contrôlé côté application, pas en base, pour rester extensible sans migration. |
| `value` | `text not null` | Jamais vide. |
| `confidence` | `text not null default 'unverified'` | `check (confidence in ('high','medium','low','unverified'))` |
| `validation_status` | `text not null default 'pending'` | `check (validation_status in ('validated','pending','rejected'))` |
| `notes` | `text` | nullable |
| `created_by` | `uuid` | FK `auth.users(id)`, `on delete set null` |
| `validated_by` | `uuid` | FK `auth.users(id)`, `on delete set null`, nullable |
| `validated_at` | `timestamptz` | nullable |
| `created_at` | `timestamptz not null default now()` | |
| `updated_at` | `timestamptz not null default now()` | |

**Table de jonction `historical_fact_sources`** (many-to-many, intégrité référentielle stricte plutôt qu'un tableau d'identifiants) :

| Colonne | Type | Contrainte |
|---|---|---|
| `fact_id` | `uuid` | FK `historical_facts(id)`, `on delete cascade` |
| `source_id` | `uuid` | FK `historical_sources(id)`, `on delete restrict` (on ne supprime jamais une source encore citée) |
| PK | `(fact_id, source_id)` | |

**Règle absolue (application + contrainte documentée, pas uniquement applicative)** : un `historical_fact` sans au moins une ligne dans `historical_fact_sources` ne peut pas passer `validation_status = 'validated'` — contrôle réalisé par un trigger `before update` (voir §4).

**Index** : `(subject_reference_id)`, `(subject_manufacturer_alias_id)`, `(validation_status)`, `(field)`.
**RLS** : lecture publique uniquement pour `validation_status = 'validated'` ; `pending`/`rejected` visibles des seuls administrateurs. Écriture réservée aux administrateurs.
**Suppression** : jamais de suppression physique d'un fait validé — seulement `validation_status = 'rejected'` avec justification dans `notes`, et trace dans `lot_change_log`.

### 2.3 `manufacturer_aliases`

**Rôle** : gérer les 163 entrées à fabricant non standardisé (et toute future entrée similaire) sans jamais fusionner automatiquement. Voir `LOT_SEARCH_V5_MANUFACTURER_ALIASES.md` pour le détail fonctionnel.

| Colonne | Type | Contrainte |
|---|---|---|
| `id` | `uuid` | PK |
| `raw_code` | `text not null` | Le code brut tel qu'il apparaît dans le référentiel (ex. `"QVL"`, `""` pour les 28 entrées vides — représentées par une chaîne vide explicite, jamais `null`, pour rester distinctes d'une absence de ligne). |
| `normalized_name_proposed` | `text` | nullable — proposition humaine de nom, jamais générée automatiquement. |
| `alias_of_code` | `text` | nullable — code fabricant standard ou non standard dont celui-ci serait un alias, **proposition seulement**, sans effet sur le moteur de recherche tant que non validée. |
| `confidence` | `text not null default 'unverified'` | `check (confidence in ('high','medium','low','unverified'))` |
| `validation_status` | `text not null default 'a_examiner'` | `check (validation_status in ('a_examiner','alias_probable','identite_confirmee','identite_incertaine','doublon_potentiel','non_exploitable'))` — vocabulaire repris identique à `LOT_SEARCH_MANUFACTURER_AUDIT_V5.md`. |
| `validated_by` | `uuid` | FK `auth.users(id)`, nullable |
| `validated_at` | `timestamptz` | nullable |
| `notes` | `text` | nullable |
| `created_at` | `timestamptz not null default now()` | |
| `updated_at` | `timestamptz not null default now()` | |

**Table de jonction `manufacturer_alias_sources`** (symétrique à `historical_fact_sources`) : `(alias_id, source_id)` → `historical_sources`.

**Contrainte d'unicité** : `unique (raw_code)` — une ligne par code brut distinct observé dans le référentiel (pas une ligne par entrée JSON ; les 36 entrées `QVL` partagent une seule ligne `manufacturer_aliases`, cohérent avec l'audit Phase 0 qui raisonne par code). Le lien entre une entrée JSON précise et son code s'obtient en reliant `lot_reference_registry.manufacturer = manufacturer_aliases.raw_code`.

**Index** : `(raw_code)` (déjà unique), `(validation_status)`.
**RLS** : lecture publique ; écriture réservée aux administrateurs.
**Suppression** : jamais — un code observé dans le référentiel garde toujours sa ligne, même `non_exploitable`.

### 2.4 `lot_submissions`

**Rôle** : contribution d'un collectionneur, jamais intégrée automatiquement.

| Colonne | Type | Contrainte |
|---|---|---|
| `id` | `uuid` | PK |
| `submitted_by` | `uuid not null` | FK `auth.users(id)`, `on delete cascade` (si le compte est supprimé, ses soumissions non encore validées le sont aussi — cohérent avec le reste de l'app, qui supprime déjà les médias Cloudinary au moment de la suppression de compte ; voir §5 pour la rétention). |
| `raw_marking` | `text not null` | Saisie verbatim, **aucune correction automatique** appliquée en base. |
| `suspected_manufacturer` | `text` | nullable |
| `suspected_model` | `text` | nullable |
| `provenance_declared` | `text` | nullable |
| `comments` | `text` | nullable |
| `documentary_references` | `text` | nullable |
| `status` | `text not null default 'soumise'` | `check (status in ('soumise','en_cours_examen','infos_complementaires_demandees','acceptee','refusee','archivee'))` |
| `duplicate_of_reference_id` | `uuid` | FK `lot_reference_registry(id)`, nullable — renseigné par un modérateur s'il identifie que la soumission correspond à une référence déjà existante (jamais renseigné automatiquement). |
| `integrated_fact_id` | `uuid` | FK `historical_facts(id)`, nullable — renseigné uniquement au moment de l'intégration contrôlée (§5 du cahier des charges). |
| `created_at` | `timestamptz not null default now()` | |
| `updated_at` | `timestamptz not null default now()` | |

**Index** : `(submitted_by)`, `(status)`.
**RLS** : un utilisateur authentifié voit et modifie **uniquement** ses propres soumissions, et uniquement tant que `status in ('soumise','infos_complementaires_demandees')` (modification bloquée dès l'entrée en modération active). Les administrateurs voient tout.
**Suppression** : pas de suppression physique par l'utilisateur — seulement `status = 'archivee'`. Suppression physique possible uniquement par un administrateur, journalisée.

### 2.5 `lot_submission_media`

**Rôle** : photographies liées à une soumission.

| Colonne | Type | Contrainte |
|---|---|---|
| `id` | `uuid` | PK |
| `submission_id` | `uuid not null` | FK `lot_submissions(id)`, `on delete cascade` |
| `media_type` | `text not null` | `check (media_type in ('marking_photo','helmet_photo'))` |
| `storage_url` | `text not null` | URL Cloudinary (même pipeline que le reste de l'application). |
| `public_id` | `text` | nullable — `public_id` Cloudinary, pour permettre la suppression ciblée via le mécanisme déjà existant (`delete-account-media` / logique de `media_deletion_log`). |
| `mime_type` | `text not null` | `check (mime_type in ('image/jpeg','image/png','image/webp'))` — whitelist stricte, pas de validation par extension seule. |
| `file_size_bytes` | `integer not null` | `check (file_size_bytes > 0 and file_size_bytes <= 15728640)` (15 Mo max, cohérent avec les limites déjà en place côté upload de casques). |
| `uploaded_at` | `timestamptz not null default now()` | |

**Index** : `(submission_id)`.
**RLS** : héritée de la soumission parente — visible par le soumetteur propriétaire et les administrateurs uniquement (jamais public, contrairement aux photos de casques déjà publiées sur une fiche validée).
**Suppression** : en cascade avec la soumission ; purge Cloudinary via la même logique que `delete-account-media` (job à prévoir en Phase 3, pas en Phase 1).

### 2.6 `lot_submission_reviews`

**Rôle** : historique append-only de chaque décision de modération — jamais réécrit.

| Colonne | Type | Contrainte |
|---|---|---|
| `id` | `uuid` | PK |
| `submission_id` | `uuid not null` | FK `lot_submissions(id)`, `on delete cascade` |
| `reviewer_id` | `uuid not null` | FK `auth.users(id)` ; contrainte applicative (trigger, §4) : doit être présent dans `admin_users`. |
| `decision` | `text not null` | `check (decision in ('mise_en_attente','infos_demandees','acceptee','refusee','archivee'))` |
| `public_comment` | `text` | nullable — visible par le soumetteur dans son suivi de contribution. |
| `internal_notes` | `text` | nullable — réservé aux administrateurs, jamais exposé au soumetteur. |
| `created_at` | `timestamptz not null default now()` | |

**Index** : `(submission_id, created_at)`.
**RLS** : écriture réservée aux administrateurs. Lecture : administrateurs voient tout ; le soumetteur voit uniquement `decision`, `public_comment`, `created_at` de ses propres soumissions, jamais `internal_notes` ni `reviewer_id` (exposé via une vue filtrée, §4).
**Suppression** : jamais — journal d'audit, append-only par construction.

### 2.7 `lot_data_versions`

**Rôle** : horodater chaque état du référentiel JSON et du registre dérivé, pour le contrôle quantitatif obligatoire (addendum V5).

| Colonne | Type | Contrainte |
|---|---|---|
| `id` | `uuid` | PK |
| `version_label` | `text not null unique` | ex. `"2026-12-08-v5-phase0-baseline"` |
| `description` | `text` | nullable |
| `reference_count` | `integer not null` | Nombre total d'entrées du JSON à cette version — doit être `>= ` à la version précédente sauf exception tracée (contrainte applicative, pas SQL stricte, car une régression documentée et autorisée doit rester possible ; voir trigger de contrôle en §4). |
| `manufacturer_counts` | `jsonb not null` | Répartition par fabricant, snapshot. |
| `content_checksum` | `text not null` | `sha256` du fichier JSON complet, pour détecter toute modification non documentée. |
| `created_by` | `uuid` | FK `auth.users(id)`, nullable |
| `created_at` | `timestamptz not null default now()` | |

**Index** : `(created_at)`.
**RLS** : lecture et écriture réservées aux administrateurs (information opérationnelle interne, pas destinée aux visiteurs).
**Suppression** : jamais — historique de contrôle intégrité.

### 2.8 `lot_change_log`

**Rôle** : journal unique de toute modification administrative touchant à la documentation ou aux soumissions — exigé par le cahier des charges pour toute exception au référentiel.

| Colonne | Type | Contrainte |
|---|---|---|
| `id` | `uuid` | PK |
| `actor_id` | `uuid` | FK `auth.users(id)`, `on delete set null` |
| `action_type` | `text not null` | `check (action_type in ('manufacturer_alias_validated','historical_fact_validated','historical_fact_rejected','submission_accepted','submission_rejected','submission_info_requested','reference_exception_authorized','source_archived'))` |
| `target_table` | `text not null` | |
| `target_id` | `uuid` | nullable (certaines actions, ex. `reference_exception_authorized`, peuvent concerner le registre JSON entier plutôt qu'une ligne précise) |
| `before_state` | `jsonb` | nullable |
| `after_state` | `jsonb` | nullable |
| `justification` | `text not null` | **Jamais vide** — toute entrée de ce journal doit justifier l'action, en particulier toute exception à la conservation intégrale du référentiel. |
| `created_at` | `timestamptz not null default now()` | |

**Index** : `(action_type)`, `(created_at)`, `(actor_id)`.
**RLS** : lecture et écriture réservées aux administrateurs. Aucune suppression possible (pas de politique `delete`, et la révocation de ce droit pour quiconque, y compris les administrateurs, est volontaire — un changement de journal d'audit ne doit jamais passer par l'application).

## 3. Relations avec les tables existantes

- `lot_submissions.submitted_by`, `historical_sources.created_by`, `historical_facts.created_by`/`validated_by`, `manufacturer_aliases.validated_by`, `lot_submission_reviews.reviewer_id`, `lot_data_versions.created_by`, `lot_change_log.actor_id` → tous `references auth.users(id)`, cohérent avec le reste du schéma applicatif (`helmets.user_id`, `messages.sender_id`, etc.).
- Aucune table existante (`helmets`, `messages`, `media_deletion_log`, etc.) n'est modifiée. Les nouvelles tables sont strictement additives.
- Les photographies de soumission (`lot_submission_media`) réutilisent le même pipeline Cloudinary que les photos de casques existantes, mais dans un espace logique séparé (pas de mélange avec les médias déjà liés à un compte de collection) — et restent couvertes par le mécanisme de suppression de médias déjà en place (`delete-account-media`), à étendre en Phase 3 sans modification de sa logique existante validée en Passe 3.2/Cloudinary.

## 4. Fonctions et triggers de contrôle (proposés, non appliqués)

1. `is_admin(check_uid uuid) returns boolean` — `exists (select 1 from admin_users where user_id = check_uid)`. Utilisée par toutes les politiques RLS d'écriture administrateur (détail en `LOT_SEARCH_V5_RLS_DESIGN.md`).
2. Trigger `before update on historical_facts` — empêche le passage à `validation_status = 'validated'` si `historical_fact_sources` ne contient aucune ligne pour ce fait (règle « une information non sourcée ne doit pas être présentée comme un fait établi »).
3. Trigger `before insert on lot_submission_reviews` — vérifie `is_admin(reviewer_id)`, rejette sinon (en complément de la politique RLS, défense en profondeur).
4. Vue `lot_submission_reviews_public` — expose uniquement `id, submission_id, decision, public_comment, created_at`, filtrée par `submission_id in (select id from lot_submissions where submitted_by = auth.uid())` — c'est cette vue, pas la table, qui sert le composant « Suivi d'une contribution ».
5. Fonction de contrôle d'intégrité `check_reference_integrity(previous_version_label text, current_version_label text) returns table(...)` — compare deux lignes de `lot_data_versions` (`reference_count`, `manufacturer_counts`) et retourne tout écart négatif non justifié ; utilisée par le script de migration (voir `LOT_SEARCH_V5_MIGRATION_PLAN.md`), jamais exécutée automatiquement en production sans revue humaine.

## 5. Règles de suppression et de conservation — synthèse

| Table | Suppression physique | Rétention |
|---|---|---|
| `lot_reference_registry` | Jamais | Permanente, régénérée additivement |
| `historical_sources` | Jamais (archivage logique) | Permanente |
| `historical_facts` | Jamais (passage à `rejected`) | Permanente |
| `manufacturer_aliases` | Jamais | Permanente |
| `lot_submissions` | Admin uniquement, journalisé ; purge automatique conçue (non activée) pour `refusee` (12 mois) et `archivee` (24 mois) — voir `LOT_SEARCH_V5_RETENTION_PURGE.sql` | Acceptées : durable. Refusées : 12 mois. Archivées : 24 mois. En attente (`soumise`, `en_cours_examen`, `infos_complementaires_demandees`) : jamais purgées automatiquement, conservées jusqu'à traitement. |
| `lot_submission_media` | En cascade avec la soumission (y compris lors de la purge) | Liée à la rétention de `lot_submissions` ; suppression Cloudinary ciblée au préfixe `lot-submissions/<submission_id>/...`, jamais un média de casque publié |
| `lot_submission_reviews` | Jamais | Permanente (audit) |
| `lot_data_versions` | Jamais | Permanente |
| `lot_change_log` | Jamais | Permanente |

Aucune politique de rétention n'implique la suppression d'une référence du registre JSON lui-même — seule la donnée de contribution/modération a un cycle de vie propre.
