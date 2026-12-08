-- ============================================================================
-- HELMET LEGENDS — LOT SEARCH V5 — POLITIQUES RLS (PHASE 2)
-- ============================================================================
-- Dérivées de LOT_SEARCH_V5_RLS_DESIGN.md. Testées réellement (voir
-- LOT_SEARCH_V5_PHASE2_REPORT.md, 15 scénarios) sur une base PostgreSQL 16
-- locale et jetable simulant le modèle auth.uid()/rôles de Supabase —
-- JAMAIS appliquées à un projet Supabase réel (ni production, ni branche).
-- À appliquer en production uniquement après autorisation explicite de la
-- Phase 3, avec `alter table ... enable row level security;` déjà couvert
-- par LOT_SEARCH_V5_SQL_PROPOSAL.sql pour chaque table concernée.
-- ============================================================================

-- historical_sources
create policy historical_sources_select_public on public.historical_sources
  for select using (true);
create policy historical_sources_write_admin on public.historical_sources
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- historical_facts
create policy historical_facts_select_public on public.historical_facts
  for select using (validation_status = 'validated');
create policy historical_facts_select_admin on public.historical_facts
  for select using (public.is_admin(auth.uid()));
create policy historical_facts_write_admin on public.historical_facts
  for insert with check (public.is_admin(auth.uid()));
create policy historical_facts_update_admin on public.historical_facts
  for update using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- historical_fact_sources
create policy hfs_select_public on public.historical_fact_sources for select using (true);
create policy hfs_write_admin on public.historical_fact_sources for all
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- manufacturer_aliases
create policy ma_select_public on public.manufacturer_aliases for select using (true);
create policy ma_write_admin on public.manufacturer_aliases for all
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- manufacturer_alias_sources
create policy mas_select_public on public.manufacturer_alias_sources for select using (true);
create policy mas_write_admin on public.manufacturer_alias_sources for all
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- lot_reference_registry
create policy lrr_select_public on public.lot_reference_registry for select using (true);
-- no insert/update/delete policy for anon/authenticated -> only service_role (bypasses RLS)

-- lot_submissions
create policy ls_select_own_or_admin on public.lot_submissions
  for select using (submitted_by = auth.uid() or public.is_admin(auth.uid()));
create policy ls_insert_own on public.lot_submissions
  for insert with check (submitted_by = auth.uid());
create policy ls_update_own on public.lot_submissions
  for update using (submitted_by = auth.uid() and status in ('soumise','infos_complementaires_demandees'))
  with check (submitted_by = auth.uid());
create policy ls_update_admin on public.lot_submissions
  for update using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy ls_delete_admin on public.lot_submissions
  for delete using (public.is_admin(auth.uid()));

-- lot_submission_media
create policy lsm_select on public.lot_submission_media
  for select using (exists (select 1 from public.lot_submissions s where s.id = submission_id and (s.submitted_by = auth.uid() or public.is_admin(auth.uid()))));
create policy lsm_insert_own on public.lot_submission_media
  for insert with check (exists (select 1 from public.lot_submissions s where s.id = submission_id and s.submitted_by = auth.uid() and s.status in ('soumise','infos_complementaires_demandees')));
create policy lsm_delete_own_or_admin on public.lot_submission_media
  for delete using (exists (select 1 from public.lot_submissions s where s.id = submission_id and (s.submitted_by = auth.uid() or public.is_admin(auth.uid()))));

-- lot_submission_reviews
create policy lsr_select_admin on public.lot_submission_reviews
  for select using (public.is_admin(auth.uid()));
create policy lsr_insert_admin on public.lot_submission_reviews
  for insert with check (public.is_admin(auth.uid()));

-- lot_data_versions
create policy ldv_all_admin on public.lot_data_versions
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- lot_change_log
create policy lcl_select_admin on public.lot_change_log for select using (public.is_admin(auth.uid()));
create policy lcl_insert_admin on public.lot_change_log for insert with check (public.is_admin(auth.uid()));

-- admin_users
create policy au_select_admin on public.admin_users for select using (public.is_admin(auth.uid()));
-- deliberately NO insert/update/delete policy for anon/authenticated
