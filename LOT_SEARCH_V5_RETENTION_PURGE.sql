-- ============================================================================
-- HELMET LEGENDS — LOT SEARCH V5 — POLITIQUE DE RÉTENTION ET PURGE CONTRÔLÉE
-- ============================================================================
-- Politique validée (arbitrage Phase 1 → Phase 2) :
--   - Soumissions acceptées        : conservation durable (règles de publication)
--   - Soumissions refusées         : purge après 12 mois
--   - Soumissions archivées        : purge après 24 mois
--   - Soumissions en attente       : conservation jusqu'à traitement (jamais purgées automatiquement)
--   - Journal de modération        : conservation durable, minimisation des données personnelles
--
-- La purge NE DOIT JAMAIS toucher :
--   - DATABASE_ULTIME_NORMALISEE.json (le référentiel officiel)
--   - lot_reference_registry, historical_sources, historical_facts, manufacturer_aliases
--   - lot_data_versions, lot_change_log (journaux d'audit)
--
-- Phase 3 : lot_submission_reviews n'est plus liée par une clé étrangère en
-- cascade à lot_submissions (voir LOT_SEARCH_V5_SQL_PROPOSAL.sql §7, mis à
-- jour). Les lignes de review d'une soumission purgée SURVIVENT donc à sa
-- suppression — elles deviennent des enregistrements autonomes, pointant
-- par valeur vers un submission_id qui n'existe plus dans lot_submissions,
-- ce qui est le comportement voulu pour un journal d'audit permanent.
--
-- Ce script N'EST PAS exécuté automatiquement. Aucun cron n'est activé par
-- ce fichier. **La purge automatique n'est PAS activée en production
-- pendant la Phase 3**, conformément à l'autorisation Phase 3 §1 et §9 —
-- cette fonction reste disponible pour un déclenchement manuel futur,
-- jamais planifiée.
--
-- CORRECTIF DE SÉCURITÉ (Phase 4, suite à audit) : cette fonction était
-- déclarée SECURITY DEFINER avec EXECUTE accordé à PUBLIC (donc à anon et
-- authenticated, par défaut PostgreSQL à la création de toute fonction,
-- jamais révoqué explicitement) et SANS AUCUNE vérification d'identité
-- interne — un appelant non authentifié pouvait déclencher une purge
-- réelle en contournant la RLS. Corrigé ci-dessous : EXECUTE restreint au
-- seul service_role, et actor_id validé contre admin_users. Détail complet
-- de l'analyse et de la correction : voir LOT_SEARCH_V5_SECURITY_FIX_REPORT.md
-- et LOT_SEARCH_V5_SECURITY_FIX.sql. **Ce fichier reflète la version
-- corrigée à appliquer ; il n'a PAS encore été appliqué en production à ce
-- stade — seule la version testée sur PostgreSQL local jetable l'intègre.**
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1. Fonction de purge — dry-run par défaut (ne supprime rien tant que
--    dry_run = true), journalise systématiquement ce qu'elle a trouvé ou fait.
-- ----------------------------------------------------------------------------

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
  -- CORRECTIF (Phase 4) : actor_id, s'il est fourni, doit correspondre à un
  -- administrateur réellement enregistré. Empêche qu'un appel attribue la
  -- purge à une identité inventée ou non vérifiée dans le journal d'audit,
  -- même émis par un rôle par ailleurs légitime.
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
      -- Trace de la suppression des médias, SÉPARÉMENT de la trace de
      -- purge de la soumission (exigence Phase 3 : "tracer séparément les
      -- suppressions de médias").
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

      -- Trace avant suppression — avant_state complet pour audit.
      insert into public.lot_change_log (actor_id, action_type, target_table, target_id, before_state, justification)
      values (
        actor_id,
        'submission_purged',
        'lot_submissions',
        rec.id,
        jsonb_build_object('status', rec.status, 'updated_at', rec.updated_at, 'media_count', media_count),
        format('Purge automatique — statut "%s" expiré depuis %s mois (politique : refusée=12 mois, archivée=24 mois).', rec.status, round(rec.age_months, 1))
      );

      -- Suppression SQL. La suppression Cloudinary (public_id) doit être
      -- effectuée par l'appelant (Edge Function) AVANT cet appel en mode
      -- dry_run=false, en lisant lot_submission_media au préalable — cette
      -- fonction SQL ne fait aucun appel réseau externe. lot_submission_media
      -- est supprimé en cascade (prévu), lot_submission_reviews NE l'est PAS
      -- (voir note en tête de fichier) : les décisions de modération
      -- survivent à la purge.
      delete from public.lot_submissions where id = rec.id; -- cascade sur lot_submission_media uniquement

      action := format('SUPPRIMÉ (%s média(s) — purge Cloudinary à confirmer séparément par l''appelant)', media_count);
    end if;

    return next;
  end loop;
end;
$$;

-- CORRECTIF (Phase 4) : retire l'exécution à PUBLIC (accordée implicitement
-- par PostgreSQL à la création, jamais révoquée jusqu'ici — cause racine du
-- finding) et explicitement à anon/authenticated ; la réserve au seul rôle
-- serveur privilégié. Aucun contrôle interne "current_user = 'service_role'"
-- n'est ajouté : une fonction SECURITY DEFINER change le rôle effectif des
-- requêtes internes (celui du créateur), pas le rôle vérifié par PostgreSQL
-- pour autoriser l'appel lui-même — cette vérification a lieu AVANT l'entrée
-- dans le corps de la fonction, contre le rôle de l'appelant réel. Le
-- REVOKE/GRANT est donc le mécanisme correct et suffisant.
revoke execute on function public.purge_expired_submissions(boolean, uuid) from public;
revoke execute on function public.purge_expired_submissions(boolean, uuid) from anon;
revoke execute on function public.purge_expired_submissions(boolean, uuid) from authenticated;
grant execute on function public.purge_expired_submissions(boolean, uuid) to service_role;

-- Remarque : action_type 'submission_purged' doit être ajouté à la
-- contrainte CHECK de lot_change_log (voir §3 du script d'initialisation
-- administrateur, même remarque pour 'admin_role_granted'/'admin_role_revoked'
-- — à consolider dans une seule migration de mise à jour de contrainte en
-- Phase 2 réelle).


-- ----------------------------------------------------------------------------
-- 2. Résolution de l'arbitrage Phase 3 (point ouvert en Phase 2 — RÉSOLU)
--
--    lot_submission_reviews n'est plus liée par une FK en cascade à
--    lot_submissions (LOT_SEARCH_V5_SQL_PROPOSAL.sql §7). Chaque ligne de
--    review garde donc TOUS ses champs intacts après la purge de la
--    soumission d'origine (submission_id, decision, created_at,
--    public_comment, reviewer_id) — c'est le journal lui-même qui est
--    durable, pas seulement un résumé dans lot_change_log. Le trigger
--    `trg_lot_submission_reviews_log` (SQL_PROPOSAL §7) copie en plus un
--    résumé minimal (sans internal_notes, qui peut contenir des
--    observations personnelles sur le contributeur) dans lot_change_log
--    à chaque décision — deux traces indépendantes et redondantes de la
--    même information durable, l'une riche (lot_submission_reviews),
--    l'autre minimisée et centralisée (lot_change_log).
--
--    internal_notes (réservé aux administrateurs, jamais exposé au
--    contributeur) N'EST PAS minimisé a posteriori par ce script : il
--    reste dans lot_submission_reviews, protégé par RLS (lecture admin
--    uniquement) et par l'absence de toute politique update/delete sur
--    cette table — aucune modification ordinaire n'est possible une fois
--    une décision enregistrée.
-- ----------------------------------------------------------------------------


-- ----------------------------------------------------------------------------
-- 3. Mode d'exécution prévu (non activé)
-- ----------------------------------------------------------------------------
-- Appel en lecture seule (vérification) :
--   select * from public.purge_expired_submissions(true, null);
--
-- Appel réel (après confirmation administrative explicite, et purge
-- Cloudinary préalable des médias listés par l'appel dry-run) :
--   select * from public.purge_expired_submissions(false, '<ADMIN_UUID>');
--
-- Aucune tâche planifiée (pg_cron ou équivalent) n'est créée par ce script.
-- La purge reste une action manuelle déclenchée par un administrateur tant
-- qu'elle n'a pas été testée et validée en conditions réelles (Phase 2 ne
-- fait que la concevoir et la tester hors production).
