# LOT SEARCH V5 — Conception RLS, rôles et autorisations

Statut : **Phase 1 — Conception. Aucune politique n'a été appliquée en production.**
Date : 2026-12-08

## 1. Principe directeur

- RLS activée sur **toutes** les nouvelles tables, sans exception — aucune n'est désactivée, même temporairement.
- Aucune clé Supabase privilégiée (`service_role`) n'est exposée côté client. Les opérations qui en ont besoin (ex. écriture dans `lot_change_log` par un processus serveur) passent par une Edge Function, jamais par le client React.
- **Un utilisateur ne peut jamais se déclarer administrateur lui-même** : `admin_users` n'a aucune politique d'`insert`/`update`/`delete` pour le rôle `authenticated`. Seul `service_role` (donc une opération serveur explicitement déclenchée par quelqu'un qui a déjà un accès administratif à l'infrastructure, jamais par un appel client) peut y écrire. Aucune route applicative ne permet à un utilisateur de s'ajouter à cette table.

## 2. Rôle administrateur

`admin_users(user_id, granted_by, granted_at, notes)` + fonction `is_admin(uid)`. Toute politique « réservé aux administrateurs » ci-dessous s'écrit `using (public.is_admin(auth.uid()))`.

**Attribution d'un administrateur** : opération manuelle via le dashboard Supabase (SQL direct par un porteur de clé `service_role`/propriétaire du projet) ou via une procédure d'exploitation documentée séparément — **jamais** via une route de l'application, conformément à l'interdiction du cahier des charges.

## 3. Politiques détaillées, table par table

### `lot_reference_registry`
- `select` : public (lecture seule, authentifié ou non — c'est un simple miroir d'identifiants déjà publics via la recherche).
- `insert`/`update`/`delete` : aucune politique pour `authenticated`/`anon` — alimentée uniquement par le script de migration via `service_role`.

### `historical_sources`
- `select` : public, **sans condition** — une source bibliographique n'est pas une donnée sensible, et son accessibilité publique fait partie de l'exigence « une source doit être consultable ».
- `insert`, `update` : `using (public.is_admin(auth.uid()))`.
- `delete` : aucune politique (suppression physique interdite — voir §5 de `LOT_SEARCH_V5_DATABASE_DESIGN.md`, archivage logique via `is_archived` à la place, lui-même soumis à la politique `update` administrateur).

### `historical_facts`
- `select` (public) : `using (validation_status = 'validated')` — un visiteur ne voit jamais un fait `pending` ou `rejected`.
- `select` (administrateur) : seconde politique permissive `using (public.is_admin(auth.uid()))` couvrant tous les statuts (Postgres RLS combine les politiques `select` en `OR`).
- `insert`, `update` : `using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()))`.
- `delete` : aucune politique.

