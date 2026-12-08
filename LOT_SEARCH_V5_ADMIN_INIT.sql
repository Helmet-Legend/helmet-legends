-- ============================================================================
-- HELMET LEGENDS — LOT SEARCH V5 — PROCÉDURE D'INITIALISATION ADMINISTRATEUR
-- ============================================================================
-- Ce script n'est PAS exécuté automatiquement par l'application. Il est
-- destiné à être lancé manuellement, hors application, par une personne
-- disposant déjà d'un accès service_role au projet Supabase (dashboard SQL
-- editor, ou mcp__Supabase__execute_sql depuis une session d'exploitation
-- explicitement autorisée).
--
-- Exigence absolue : AUCUNE route de l'application (client React, Edge
-- Function appelée par le client) ne doit jamais exécuter une requête qui
-- insère dans admin_users. La table n'a d'ailleurs aucune politique RLS
-- d'insertion/mise à jour pour authenticated/anon (voir
-- LOT_SEARCH_V5_SQL_PROPOSAL.sql) : même une tentative malveillante côté
-- client échouerait structurellement, indépendamment de ce script.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1. ATTRIBUTION — à exécuter manuellement, un administrateur à la fois.
--    Remplacer <USER_UUID> par l'UUID auth.users de la personne concernée
--    (jamais un email en clair dans la requête finale — vérifier l'UUID via
--    une requête de lecture préalable sur auth.users).
--    Remplacer <GRANTED_BY_UUID> par l'UUID de l'opérateur effectuant
--    l'attribution (traçabilité — qui a accordé ce droit).
-- ----------------------------------------------------------------------------

-- Étape 1a — vérification préalable (ne jamais attribuer à l'aveugle) :
-- select id, email, created_at from auth.users where email = '<email attendu>';

-- Étape 1b — attribution effective :
insert into public.admin_users (user_id, granted_by, notes)
values ('<USER_UUID>', '<GRANTED_BY_UUID>', 'Attribution initiale — procédure manuelle du <date>')
on conflict (user_id) do nothing;

-- Étape 1c — vérification post-attribution :
-- select * from public.admin_users where user_id = '<USER_UUID>';

-- Étape 1d — traçabilité complémentaire obligatoire : consigner cette
-- attribution dans lot_change_log, pour que l'historique administratif soit
-- lisible depuis l'application elle-même (pas seulement dans les logs SQL
-- externes à l'application) :
insert into public.lot_change_log (actor_id, action_type, target_table, target_id, after_state, justification)
values (
  '<GRANTED_BY_UUID>',
  'manufacturer_alias_validated', -- placeholder : voir note ci-dessous
  'admin_users',
  '<USER_UUID>',
  jsonb_build_object('user_id', '<USER_UUID>', 'granted_by', '<GRANTED_BY_UUID>'),
  'Attribution du rôle administrateur — procédure manuelle hors application, du <date>, justifiée par <raison>.'
);
-- NOTE : action_type ci-dessus doit être étendu en Phase 2 pour inclure une
-- valeur dédiée 'admin_role_granted' / 'admin_role_revoked' dans la contrainte
-- CHECK de lot_change_log (voir mise à jour du schéma, §3 de ce document).


-- ----------------------------------------------------------------------------
-- 2. RÉVOCATION — traçable de la même façon, jamais une simple suppression
--    silencieuse.
-- ----------------------------------------------------------------------------

-- Étape 2a — trace de la révocation AVANT suppression (l'historique doit
-- survivre à la suppression de la ligne admin_users elle-même) :
insert into public.lot_change_log (actor_id, action_type, target_table, target_id, before_state, justification)
select
  '<REVOKED_BY_UUID>',
  'admin_role_revoked',
  'admin_users',
  user_id,
  jsonb_build_object('user_id', user_id, 'granted_by', granted_by, 'granted_at', granted_at),
  'Révocation du rôle administrateur — procédure manuelle hors application, du <date>, justifiée par <raison>.'
from public.admin_users
where user_id = '<USER_UUID>';

-- Étape 2b — suppression effective :
delete from public.admin_users where user_id = '<USER_UUID>';


-- ----------------------------------------------------------------------------
-- 3. Extension nécessaire de la contrainte CHECK de lot_change_log
--    (à intégrer dans la migration réelle de la table, pas appliquée ici
--    séparément pour éviter un ALTER TABLE orphelin en dehors de son propre
--    script de migration).
-- ----------------------------------------------------------------------------
-- action_type doit inclure : 'admin_role_granted', 'admin_role_revoked'
-- en plus des valeurs déjà listées dans LOT_SEARCH_V5_SQL_PROPOSAL.sql.


-- ----------------------------------------------------------------------------
-- 4. Contrôle des droits — à exécuter périodiquement par un administrateur
--    pour vérifier qu'aucune attribution inattendue n'a eu lieu.
-- ----------------------------------------------------------------------------

-- select a.user_id, u.email, a.granted_by, g.email as granted_by_email, a.granted_at, a.notes
-- from public.admin_users a
-- join auth.users u on u.id = a.user_id
-- left join auth.users g on g.id = a.granted_by
-- order by a.granted_at desc;


-- ----------------------------------------------------------------------------
-- 5. Procédure de récupération (perte d'accès administrateur)
-- ----------------------------------------------------------------------------
-- Si plus aucun compte administrateur n'est accessible (ex. tous les
-- administrateurs ont perdu l'accès à leur compte), la seule voie de
-- récupération est une nouvelle attribution manuelle via ce même script,
-- exécutée par une personne disposant de l'accès service_role au projet
-- Supabase (propriétaire/porteur de la clé du projet) — jamais via une route
-- applicative de contournement. Cette dépendance au porteur de la clé
-- service_role du projet est documentée ici comme la procédure de secours
-- officielle, à ne jamais remplacer par un mécanisme applicatif "mot de
-- passe maître" ou équivalent, qui réintroduirait un risque d'auto-
-- attribution.


-- ----------------------------------------------------------------------------
-- 6. Interdiction rappelée
-- ----------------------------------------------------------------------------
-- admin_users n'a et n'aura JAMAIS de politique RLS insert/update/delete
-- pour les rôles authenticated/anon. Toute proposition future d'ajouter une
-- telle politique (même "temporaire", même "pour un cas d'urgence") doit
-- être refusée par principe — c'est la garantie structurelle contre
-- l'auto-attribution exigée par le cahier des charges V5.
