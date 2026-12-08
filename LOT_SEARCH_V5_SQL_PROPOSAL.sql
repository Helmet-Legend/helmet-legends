-- ============================================================================
-- HELMET LEGENDS — LOT SEARCH V5 — PROPOSITION SQL (PHASE 1, CONCEPTION)
-- ============================================================================
-- CE FICHIER N'A PAS ÉTÉ APPLIQUÉ EN PRODUCTION.
-- Il s'agit d'une proposition à valider explicitement avant toute migration
-- réelle (voir LOT_SEARCH_V5_MIGRATION_PLAN.md).
--
-- Principes respectés :
--   - Aucune table existante n'est modifiée ou supprimée.
--   - Aucune colonne existante n'est modifiée ou supprimée.
--   - Le fichier public/DATABASE_ULTIME_NORMALISEE.json reste la seule
--     source de vérité pour la recherche ; les tables ci-dessous ne font
--     que s'y rattacher en lecture via lot_reference_registry.
--   - RLS activée sur toutes les nouvelles tables, sans exception.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 0. Rôle administrateur — table dédiée, jamais un flag modifiable par
--    l'utilisateur lui-même (aucune politique RLS d'insertion/mise à jour
--    n'est définie pour les utilisateurs non-service_role : voir
--    LOT_SEARCH_V5_RLS_DESIGN.md).
-- ----------------------------------------------------------------------------

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_by uuid references auth.users(id) on delete set null,
  granted_at timestamptz not null default now(),
  notes text
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin(check_uid uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.admin_users where user_id = check_uid);
$$;


-- ----------------------------------------------------------------------------
-- 1. lot_reference_registry — identifiant stable pour les entrées JSON
--    (infrastructure technique, additive, régénérée par migration dédiée).
-- ----------------------------------------------------------------------------

create table if not exists public.lot_reference_registry (
  id uuid primary key default gen_random_uuid(),
  content_hash text not null,
  source_array_index integer not null,
  manufacturer text,
  lot_raw text,
  database_version text not null,
  created_at timestamptz not null default now(),
  unique (content_hash, source_array_index, database_version)
);

create index if not exists idx_lot_reference_registry_manufacturer
  on public.lot_reference_registry (manufacturer);
create index if not exists idx_lot_reference_registry_content_hash
  on public.lot_reference_registry (content_hash);

alter table public.lot_reference_registry enable row level security;


-- ----------------------------------------------------------------------------
-- 2. historical_sources
-- ----------------------------------------------------------------------------

create table if not exists public.historical_sources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text,
  publisher text,
  publication_year integer check (publication_year is null or publication_year between 1800 and 2200),
  page text,
  url text,
  source_type text not null check (source_type in (
    'book', 'archive', 'museum', 'academic', 'manufacturer_document',
    'specialist_publication', 'other'
  )),
  source_tier text not null default 'unverified' check (source_tier in (
    'primary', 'secondary', 'unverified'
  )),
  accessed_at timestamptz,
  is_archived boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_historical_sources_type on public.historical_sources (source_type);
create index if not exists idx_historical_sources_tier on public.historical_sources (source_tier);

alter table public.historical_sources enable row level security;


-- ----------------------------------------------------------------------------
-- 3. historical_facts (+ table de jonction vers les sources)
-- ----------------------------------------------------------------------------

create table if not exists public.historical_facts (
  id uuid primary key default gen_random_uuid(),
  subject_type text not null check (subject_type in ('lot_reference', 'manufacturer')),
  subject_reference_id uuid references public.lot_reference_registry(id) on delete cascade,
  subject_manufacturer_alias_id uuid, -- FK ajoutée après création de manufacturer_aliases (voir §4)
  field text not null,
  value text not null,
  confidence text not null default 'unverified' check (confidence in ('high', 'medium', 'low', 'unverified')),
  validation_status text not null default 'pending' check (validation_status in ('validated', 'pending', 'rejected')),
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  validated_by uuid references auth.users(id) on delete set null,
  validated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint historical_facts_subject_consistency check (
    (subject_type = 'lot_reference' and subject_reference_id is not null and subject_manufacturer_alias_id is null)
    or
    (subject_type = 'manufacturer' and subject_manufacturer_alias_id is not null and subject_reference_id is null)
  )
);

