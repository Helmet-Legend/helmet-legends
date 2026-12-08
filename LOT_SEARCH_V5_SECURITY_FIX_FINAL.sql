-- ============================================================================
-- HELMET LEGENDS — LOT SEARCH V5 — CORRECTIF DE SÉCURITÉ FINAL (clôture)
-- purge_expired_submissions() : identité serveur vérifiée + purge Cloudinary
-- traçable, reprise sur échec ET sur interruption, sans double traitement.
-- ============================================================================
-- STATUT : testé sur PostgreSQL local jetable. Historique des corrections :
--   - commit 8db9dc6 : actor_id validé seulement par son existence dans
--     admin_users, pas par la preuve qu'il s'agit de l'appelant réel.
--   - commit ab69842 : ajout du cycle de vie Cloudinary (NONE/PENDING/
--     IN_PROGRESS/FAILED/DELETED), mais trois défauts restants signalés par
--     l'audit de clôture :
--       1. une réservation IN_PROGRESS interrompue (panne, timeout) restait
--          bloquée indéfiniment, jamais reprise ;
--       2. aucune expiration de réservation ⇒ deux appels concurrents
--          auraient pu tenter de traiter le même média deux fois (le filtre
--          "in ('NONE','CLOUDINARY_DELETION_FAILED')" n'empêchait pas deux
--          transactions concurrentes de lire la même ligne avant que l'une
--          des deux n'ait validé son UPDATE) ;
--       3. le journal de réservation ("submission_media_deletion_reserved")
--          était alimenté par une re-sélection sur fenêtre de temps
--          ("attempted_at >= now() - interval '5 seconds'"), qui pouvait
--          capturer les réservations d'un AUTRE appel concurrent survenu
--          dans la même fenêtre — journal potentiellement inexact.
-- Ce fichier corrige ces trois points (§1) et ne modifie plus seulement le
-- corps mais aussi la signature de get_purge_eligible_media (ajout d'un
-- jeton de réservation) et de mark_media_cloudinary_deleted (vérification
-- de ce jeton). Voir LOT_SEARCH_V5_SECURITY_FIX_CLOSURE_REPORT.md.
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
  add column if not exists cloudinary_deletion_error text,
  -- Jeton de l'appel qui détient la réservation en cours (permet à
  -- mark_media_cloudinary_deleted de vérifier qu'il referme bien SA PROPRE
  -- réservation, pas celle d'un appel concurrent qui aurait repris le média
  -- après expiration).
  add column if not exists cloudinary_reservation_token uuid,
  -- Délai de bail documenté : 10 minutes. Choisi largement au-dessus du
  -- temps d'un appel Cloudinary normal (quelques secondes), pour ne pas
  -- reprendre une réservation encore légitimement en cours ; suffisamment
  -- court pour qu'une interruption réelle (panne, crash, timeout réseau)
  -- ne bloque pas un média plus de 10 minutes avant reprise automatique.
  add column if not exists cloudinary_reservation_expires_at timestamptz,
  -- Historique des tentatives : incrémenté à chaque réservation, jamais
  -- remis à zéro. Combiné à lot_change_log (qui conserve CHAQUE échec, pas
  -- seulement le dernier), donne l'historique complet des tentatives.
  add column if not exists cloudinary_deletion_attempts integer not null default 0;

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
-- drop obligatoire : la forme précédente (sans colonne reservation_token en
-- retour) n'est pas remplaçable par un simple CREATE OR REPLACE (changement
-- de signature de sortie).
drop function if exists public.get_purge_eligible_media(uuid);

