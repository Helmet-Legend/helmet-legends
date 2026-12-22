-- ============================================================================
-- HELMET LEGENDS — LOT SEARCH V5 — RETOUR ARRIÈRE DU CORRECTIF DE SÉCURITÉ
-- ============================================================================
-- Annule exactement LOT_SEARCH_V5_SECURITY_FIX.sql, et seulement cela :
-- restaure purge_expired_submissions() dans son état D'AVANT CORRECTIF
-- (exécutable par PUBLIC/anon/authenticated, sans validation actor_id).
--
-- ATTENTION : restaurer cet état revient à réintroduire le finding de
-- sécurité documenté dans LOT_SEARCH_V5_SECURITY_WARNINGS_REVIEW.md §3.3.
-- Ce script n'est fourni que pour permettre un retour arrière technique
-- complet si le correctif devait être annulé pour une raison opérationnelle
-- (ex. incompatibilité imprévue découverte après application réelle) — il
-- ne doit jamais être exécuté sans une décision explicite et documentée,
-- et ne doit normalement jamais être nécessaire puisque le correctif a été
-- testé intégralement avant toute proposition d'application.
--
-- NON EXÉCUTÉ CONTRE LE PROJET SUPABASE RÉEL — ni ce script, ni le
-- correctif qu'il annule.
-- ============================================================================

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
      action := format('DRY-RUN : purge éligible (%s média(s) associé(s), à retirer de Cloudinary avant suppression SQL)', media_count);
    else
      if media_count > 0 then
        insert into public.lot_change_log (actor_id, action_type, target_table, target_id, before_state, justification)
        select
          actor_id,
          'submission_media_deleted',
          'lot_submission_media',
          m.id,
          jsonb_build_object('submission_id', rec.id, 'media_type', m.media_type, 'public_id', m.public_id),
          format('Média supprimé dans le cadre de la purge de la soumission %s (statut "%s" expiré).', rec.id, rec.status)
        from public.lot_submission_media m
        where m.submission_id = rec.id;
      end if;

      insert into public.lot_change_log (actor_id, action_type, target_table, target_id, before_state, justification)
      values (
        actor_id,
        'submission_purged',
        'lot_submissions',
        rec.id,
        jsonb_build_object('status', rec.status, 'updated_at', rec.updated_at, 'media_count', media_count),
        format('Purge automatique — statut "%s" expiré depuis %s mois (politique : refusée=12 mois, archivée=24 mois).', rec.status, round(rec.age_months, 1))
      );

      delete from public.lot_submissions where id = rec.id;

      action := format('SUPPRIMÉ (%s média(s) — purge Cloudinary à confirmer séparément par l''appelant)', media_count);
    end if;

    return next;
  end loop;
end;
$$;

-- Restaure les privilèges d'avant correctif (y compris PUBLIC — c'était
-- l'état réel constaté en production au moment de l'audit).
grant execute on function public.purge_expired_submissions(boolean, uuid) to public;
grant execute on function public.purge_expired_submissions(boolean, uuid) to anon;
grant execute on function public.purge_expired_submissions(boolean, uuid) to authenticated;

-- ============================================================================
-- VÉRIFICATION POST-ROLLBACK :
-- select has_function_privilege('anon', 'public.purge_expired_submissions(boolean, uuid)', 'EXECUTE');
-- -- Attendu après ce rollback : true (état d'avant correctif restauré)
-- ============================================================================
