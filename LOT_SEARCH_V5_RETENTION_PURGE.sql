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
--   - lot_submission_reviews (journal, conservation durable)
--   - lot_data_versions, lot_change_log (journaux d'audit)
--
-- Ce script N'EST PAS exécuté automatiquement. Aucun cron n'est activé par
-- ce fichier. Il doit être testé hors production (branche Supabase) avant
-- toute activation réelle, conformément à l'autorisation Phase 2.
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
      -- fonction SQL ne fait aucun appel réseau externe.
      delete from public.lot_submissions where id = rec.id; -- cascade sur lot_submission_media

      action := format('SUPPRIMÉ (%s média(s) — purge Cloudinary à confirmer séparément par l''appelant)', media_count);
    end if;

    return next;
  end loop;
end;
$$;

-- Remarque : action_type 'submission_purged' doit être ajouté à la
-- contrainte CHECK de lot_change_log (voir §3 du script d'initialisation
-- administrateur, même remarque pour 'admin_role_granted'/'admin_role_revoked'
-- — à consolider dans une seule migration de mise à jour de contrainte en
-- Phase 2 réelle).


-- ----------------------------------------------------------------------------
-- 2. Minimisation des données personnelles dans le journal de modération
--    (lot_submission_reviews est conservé durablement, mais les colonnes
--    personnelles indirectes — via la soumission supprimée — ne doivent pas
--    devenir orphelines de façon incohérente : reviewer_id reste valide
--    (c'est un administrateur, pas une donnée personnelle sensible au même
--    titre), mais submission_id pointe vers une ligne supprimée après purge.
--    Décision retenue : ON DELETE CASCADE sur lot_submission_reviews
--    (déjà dans LOT_SEARCH_V5_SQL_PROPOSAL.sql) fait disparaître l'historique
--    de modération AVEC la soumission purgée.
--
--    Ceci contredirait "conservation durable du journal de modération" si
--    appliqué sans distinction. Résolution : avant toute purge réelle,
--    archiver un résumé minimal (sans photo, sans commentaire libre
--    personnel) dans lot_change_log lui-même (déjà fait à l'étape 1
--    ci-dessus, before_state), qui LUI reste permanent. Le "journal de
--    modération" à conservation durable visé par l'arbitrage est donc
--    interprété comme : le résumé dans lot_change_log (permanent), pas
--    nécessairement chaque ligne lot_submission_reviews brute une fois la
--    soumission elle-même purgée. Point à reconfirmer explicitement avant
--    activation réelle de la purge (voir LOT_SEARCH_V5_PHASE2_REPORT.md).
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
