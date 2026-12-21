-- Stockage des souvenirs du mariage (à exécuter une fois dans le projet Supabase).

-- 1. Bucket privé : personne ne peut lire les fichiers sans être connecté comme marié.
--    Limite par fichier : 50 Mo en offre gratuite. En offre Pro, passer par ex. à 2 Go :
--    update storage.buckets set file_size_limit = 2147483648 where id = 'souvenirs';
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('souvenirs', 'souvenirs', false, 52428800, array['image/*', 'video/*'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 2. Les comptes autorisés à voir et télécharger les photos.
create table if not exists public.maries (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.maries enable row level security; -- aucune politique : invisible depuis l'API

create or replace function public.est_marie()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.maries where user_id = (select auth.uid()));
$$;
revoke all on function public.est_marie() from public, anon;
grant execute on function public.est_marie() to authenticated;

-- 3. Règles d'accès aux fichiers.
--    Invités : peuvent seulement déposer dans invites/ (ni lister, ni lire, ni écraser).
drop policy if exists "souvenirs : les invités déposent" on storage.objects;
create policy "souvenirs : les invités déposent" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'souvenirs' and (storage.foldername(name))[1] = 'invites');

--    Mariés : voient, téléchargent et suppriment.
drop policy if exists "souvenirs : les mariés voient" on storage.objects;
create policy "souvenirs : les mariés voient" on storage.objects
  for select to authenticated
  using (bucket_id = 'souvenirs' and public.est_marie());

drop policy if exists "souvenirs : les mariés suppriment" on storage.objects;
create policy "souvenirs : les mariés suppriment" on storage.objects
  for delete to authenticated
  using (bucket_id = 'souvenirs' and public.est_marie());