### `historical_fact_sources` / `manufacturer_alias_sources`
- `select` : public (les jonctions ne sont que des références croisées entre deux objets déjà publics une fois le fait validé ; pour un fait `pending`, ces lignes de jonction ne révèlent rien de plus que ce que l'administrateur voit déjà).
- `insert`/`update`/`delete` : administrateur uniquement.

### `manufacturer_aliases`
- `select` : public, sans condition (l'audit fabricants lui-même, y compris les statuts `non_exploitable`, est un document transparent — cohérent avec la publication de `LOT_SEARCH_MANUFACTURER_AUDIT_V5.md`).
- `insert`, `update` : administrateur uniquement.
- `delete` : aucune politique.

### `lot_submissions`
- `select` : `using (submitted_by = auth.uid() or public.is_admin(auth.uid()))`.
- `insert` : `with check (submitted_by = auth.uid())` — un utilisateur ne peut créer une soumission qu'en son propre nom, jamais au nom d'un autre.
- `update` : `using (submitted_by = auth.uid() and status in ('soumise', 'infos_complementaires_demandees')) with check (submitted_by = auth.uid())` **pour le soumetteur** — ne peut plus modifier sa soumission une fois qu'elle est `en_cours_examen`, `acceptee`, `refusee` ou `archivee`. Seconde politique `update` permissive pour l'administrateur : `using (public.is_admin(auth.uid()))`.
- `delete` : aucune politique pour `authenticated` (un utilisateur ne supprime pas sa contribution, il peut au mieux la laisser passer en `archivee` via la politique `update` ci-dessus, ce qui n'est pas une suppression physique) ; administrateur uniquement via une politique `delete` dédiée, chaque suppression devant être journalisée dans `lot_change_log` par l'Edge Function de modération (responsabilité applicative, pas garantie par la seule RLS).

### `lot_submission_media`
- `select` : `using (exists (select 1 from lot_submissions s where s.id = submission_id and (s.submitted_by = auth.uid() or public.is_admin(auth.uid()))))`.
- `insert` : `with check (exists (select 1 from lot_submissions s where s.id = submission_id and s.submitted_by = auth.uid() and s.status in ('soumise', 'infos_complementaires_demandees')))` — un utilisateur ne peut ajouter des photos qu'à sa propre soumission, et seulement tant qu'elle reste modifiable.
- `update` : aucune politique (une photo ajoutée n'est pas modifiée, seulement remplacée par une nouvelle ligne si besoin — plus simple à auditer).
- `delete` : soumetteur, même fenêtre de statut que `insert` ; administrateur sans restriction.

### `lot_submission_reviews`
- `select` (administrateur) : `using (public.is_admin(auth.uid()))` sur la table brute.
- Le soumetteur n'a **aucune** politique `select` sur la table brute — il consulte exclusivement la vue `lot_submission_reviews_public`, elle-même en `security_invoker` avec une politique implicite portée par `lot_submissions` (la vue ne filtre que les colonnes, le filtrage par propriétaire reste assuré par une clause `where submission_id in (select id from lot_submissions where submitted_by = auth.uid())` ajoutée côté requête applicative, ou par une politique RLS équivalente posée directement sur la vue si Postgres le permet dans la version déployée — à confirmer en Phase 2 selon la version de Postgres du projet).
- `insert` : administrateur uniquement, avec le trigger `check_reviewer_is_admin` en défense en profondeur (la politique RLS peut échouer à couvrir un cas non anticipé ; le trigger lève une exception indépendamment du chemin d'accès).
- `update`, `delete` : aucune politique — journal immuable.

### `lot_data_versions`
- `select`, `insert`, `update` : administrateur uniquement.
- `delete` : aucune politique.

### `lot_change_log`
- `select`, `insert` : administrateur uniquement (l'insertion elle-même doit idéalement passer par une Edge Function `service_role` plutôt que directement par le client administrateur, pour garantir que `justification` est toujours renseignée de façon cohérente — décision d'implémentation à confirmer en Phase 2).
- `update`, `delete` : aucune politique, pour quiconque, y compris les administrateurs via l'application — un journal d'audit ne se corrige pas, il s'complète par une nouvelle entrée si une erreur doit être documentée.

### `admin_users`
- `select` : administrateur uniquement (`using (public.is_admin(auth.uid()))`) — un utilisateur ne doit même pas pouvoir lister qui est administrateur via l'API publique.
- `insert`, `update`, `delete` : **aucune politique pour `authenticated` ni `anon`**. Seul `service_role` peut écrire (il contourne RLS par nature). C'est la garantie structurelle que l'auto-déclaration administrateur est impossible depuis l'application.

## 4. Contrôle d'accès aux médias

- `lot_submission_media.storage_url` pointe vers Cloudinary, dans un espace logique séparé des médias de casques déjà publiés. **Préfixe confirmé (arbitrage Phase 1 → Phase 2) : `lot-submissions/<submission_id>/...`** — isolation stricte par soumission, jamais mélangé au dossier des photos de casques déjà publiées. Aucun média n'est publié automatiquement : l'upload initial place le fichier sous ce préfixe, invisible publiquement (RLS ci-dessous), et seul un administrateur qui accepte explicitement la contribution peut recopier une image retenue vers l'espace public d'une fiche (opération manuelle de modération, jamais une conséquence automatique de l'upload). La suppression d'un média de soumission (purge, refus, ou retrait) cible exclusivement son `public_id` sous ce préfixe — jamais un `public_id` appartenant à un casque publié, par construction (préfixes disjoints, vérifiable par simple inspection de la chaîne avant tout appel à l'API de suppression Cloudinary). Chaque suppression Cloudinary doit être journalisée (même mécanisme que `media_deletion_log`, étendu ou dupliqué pour ce préfixe — décision d'implémentation en Phase 3).
- Tant qu'une soumission n'est pas `acceptee`, ses photos ne sont **jamais** exposées publiquement : seules les politiques `select` ci-dessus (propriétaire + administrateur) donnent accès à `storage_url`. Le caractère « unsigned » de Cloudinary signifie que l'URL elle-même reste techniquement atteignable si elle fuite (limite déjà connue et acceptée dans l'architecture existante de Helmet Legends) — c'est pourquoi aucune URL de soumission non acceptée ne doit être affichée dans une page publique ni indexée.
- À l'acceptation d'une soumission, seules les photographies explicitement retenues par l'administrateur (pas automatiquement toutes) sont reliées à une fiche publique, via le processus d'intégration contrôlée décrit en `LOT_SEARCH_V5_USER_FLOWS.md`.
- Type et taille de fichier contrôlés en base (`mime_type`, `file_size_bytes`, contraintes SQL) **et** côté Edge Function d'upload (contrôle applicatif redondant, défense en profondeur — ne jamais faire confiance au seul contrôle client).

## 5. Prévention des injections dans les commentaires

- Tous les champs texte libre (`comments`, `documentary_references`, `provenance_declared`, `notes`, `public_comment`, `internal_notes`, `justification`) sont stockés tels quels (texte brut), **jamais interprétés comme HTML/Markdown côté affichage sans échappement** — l'application doit afficher ces champs en texte échappé (React échappe par défaut via JSX ; attention particulière à ne jamais utiliser `dangerouslySetInnerHTML` sur ces champs).
- Aucune exécution de requête SQL dynamique construite par concaténation de ces champs — toutes les requêtes passent par le client Supabase paramétré ou par des fonctions SQL à paramètres typés (voir `check_reference_integrity` en exemple).

## 6. Résumé des rôles

| Rôle | Portée |
|---|---|
| `anon` / `authenticated` non administrateur | Lecture publique : sources validées, faits validés, alias fabricants (audit transparent). Lecture/écriture restreinte à ses propres soumissions et médias associés, dans la fenêtre de statut modifiable. Aucun accès à `admin_users`, `lot_change_log`, `lot_data_versions`, ni aux faits/soumissions d'autrui. |
| Administrateur (`admin_users`) | Accès complet en lecture à tout. Écriture sur `historical_sources`, `historical_facts`, `manufacturer_aliases`, `lot_submission_reviews`, `lot_data_versions`, `lot_change_log`. Peut faire passer une soumission d'un statut à l'autre. Ne peut pas s'auto-déclarer (attribution hors application). |
| `service_role` (jamais côté client) | Seul rôle pouvant écrire dans `admin_users` et alimenter `lot_reference_registry`/`lot_data_versions` lors des migrations. |

## 7. Tests de sécurité prévus (Phase 4, non exécutés en Phase 1)

Repris du cahier des charges §11 « Tests sécurité » :
- Utilisateur non connecté : accès lecture publique uniquement, aucune écriture possible.
- Utilisateur connecté non administrateur : accès à ses propres soumissions uniquement, refus explicite sur toute tentative de lecture/écriture des soumissions d'un autre utilisateur (test direct via l'API REST Supabase avec un `id` de soumission d'autrui).
- Administrateur : accès complet vérifié, mais tentative d'auto-attribution du rôle administrateur doit échouer (aucune route ne doit permettre d'écrire dans `admin_users`).
- Tentative de modification directe du référentiel officiel (ex. appel direct à une table hypothétique de recherche) : doit échouer, car aucune table de recherche modifiable n'existe — la recherche reste un fichier JSON statique, non modifiable via l'API Supabase.