-- Signature étendue : renvoie désormais aussi reservation_token (uuid généré
-- par CET appel), que le processus serveur doit reporter tel quel à
-- mark_media_cloudinary_deleted. Une réservation IN_PROGRESS dont le bail
-- (cloudinary_reservation_expires_at) est expiré est de nouveau éligible à
-- la réservation — c'est le mécanisme de reprise après interruption.
create or replace function public.get_purge_eligible_media(actor_id uuid)
returns table (
  media_id uuid,
  submission_id uuid,
  public_id text,
  media_type text,
  reservation_token uuid
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_token uuid := gen_random_uuid();
  v_reserved_ids uuid[];
begin
  if actor_id is null or not public.is_admin(actor_id) then
    raise exception 'get_purge_eligible_media : actor_id (%) ne correspond à aucun administrateur enregistré dans admin_users', actor_id;
  end if;

  -- Verrouillage explicite (FOR UPDATE SKIP LOCKED) : si un appel concurrent
  -- (autre administrateur, autre instance du processus serveur) détient déjà
  -- un verrou de ligne sur un média candidat (parce qu'il est au milieu de
  -- sa propre réservation), cette transaction l'ignore silencieusement
  -- plutôt que d'attendre ou de le traiter en double. C'est la garantie
  -- qu'un même média n'est jamais réservé par deux appels à la fois.
  with eligible as (
    select s.id
    from public.lot_submissions s
    where
      (s.status = 'refusee' and s.updated_at < now() - interval '12 months')
      or
      (s.status = 'archivee' and s.updated_at < now() - interval '24 months')
  ),
  candidates as (
    select m.id
    from public.lot_submission_media m
    where m.submission_id in (select id from eligible)
      and m.public_id is not null
      and (
        m.cloudinary_deletion_status in ('NONE', 'CLOUDINARY_DELETION_FAILED')
        or (
          m.cloudinary_deletion_status = 'CLOUDINARY_DELETION_IN_PROGRESS'
          and m.cloudinary_reservation_expires_at < now()
        )
      )
    for update skip locked
  ),
  reserved as (
    update public.lot_submission_media m
    set cloudinary_deletion_status = 'CLOUDINARY_DELETION_IN_PROGRESS',
        cloudinary_deletion_attempted_at = now(),
        cloudinary_deletion_error = null,
        cloudinary_reservation_token = v_token,
        cloudinary_reservation_expires_at = now() + interval '10 minutes',
        cloudinary_deletion_attempts = m.cloudinary_deletion_attempts + 1
    from candidates c
    where m.id = c.id
    returning m.id
  )
  select array_agg(id) into v_reserved_ids from reserved;

  if v_reserved_ids is null then
    return;
  end if;

  -- Journal alimenté EXCLUSIVEMENT à partir des identifiants effectivement
  -- réservés par CET appel (v_reserved_ids), jamais par une fenêtre de
  -- temps — élimine le risque de capturer la réservation d'un appel
  -- concurrent survenu dans le même intervalle.
  insert into public.lot_change_log (actor_id, action_type, target_table, target_id, justification)
  select actor_id, 'submission_media_deletion_reserved', 'lot_submission_media', mid,
         format('Réservation (jeton %s, expiration dans 10 minutes, tentative n°%s).',
                v_token, (select cloudinary_deletion_attempts from public.lot_submission_media where id = mid))
  from unnest(v_reserved_ids) as mid;

  return query
  select m.id, m.submission_id, m.public_id, m.media_type, m.cloudinary_reservation_token
  from public.lot_submission_media m
  where m.id = any(v_reserved_ids);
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
-- Signature étendue : p_reservation_token obligatoire. La mise à jour n'est
-- appliquée que si le média est encore IN_PROGRESS AVEC CE JETON EXACT — si
-- la réservation a expiré et a été reprise par un autre appel (autre jeton)
-- pendant le traitement, ce compte-rendu tardif est ignoré plutôt que
-- d'écraser l'état du nouveau détenteur de la réservation. C'est le
-- complément de FOR UPDATE SKIP LOCKED côté écriture du compte-rendu.
drop function if exists public.mark_media_cloudinary_deleted(uuid, boolean, text, uuid);

create or replace function public.mark_media_cloudinary_deleted(
  p_media_id uuid,
  p_success boolean,
  p_error_message text,
  p_actor_id uuid,
  p_reservation_token uuid
)
returns boolean  -- true si la mise à jour a bien été appliquée, false si ignorée (réservation reprise entre-temps)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rows integer;
begin
  if p_actor_id is null or not public.is_admin(p_actor_id) then
    raise exception 'mark_media_cloudinary_deleted : actor_id (%) ne correspond à aucun administrateur enregistré dans admin_users', p_actor_id;
  end if;

  -- CORRECTIF (clôture, round 3) : le SELECT de garde précédent vérifiait
  -- id + status + token, mais les UPDATE qui suivaient ne filtraient QUE sur
  -- id — une fenêtre (TOCTOU) existait entre la vérification et l'écriture :
  -- si la réservation de ce média était expirée puis reprise par un AUTRE
  -- appel (jeton différent) exactement entre le SELECT et l'UPDATE, cet
  -- appel aurait tout de même écrasé l'état du nouveau détenteur. La
  -- correction consiste à faire porter la condition complète (id + status
  -- IN_PROGRESS + jeton exact) directement sur chaque UPDATE : la
  -- vérification et l'écriture deviennent une seule opération atomique,
  -- plus de fenêtre possible entre les deux.
  if p_success then
    update public.lot_submission_media
    set cloudinary_deletion_status = 'CLOUDINARY_DELETED',
        cloudinary_deletion_attempted_at = now(),
        cloudinary_deletion_error = null
    where id = p_media_id
      and cloudinary_deletion_status = 'CLOUDINARY_DELETION_IN_PROGRESS'
      and cloudinary_reservation_token = p_reservation_token;
    get diagnostics v_rows = row_count;

    if v_rows = 0 then
      -- Aucune ligne modifiée : média déjà traité, jamais réservé, ou
      -- réservation reprise par un autre appel depuis — on n'écrit AUCUN
      -- journal (ni succès ni échec) et on ne touche à rien d'autre.
      return false;
    end if;

    insert into public.lot_change_log (actor_id, action_type, target_table, target_id, justification)
    values (p_actor_id, 'submission_media_deleted', 'lot_submission_media', p_media_id,
            'Suppression Cloudinary confirmée.');
    return true;
  else
    update public.lot_submission_media
    set cloudinary_deletion_status = 'CLOUDINARY_DELETION_FAILED',
        cloudinary_deletion_attempted_at = now(),
        cloudinary_deletion_error = coalesce(p_error_message, 'erreur non précisée')
    where id = p_media_id
      and cloudinary_deletion_status = 'CLOUDINARY_DELETION_IN_PROGRESS'
      and cloudinary_reservation_token = p_reservation_token;
    get diagnostics v_rows = row_count;

    if v_rows = 0 then
      return false;
    end if;

    insert into public.lot_change_log (actor_id, action_type, target_table, target_id, justification)
    values (p_actor_id, 'submission_media_deletion_failed', 'lot_submission_media', p_media_id,
            format('Échec suppression Cloudinary : %s', coalesce(p_error_message, 'erreur non précisée')));
    return true;
  end if;
end;
$$;

revoke execute on function public.mark_media_cloudinary_deleted(uuid, boolean, text, uuid, uuid) from public, anon, authenticated;
grant execute on function public.mark_media_cloudinary_deleted(uuid, boolean, text, uuid, uuid) to service_role;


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
    -- Bloquant = tout média qui a un public_id (donc une ressource réelle
    -- chez Cloudinary) et dont la suppression n'est pas CONFIRMÉE
    -- (CLOUDINARY_DELETED). 'NONE' (jamais encore traité) EST bloquant ici
    -- — correction d'un défaut trouvé en test : un média encore à son état
    -- initial ne doit jamais laisser purger sa soumission, même s'il n'a
    -- pas encore été réservé par get_purge_eligible_media. Seul un média
    -- sans public_id (rien à supprimer chez Cloudinary) n'est jamais
    -- bloquant, quel que soit son statut.
    select count(*) into media_blocking
    from public.lot_submission_media
    where lot_submission_media.submission_id = rec.id
      and public_id is not null
      and cloudinary_deletion_status <> 'CLOUDINARY_DELETED';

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
