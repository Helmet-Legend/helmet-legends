-- ============================================================================
-- HELMET LEGENDS — LOT SEARCH V5 — CORRECTIF DE SÉCURITÉ PRIORITAIRE
-- purge_expired_submissions() : restriction d'exécution + validation actor_id
-- ============================================================================
-- STATUT : TESTÉ INTÉGRALEMENT SUR POSTGRESQL LOCAL JETABLE (12 tests, voir
-- LOT_SEARCH_V5_SECURITY_FIX_TESTS.md). NON APPLIQUÉ SUR LE PROJET SUPABASE
-- RÉEL — en attente d'autorisation explicite.
--
-- Référence du finding corrigé : LOT_SEARCH_V5_SECURITY_WARNINGS_REVIEW.md
-- §3.3 (archive AUDIT_PHASE4_CORRECTED.zip).
--
-- Portée : cette migration NE TOUCHE QUE purge_expired_submissions(). Elle
-- ne modifie ni DATABASE_ULTIME_NORMALISEE.json, ni le moteur V4.1, ni les
-- règles de compatibilité fabricant/branche, ni aucune des 32 668
-- références, ni aucune autre fonction ou table. is_admin(uuid) n'est PAS
-- modifiée : voir §2 pour la justification testée empiriquement.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1. purge_expired_submissions() — correctif principal
-- ----------------------------------------------------------------------------

-- 1.1 Retirer l'exécution à PUBLIC (accordée implicitement par PostgreSQL à
--     la création de toute fonction, sauf révocation explicite — c'est la
--     cause racine du finding : aucune migration précédente ne l'avait
--     jamais révoquée) et explicitement à anon/authenticated.
revoke execute on function public.purge_expired_submissions(boolean, uuid) from public;
revoke execute on function public.purge_expired_submissions(boolean, uuid) from anon;
revoke execute on function public.purge_expired_submissions(boolean, uuid) from authenticated;

-- 1.2 Réserver l'exécution au seul rôle serveur privilégié.
grant execute on function public.purge_expired_submissions(boolean, uuid) to service_role;

-- 1.3 Remplacer le corps de la fonction : ajoute la validation de actor_id.
--
--     IMPORTANT — pourquoi il n'y a PAS de vérification "current_user =
--     'service_role'" dans le corps (point 8 de la demande) : cette
--     fonction est SECURITY DEFINER, ce qui change le rôle effectif utilisé
--     pour les requêtes internes (celui du créateur de la fonction), mais
--     PAS le rôle utilisé par PostgreSQL pour vérifier le droit d'EXÉCUTER
--     la fonction elle-même — cette vérification se fait AVANT l'entrée
--     dans le corps de la fonction, contre le rôle de l'appelant réel. Un
--     contrôle interne "current_user = 'service_role'" serait sans rapport
--     avec l'appelant réel une fois à l'intérieur du contexte SECURITY
--     DEFINER (current_user y reflète le propriétaire de la fonction, pas
--     l'appelant), et donnerait une fausse impression de sécurité sans
--     rien vérifier d'utile. Le REVOKE/GRANT ci-dessus (§1.1/1.2) est le
--     mécanisme correct et suffisant : PostgreSQL refuse l'appel lui-même
--     pour quiconque n'a pas le rôle service_role, avant toute exécution.
--     Vérifié empiriquement : voir LOT_SEARCH_V5_SECURITY_FIX_TESTS.md
--     tests 1 et 2.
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
  -- Validation : actor_id, s'il est fourni, doit correspondre à un
  -- administrateur réellement enregistré dans admin_users. Empêche qu'un
  -- appel attribue la purge à une identité inventée ou non vérifiée dans
  -- le journal d'audit (point 9 de la demande : actor_id ne peut pas être
  -- falsifié). Vérifié empiriquement : LOT_SEARCH_V5_SECURITY_FIX_TESTS.md
  -- test 10.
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

-- 1.4 Répéter le REVOKE/GRANT après le CREATE OR REPLACE : documente
--     explicitement l'état final attendu et sécurise le cas où cette
--     migration serait rejouée après un DROP de la fonction.
revoke execute on function public.purge_expired_submissions(boolean, uuid) from public;
revoke execute on function public.purge_expired_submissions(boolean, uuid) from anon;
revoke execute on function public.purge_expired_submissions(boolean, uuid) from authenticated;
grant execute on function public.purge_expired_submissions(boolean, uuid) to service_role;


-- ----------------------------------------------------------------------------
-- 2. is_admin(uuid) — AUCUN CHANGEMENT (décision testée et justifiée)
-- ----------------------------------------------------------------------------
--
-- La demande envisageait de révoquer l'exécution de is_admin(uuid) pour
-- PUBLIC/anon/authenticated si elle n'est pas nécessaire comme RPC public.
--
-- Investigation : aucun appel RPC direct à is_admin() n'existe dans le code
-- client (src/) — seul am_i_admin() y est appelé (src/screens/LotSearch.jsx,
-- src/screens/LotModeration.jsx). En apparence, is_admin(uuid) semblait donc
-- un candidat sûr à la révocation.
--
-- MAIS is_admin(uuid) est appelée DIRECTEMENT dans les clauses USING de
-- nombreuses politiques RLS (admin_users.au_select_admin,
-- historical_sources_write_admin, historical_facts_select_admin,
-- manufacturer_aliases.ma_write_admin, lot_submissions.ls_update_admin,
-- lot_submission_reviews.lsr_select_admin/lsr_insert_admin,
-- lot_data_versions.ldv_all_admin, lot_change_log.lcl_*_admin — soit la
-- quasi-totalité des politiques "réservées aux administrateurs" du schéma
-- V5). Ces politiques sont évaluées avec les privilèges du rôle qui exécute
-- la requête (anon/authenticated), PAS avec ceux du propriétaire de la
-- fonction (contrairement à l'intérieur du corps d'une fonction SECURITY
-- DEFINER). Retirer EXECUTE à authenticated casserait donc l'appel de
-- is_admin() PAR LA RLS ELLE-MÊME pour absolument tout utilisateur
-- authentifié — y compris les administrateurs légitimes, qui sont, au sens
-- du rôle PostgreSQL, de simples utilisateurs "authenticated" (la
-- distinction admin/non-admin est une donnée dans la table admin_users, pas
-- un rôle PostgreSQL distinct).
--
-- DÉMONTRÉ EMPIRIQUEMENT (PostgreSQL local jetable, voir
-- LOT_SEARCH_V5_SECURITY_FIX_REPORT.md §3 pour le journal complet) :
--   1. Un administrateur réel insère avec succès dans historical_sources
--      (politique historical_sources_write_admin, qui évalue is_admin()).
--   2. `revoke execute on function public.is_admin(uuid) from public, anon,
--      authenticated;`
--   3. Le MÊME administrateur tente la MÊME insertion → ERROR: permission
--      denied for function is_admin. L'administration est cassée.
--   4. `grant execute on function public.is_admin(uuid) to anon,
--      authenticated, public;` rétablit le fonctionnement.
--
-- DÉCISION : is_admin(uuid) N'EST PAS MODIFIÉE. Aucune ligne SQL n'est
-- exécutée pour cette fonction dans ce correctif. Le risque résiduel
-- (oracle d'énumération mineur, voir LOT_SEARCH_V5_SECURITY_WARNINGS_REVIEW.md
-- §3.1) reste accepté en l'état, car toute tentative de le corriger par
-- révocation de privilège casse l'administration de l'application.
--
-- Aucune instruction SQL n'est donc nécessaire ni fournie pour ce point.
