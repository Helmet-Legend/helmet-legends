-- ============================================================================
-- HELMET LEGENDS — LOT SEARCH V5 — RETOUR ARRIÈRE SÉCURISÉ
-- Annule LOT_SEARCH_V5_SECURITY_FIX_FINAL.sql SANS JAMAIS réintroduire la
-- vulnérabilité initiale (contrairement à LOT_SEARCH_V5_SECURITY_ROLLBACK.sql
-- du premier correctif, qui rouvrait l'exécution à PUBLIC/anon/authenticated
-- — CE SCRIPT NE DOIT PLUS ÊTRE UTILISÉ).
--
-- Ce script revient au comportement fonctionnel de
-- LOT_SEARCH_V5_RETENTION_PURGE.sql (une seule fonction, sans cycle de vie
-- Cloudinary ni réservation de médias) MAIS conserve impérativement :
--   - REVOKE EXECUTE sur purge_expired_submissions pour PUBLIC/anon/authenticated
--   - GRANT EXECUTE uniquement à service_role
-- Les nouvelles fonctions get_purge_eligible_media / mark_media_cloudinary_deleted
-- et les colonnes de suivi Cloudinary sont retirées (elles n'existaient pas
-- avant ce correctif), mais aucune ligne de GRANT à anon/authenticated n'est
-- jamais émise, pour aucune fonction de purge.
-- ============================================================================

revoke execute on function public.get_purge_eligible_media(uuid) from public, anon, authenticated, service_role;
drop function if exists public.get_purge_eligible_media(uuid);

revoke execute on function public.mark_media_cloudinary_deleted(uuid, boolean, text, uuid, uuid) from public, anon, authenticated, service_role;
drop function if exists public.mark_media_cloudinary_deleted(uuid, boolean, text, uuid, uuid);

alter table public.lot_change_log drop constraint if exists lot_change_log_action_type_check;
alter table public.lot_change_log add constraint lot_change_log_action_type_check
  check (action_type in (
    'manufacturer_alias_validated', 'historical_fact_validated', 'historical_fact_rejected',
    'submission_accepted', 'submission_rejected', 'submission_info_requested',
    'reference_exception_authorized', 'source_archived',
    'admin_role_granted', 'admin_role_revoked', 'submission_purged',
    'submission_media_deleted', 'submission_review_recorded'
  ));

alter table public.lot_submission_media drop column if exists cloudinary_deletion_status;
alter table public.lot_submission_media drop column if exists cloudinary_deletion_attempted_at;
alter table public.lot_submission_media drop column if exists cloudinary_deletion_error;
alter table public.lot_submission_media drop column if exists cloudinary_reservation_token;
alter table public.lot_submission_media drop column if exists cloudinary_reservation_expires_at;
alter table public.lot_submission_media drop column if exists cloudinary_deletion_attempts;

-- Restaure la version du corps de purge_expired_submissions issue du premier
-- correctif (LOT_SEARCH_V5_SECURITY_FIX.sql) : validation actor_id simple,
-- SANS gating Cloudinary. Les droits restrictifs sont réaffirmés explicitement
-- juste après, qu'ils aient ou non été modifiés par un GRANT intermédiaire.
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

    if dry_run then
      action := format('DRY-RUN : purge éligible (%s média(s) associé(s))', media_count);
    else
      if media_count > 0 then
        insert into public.lot_change_log (actor_id, action_type, target_table, target_id, before_state, justification)
        select actor_id, 'submission_media_deleted', 'lot_submission_media', m.id,
               jsonb_build_object('submission_id', rec.id, 'media_type', m.media_type, 'public_id', m.public_id),
               format('Média supprimé dans le cadre de la purge de la soumission %s.', rec.id)
        from public.lot_submission_media m where m.submission_id = rec.id;
      end if;

      insert into public.lot_change_log (actor_id, action_type, target_table, target_id, before_state, justification)
      values (actor_id, 'submission_purged', 'lot_submissions', rec.id,
              jsonb_build_object('status', rec.status, 'updated_at', rec.updated_at, 'media_count', media_count),
              format('Purge — statut "%s" expiré depuis %s mois.', rec.status, round(rec.age_months, 1)));

      delete from public.lot_submissions where id = rec.id;
      action := format('SUPPRIMÉ (%s média(s))', media_count);
    end if;

    return next;
  end loop;
end;
$$;

revoke execute on function public.purge_expired_submissions(boolean, uuid) from public, anon, authenticated;
grant execute on function public.purge_expired_submissions(boolean, uuid) to service_role;

-- Vérification obligatoire après exécution de ce rollback (jamais commentée
-- ni ignorée) : les trois lignes suivantes doivent renvoyer respectivement
-- false, false, true.
select
  has_function_privilege('anon', 'public.purge_expired_submissions(boolean, uuid)', 'EXECUTE') as doit_etre_false_anon,
  has_function_privilege('authenticated', 'public.purge_expired_submissions(boolean, uuid)', 'EXECUTE') as doit_etre_false_authenticated,
  has_function_privilege('service_role', 'public.purge_expired_submissions(boolean, uuid)', 'EXECUTE') as doit_etre_true_service_role;