create index if not exists idx_historical_facts_reference on public.historical_facts (subject_reference_id);
create index if not exists idx_historical_facts_manufacturer_alias on public.historical_facts (subject_manufacturer_alias_id);
create index if not exists idx_historical_facts_status on public.historical_facts (validation_status);
create index if not exists idx_historical_facts_field on public.historical_facts (field);

alter table public.historical_facts enable row level security;

create table if not exists public.historical_fact_sources (
  fact_id uuid not null references public.historical_facts(id) on delete cascade,
  source_id uuid not null references public.historical_sources(id) on delete restrict,
  primary key (fact_id, source_id)
);

alter table public.historical_fact_sources enable row level security;

-- Trigger : un fait ne peut passer "validated" sans au moins une source liée.
-- NOTE (Phase 4, correction documentaire) : set search_path ajouté ici pour
-- refléter fidèlement la version réellement déployée en production depuis
-- la migration lot_search_v5_security_fixes (Phase 3) — ce fichier source
-- en était resté désynchronisé jusqu'à cette correction (voir
-- LOT_SEARCH_V5_SECURITY_FINAL_REPORT.md §3). Aucun changement de
-- comportement, aucune ré-application nécessaire en production.
create or replace function public.check_historical_fact_has_source()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if NEW.validation_status = 'validated' then
    if not exists (select 1 from public.historical_fact_sources where fact_id = NEW.id) then
      raise exception 'Un fait historique ne peut être validé sans au moins une source associée (fact_id=%)', NEW.id;
    end if;
  end if;
  return NEW;
end;
$$;

create trigger trg_historical_facts_require_source
  before update on public.historical_facts
  for each row
  execute function public.check_historical_fact_has_source();


-- ----------------------------------------------------------------------------
-- 4. manufacturer_aliases (+ jonction vers les sources), puis FK différée
--    depuis historical_facts.
-- ----------------------------------------------------------------------------

