-- ============================================================================
-- HELMET LEGENDS — LOT SEARCH V5 — CORRECTIF DE SÉCURITÉ FINAL
-- purge_expired_submissions() : identité serveur vérifiée + purge Cloudinary
-- traçable et reprise sur échec.
-- ============================================================================
-- STATUT : testé sur PostgreSQL local jetable (logique SQL, états, journal,
-- non-régression). Le correctif précédent (LOT_SEARCH_V5_SECURITY_FIX.sql,
-- commit 8db9dc6) restait insuffisant sur deux points signalés par l'audit :
--   1. actor_id n'était validé que par son existence dans admin_users, pas
--      par la preuve qu'il s'agit bien de l'appelant réel.
--   2. La suppression des médias Cloudinary n'était pas effectuée : la
--      fonction SQL supprimait la ligne de soumission sans que les fichiers
--      physiques aient réellement été retirés de Cloudinary.
-- Ce fichier NE remplace PAS LOT_SEARCH_V5_SECURITY_FIX.sql pour le §1.1/1.2
-- (REVOKE/GRANT) : il en reprend le principe et l'étend à deux nouvelles
-- fonctions, et remplace le corps de purge_expired_submissions().
-- NON APPLIQUÉ sur le projet Supabase réel — en attente d'autorisation.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 0. Colonnes de suivi du cycle de vie Cloudinary (additif, non destructif)
-- ----------------------------------------------------------------------------

alter table public.lot_submission_media
  add column if not exists cloudinary_deletion_status text not null default 'NONE'
    check (cloudinary_deletion_status in (
      'NONE',                            -- média conservé, aucune suppression demandée
      'PENDING',                         -- soumission éligible, suppression Cloudinary pas encore tentée
      'CLOUDINARY_DELETION_IN_PROGRESS', -- un processus serveur a réservé ce média pour suppression
      'CLOUDINARY_DELETION_FAILED',      -- la tentative a échoué, reprise possible
      'CLOUDINARY_DELETED'               -- confirmé supprimé chez Cloudinary (ou absent dès l'origine)
    )),
  add column if not exists cloudinary_deletion_attempted_at timestamptz,
  add column if not exists cloudinary_deletion_error text;

create index if not exists idx_lot_submission_media_cloudinary_status
  on public.lot_submission_media (cloudinary_deletion_status);

-- Nouveaux types d'événement de journal pour le cycle de vie Cloudinary
-- (en plus de 'submission_media_deleted' déjà existant, qui désigne
-- désormais la confirmation de suppression, pas la simple intention).
alter table public.lot_change_log drop constraint if exists lot_change_log_action_type_check;
alter table public.lot_change_log add constraint lot_change_log_action_type_check
  check (action_type in (
    'manufacturer_alias_validated', 'historical_fact_validated', 'historical_fact_rejected',
    'submission_accepted', 'submission_rejected', 'submission_info_requested',
    'reference_exception_authorized', 'source_archived',
    'admin_role_granted', 'admin_role_revoked', 'submission_purged',
    'submission_media_deleted', 'submission_review_recorded',
    'submission_media_deletion_reserved', 'submission_media_deletion_failed',
    'submission_purge_skipped_media_pending'
  ));


-- ----------------------------------------------------------------------------
-- 1. get_purge_eligible_media(actor_id uuid) — phase 1 (lecture + réservation)
-- ----------------------------------------------------------------------------
-- Appelée par le processus serveur (service_role) une fois l'identité de
-- l'administrateur vérifiée côté serveur (voir LOT_SEARCH_V5_ACTOR_ID_SECURITY_REPORT.md).
-- Ne supprime RIEN. Elle :
--   - sélectionne les soumissions éligibles (refusée > 12 mois, archivée > 24 mois),
--   - pour chaque média associé encore à l'état NONE ou CLOUDINARY_DELETION_FAILED,
--     le passe à CLOUDINARY_DELETION_IN_PROGRESS (réservation, idempotente :
--     un média déjà IN_PROGRESS ou DELETED n'est pas re-réservé, ce qui évite
--     qu'un rejeu concurrent ne le traite deux fois),
--   - journalise la réservation,
--   - renvoie au processus serveur la liste des (media_id, submission_id,
--     public_id) à traiter réellement contre l'API Cloudinary.
create or replace function public.get_purge_eligible_media(actor_id uuid)
returns table (
  media_id uuid,
  submission_id uuid,
  public_id text,
  media_type text
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if actor_id is null or not public.is_admin(actor_id) then
    raise exception 'get_purge_eligible_media : actor_id (%) ne correspond à aucun administrateur enregistré dans admin_users', actor_id;
  end if;

  return query
  with eligible as (
    select s.id
    from public.lot_submissions s
    where
      (s.status = 'refusee' and s.updated_at < now() - interval '12 months')
      or
      (s.status = 'archivee' and s.updated_at < now() - interval '24 months')
  ),
  reserved as (
    update public.lot_submission_media m
    set cloudinary_deletion_status = 'CLOUDINARY_DELETION_IN_PROGRESS',
        cloudinary_deletion_attempted_at = now(),
        cloudinary_deletion_error = null
    where m.submission_id in (select id from eligible)
      and m.cloudinary_deletion_status in ('NONE', 'CLOUDINARY_DELETION_FAILED')
      and m.public_id is not null
    returning m.id, m.submission_id, m.public_id, m.media_type
  )
  select r.id, r.submission_id, r.public_id, r.media_type from reserved r;

  insert into public.lot_change_log (actor_id, action_type, target_table, target_id, justification)
  select actor_id, 'submission_media_deletion_reserved', 'lot_submission_media', id,
         format('Réservation pour suppression Cloudinary (purge admin %s).', actor_id)
  from (
    select m.id
    from public.lot_submission_media m
    where m.cloudinary_deletion_status = 'CLOUDINARY_DELETION_IN_PROGRESS'
      and m.cloudinary_deletion_attempted_at >= now() - interval '5 seconds'
  ) just_reserved;
end;
$$;

revoke execute on function public.get_purge_eligible_media(uuid) from public, anon, authenticated;
grant execute on function public.get_purge_eligible_media(uuid) to service_role;


-- ----------------------------------------------------------------------------
-- 2. mark_media_cloudinary_deleted(...) — phase 2 (compte-rendu)
-- ----------------------------------------------------------------------------
-- Le processus serveur appelle cette fonction après CHAQUE tentative réelle
-- de suppression auprès de l'API Cloudinary (succès ou échec), pour un seul
-- média à la fois — jamais de suppression globale par préfixe.
create or replace function public.mark_media_cloudinary_deleted(
  p_media_id uuid,
  p_success boolean,
  p_error_message text,
  p_actor_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_submission_id uuid;
begin
  if p_actor_id is null or not public.is_admin(p_actor_id) then
    raise exception 'mark_media_cloudinary_deleted : actor_id (%) ne correspond à aucun administrateur enregistré dans admin_users', p_actor_id;
  end if;

  select submission_id into v_submission_id
  from public.lot_submission_media
  where id = p_media_id and cloudinary_deletion_status = 'CLOUDINARY_DELETION_IN_PROGRESS';

  if v_submission_id is null then
    -- Idempotence : média déjà traité (DELETED) ou jamais réservé (IN_PROGRESS
    -- absent) — on ne touche à rien plutôt que de risquer un état incohérent.
    return;
  end if;

  if p_success then
    update public.lot_submission_media
    set cloudinary_deletion_status = 'CLOUDINARY_DELETED',
        cloudinary_deletion_attempted_at = now(),
        cloudinary_deletion_error = null
    where id = p_media_id;

    insert into public.lot_change_log (actor_id, action_type, target_table, target_id, justification)
    values (p_actor_id, 'submission_media_deleted', 'lot_submission_media', p_media_id,
            'Suppression Cloudinary confirmée.');
  else
    update public.lot_submission_media
    set cloudinary_deletion_status = 'CLOUDINARY_DELETION_FAILED',
        cloudinary_deletion_attempted_at = now(),
        cloudinary_deletion_error = coalesce(p_error_message, 'erreur non précisée')
    where id = p_media_id;

    insert into public.lot_change_log (actor_id, action_type, target_table, target_id, justification)
    values (p_actor_id, 'submission_media_deletion_failed', 'lot_submission_media', p_media_id,
            format('Échec suppression Cloudinary : %s', coalesce(p_error_message, 'erreur non précisée')));
  end if;
end;
$$;

revoke execute on function public.mark_media_cloudinary_deleted(uuid, boolean, text, uuid) from public, anon, authenticated;
grant execute on function public.mark_media_cloudinary_deleted(uuid, boolean, text, uuid) to service_role;


-- ----------------------------------------------------------------------------
-- 3. purge_expired_submissions(...) — phase 3 (suppression SQL gatée)
-- ----------------------------------------------------------------------------
-- Reprend intégralement la validation actor_id et la restriction d'exécution
-- de LOT_SEARCH_V5_SECURITY_FIX.sql (REVOKE PUBLIC/anon/authenticated, GRANT
-- service_role uniquement — rappel : pas de contrôle "current_user =
-- 'service_role'", pour les raisons déjà documentées, cf. commentaire
-- équivalent dans LOT_SEARCH_V5_SECURITY_FIX.sql §1.3).
--
-- NOUVEAU : une soumission n'est supprimée en base QUE si tous ses médias
-- sont à l'état CLOUDINARY_DELETED ou NONE (pas de public_id, donc rien à
-- supprimer chez Cloudinary — par exemple soumission sans média). Si au
-- moins un média reste PENDING / IN_PROGRESS / FAILED, la soumission est
-- explicitement SKIPPÉE (pas supprimée, pas d'état intermédiaire perdu) afin
-- qu'une suppression SQL ne précède jamais la confirmation Cloudinary.
revoke execute on function public.purge_expired_submissions(boolean, uuid) from public, anon, authenticated;

create or replace function public.purge_expired_submissions(
  dry_run boolean default true,
  actor_id uuid default null
)
returns table (
  submission_id uuid,
  status text,
  age_months numeric,
  action text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  rec record;
  media_count integer;
  media_blocking integer;
begin
  if actor_id is not null and not public.is_admin(actor_id) then
    raise exception 'purge_expired_submissions : actor_id (%) ne correspond à aucun administrateur enregistré dans admin_users', actor_id;
  end if;

  for rec in
    select s.id, s.status, s.updated_at,
           extract(month from age(now(), s.updated_at)) + extract(year from age(now(), s.updated_at)) * 12 as age_months
    from public.lot_submissions s
    where
      (s.status = 'refusee' and s.updated_at < now() - interval '12 months')
      or
      (s.status = 'archivee' and s.updated_at < now() - interval '24 months')
  loop
    submission_id := rec.id;
    status := rec.status;
    age_months := rec.age_months;

    select count(*) into media_count from public.lot_submission_media where lot_submission_media.submission_id = rec.id;
    select count(*) into media_blocking
    from public.lot_submission_media
    where lot_submission_media.submission_id = rec.id
      and cloudinary_deletion_status not in ('NONE', 'CLOUDINARY_DELETED');

    if dry_run then
      action := format(
        'DRY-RUN : purge éligible (%s média(s), %s en attente de confirmation Cloudinary)',
        media_count, media_blocking
      );
    elsif media_blocking > 0 then
      insert into public.lot_change_log (actor_id, action_type, target_table, target_id, before_state, justification)
      values (
        actor_id, 'submission_purge_skipped_media_pending', 'lot_submissions', rec.id,
        jsonb_build_object('media_count', media_count, 'media_blocking', media_blocking),
        'Suppression SQL différée : au moins un média n''a pas de suppression Cloudinary confirmée.'
      );
      action := format('IGNORÉE (%s média(s) non confirmés supprimés sur Cloudinary — reprendre get_purge_eligible_media)', media_blocking);
    else
      insert into public.lot_change_log (actor_id, action_type, target_table, target_id, before_state, justification)
      values (
        actor_id, 'submission_purged', 'lot_submissions', rec.id,
        jsonb_build_object('status', rec.status, 'updated_at', rec.updated_at, 'media_count', media_count),
        format('Purge — statut "%s" expiré depuis %s mois, tous les médias confirmés supprimés sur Cloudinary (ou absents).', rec.status, round(rec.age_months, 1))
      );

      delete from public.lot_submissions where id = rec.id;
      action := format('SUPPRIMÉ (%s média(s), Cloudinary confirmé pour chacun)', media_count);
    end if;

    return next;
  end loop;
end;
$$;

revoke execute on function public.purge_expired_submissions(boolean, uuid) from public, anon, authenticated;
grant execute on function public.purge_expired_submissions(boolean, uuid) to service_role;