create table if not exists public.manufacturer_aliases (
  id uuid primary key default gen_random_uuid(),
  raw_code text not null unique,
  normalized_name_proposed text,
  alias_of_code text,
  confidence text not null default 'unverified' check (confidence in ('high', 'medium', 'low', 'unverified')),
  validation_status text not null default 'a_examiner' check (validation_status in (
    'a_examiner', 'alias_probable', 'identite_confirmee', 'identite_incertaine',
    'doublon_potentiel', 'non_exploitable'
  )),
  validated_by uuid references auth.users(id) on delete set null,
  validated_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_manufacturer_aliases_status on public.manufacturer_aliases (validation_status);

alter table public.manufacturer_aliases enable row level security;

create table if not exists public.manufacturer_alias_sources (
  alias_id uuid not null references public.manufacturer_aliases(id) on delete cascade,
  source_id uuid not null references public.historical_sources(id) on delete restrict,
  primary key (alias_id, source_id)
);

alter table public.manufacturer_alias_sources enable row level security;

alter table public.historical_facts
  add constraint historical_facts_manufacturer_alias_fk
  foreign key (subject_manufacturer_alias_id)
  references public.manufacturer_aliases(id)
  on delete cascade;


-- ----------------------------------------------------------------------------
-- 5. lot_submissions
-- ----------------------------------------------------------------------------

create table if not exists public.lot_submissions (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references auth.users(id) on delete cascade,
  raw_marking text not null,
  suspected_manufacturer text,
  suspected_model text,
  provenance_declared text,
  comments text,
  documentary_references text,
  status text not null default 'soumise' check (status in (
    'soumise', 'en_cours_examen', 'infos_complementaires_demandees',
    'acceptee', 'refusee', 'archivee'
  )),
  duplicate_of_reference_id uuid references public.lot_reference_registry(id),
  integrated_fact_id uuid references public.historical_facts(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_lot_submissions_submitted_by on public.lot_submissions (submitted_by);
create index if not exists idx_lot_submissions_status on public.lot_submissions (status);

alter table public.lot_submissions enable row level security;


-- ----------------------------------------------------------------------------
-- 6. lot_submission_media
-- ----------------------------------------------------------------------------

create table if not exists public.lot_submission_media (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.lot_submissions(id) on delete cascade,
  media_type text not null check (media_type in ('marking_photo', 'helmet_photo')),
  storage_url text not null,
  public_id text,
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  file_size_bytes integer not null check (file_size_bytes > 0 and file_size_bytes <= 15728640),
  uploaded_at timestamptz not null default now()
);

create index if not exists idx_lot_submission_media_submission on public.lot_submission_media (submission_id);

alter table public.lot_submission_media enable row level security;


-- ----------------------------------------------------------------------------
-- 7. lot_submission_reviews (journal append-only de modération)
-- ----------------------------------------------------------------------------

-- Phase 3 : submission_id n'est PAS une clé étrangère avec cascade. C'est une
-- référence "douce" intentionnelle : le journal de modération doit survivre
-- à la suppression (purge) de la soumission d'origine. Si la FK portait
-- "on delete cascade", purger une soumission effacerait silencieusement son
-- historique de décisions — contraire à l'exigence Phase 3 "le journal ne
-- doit pas dépendre d'une suppression en cascade de lot_submission_reviews".
-- L'intégrité (une review doit correspondre à une soumission qui a existé)
-- est assurée à l'écriture par le trigger ci-dessous, pas par une FK stricte.
create table if not exists public.lot_submission_reviews (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null,
  reviewer_id uuid not null references auth.users(id),
  decision text not null check (decision in (
    'mise_en_attente', 'infos_demandees', 'acceptee', 'refusee', 'archivee'
  )),
  public_comment text,
  internal_notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_lot_submission_reviews_submission on public.lot_submission_reviews (submission_id, created_at);

alter table public.lot_submission_reviews enable row level security;

-- NOTE (Phase 4, correction documentaire) : set search_path ajouté, voir
-- note équivalente plus haut sur check_historical_fact_has_source().
create or replace function public.check_reviewer_is_admin()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if not public.is_admin(NEW.reviewer_id) then
    raise exception 'reviewer_id (%) doit être un administrateur', NEW.reviewer_id;
  end if;
  if not exists (select 1 from public.lot_submissions where id = NEW.submission_id) then
    raise exception 'submission_id (%) ne correspond à aucune soumission existante', NEW.submission_id;
  end if;
  return NEW;
end;
$$;

create trigger trg_lot_submission_reviews_admin_only
  before insert on public.lot_submission_reviews
  for each row
  execute function public.check_reviewer_is_admin();

-- Phase 3 : chaque décision de modération laisse automatiquement une trace
-- durable dans lot_change_log — structurel (trigger), pas une convention
-- applicative qui pourrait être oubliée. internal_notes n'est PAS copié
-- (minimisation des données personnelles) ; seul public_comment (déjà
-- destiné à être visible du soumetteur) est repris.
create or replace function public.record_review_in_change_log()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.lot_change_log (actor_id, action_type, target_table, target_id, after_state, justification)
  values (
    NEW.reviewer_id,
    'submission_review_recorded',
    'lot_submissions',
    NEW.submission_id,
    jsonb_build_object(
      'review_id', NEW.id,
      'submission_id', NEW.submission_id,
      'decision', NEW.decision,
      'public_comment', NEW.public_comment,
      'decided_at', NEW.created_at
    ),
    format('Décision "%s" enregistrée par l''administrateur sur la soumission %s.', NEW.decision, NEW.submission_id)
  );
  return NEW;
end;
$$;

create trigger trg_lot_submission_reviews_log
  after insert on public.lot_submission_reviews
  for each row
  execute function public.record_review_in_change_log();

-- Vue filtrée exposée au soumetteur (jamais internal_notes ni reviewer_id).
create or replace view public.lot_submission_reviews_public as
  select id, submission_id, decision, public_comment, created_at
  from public.lot_submission_reviews;


-- ----------------------------------------------------------------------------
-- 8. lot_data_versions
-- ----------------------------------------------------------------------------

create table if not exists public.lot_data_versions (
  id uuid primary key default gen_random_uuid(),
  version_label text not null unique,
  description text,
  reference_count integer not null,
  manufacturer_counts jsonb not null,
  content_checksum text not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_lot_data_versions_created_at on public.lot_data_versions (created_at);

alter table public.lot_data_versions enable row level security;


-- ----------------------------------------------------------------------------
-- 9. lot_change_log
-- ----------------------------------------------------------------------------

create table if not exists public.lot_change_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action_type text not null check (action_type in (
    'manufacturer_alias_validated', 'historical_fact_validated', 'historical_fact_rejected',
    'submission_accepted', 'submission_rejected', 'submission_info_requested',
    'reference_exception_authorized', 'source_archived',
    'admin_role_granted', 'admin_role_revoked', 'submission_purged',
    'submission_media_deleted', 'submission_review_recorded'
  )),
  target_table text not null,
  target_id uuid,
  before_state jsonb,
  after_state jsonb,
  justification text not null check (length(trim(justification)) > 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_lot_change_log_action on public.lot_change_log (action_type);
create index if not exists idx_lot_change_log_created_at on public.lot_change_log (created_at);
create index if not exists idx_lot_change_log_actor on public.lot_change_log (actor_id);

alter table public.lot_change_log enable row level security;


-- ----------------------------------------------------------------------------
-- 10. Fonction de contrôle d'intégrité (invoquée manuellement par le script
--     de migration, jamais déclenchée automatiquement en production).
-- ----------------------------------------------------------------------------

-- NOTE (Phase 4, correction documentaire) : set search_path ajouté, voir
-- note équivalente plus haut sur check_historical_fact_has_source(). Voir
-- aussi LOT_SEARCH_V5_SECURITY_WARNINGS_REVIEW.md §3.2 pour l'analyse de
-- risque sur l'exposition publique de cette fonction en RPC.
create or replace function public.check_reference_integrity(
  previous_version_label text,
  current_version_label text
)
returns table (
  metric text,
  previous_value text,
  current_value text,
  regression boolean
)
language plpgsql
set search_path = public
as $$
declare
  prev public.lot_data_versions;
  curr public.lot_data_versions;
  mfr text;
  prev_count integer;
  curr_count integer;
begin
  select * into prev from public.lot_data_versions where version_label = previous_version_label;
  select * into curr from public.lot_data_versions where version_label = current_version_label;

  if prev is null or curr is null then
    raise exception 'Version(s) introuvable(s) dans lot_data_versions';
  end if;

  metric := 'reference_count';
  previous_value := prev.reference_count::text;
  current_value := curr.reference_count::text;
  regression := curr.reference_count < prev.reference_count;
  return next;

  for mfr in select jsonb_object_keys(prev.manufacturer_counts) loop
    prev_count := (prev.manufacturer_counts ->> mfr)::integer;
    curr_count := coalesce((curr.manufacturer_counts ->> mfr)::integer, 0);
    metric := 'manufacturer:' || mfr;
    previous_value := prev_count::text;
    current_value := curr_count::text;
    regression := curr_count < prev_count;
    return next;
  end loop;
end;
$$;

-- ============================================================================
-- FIN DE LA PROPOSITION — voir LOT_SEARCH_V5_RLS_DESIGN.md pour les politiques
-- RLS complètes de chaque table, et LOT_SEARCH_V5_MIGRATION_PLAN.md pour la
-- stratégie d'application et de retour arrière.
-- ============================================================================
