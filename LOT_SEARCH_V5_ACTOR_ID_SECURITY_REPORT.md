# HELMET LEGENDS — LOT SEARCH V5 — Sécurisation de `actor_id`

**Statut :** correctif testé sur PostgreSQL local jetable. **Non appliqué sur le projet Supabase réel.**

## 1. Problème identifié

Le premier correctif (`LOT_SEARCH_V5_SECURITY_FIX.sql`, commit `8db9dc6`) validait `actor_id`
uniquement par son **existence** dans `admin_users` (`is_admin(actor_id)`). Cela garantit que
l'identifiant transmis désigne un administrateur réel, mais **ne garantit pas que cet
administrateur est bien à l'origine de l'appel** : rien n'empêchait un appelant disposant de la
clé `service_role` (ou un code serveur mal écrit) d'inscrire dans le journal l'identité de
*n'importe quel* administrateur enregistré, y compris un autre que celui réellement connecté.

## 2. Principe retenu

La fiabilité de `actor_id` ne peut pas être obtenue en base de données seule : elle dépend de
*qui appelle la fonction SQL et avec quelle preuve d'identité*. La correction porte donc sur le
**processus serveur**, pas sur une règle SQL supplémentaire :

1. Le processus serveur est une **fonction Edge Supabase** (`supabase/functions/purge-submissions/index.ts`,
   nouvelle, non déployée).
2. Le navigateur lui envoie son jeton JWT de session (`Authorization: Bearer <jwt>`) — jamais sa
   propre affirmation d'identité, et le corps JSON envoyé par le client **n'est jamais lu pour
   `actor_id`** (voir le code : seul `dryRun`/`confirm` sont lus du corps).
3. La fonction Edge vérifie ce jeton avec `supabase.auth.getUser()` côté serveur (clé anonyme,
   jamais la clé service_role pour cette étape) → obtient un `user.id` **authentifié par
   Supabase Auth**, impossible à falsifier sans posséder un jeton valide signé par le projet.
4. Elle vérifie ensuite, avec le client `service_role` (jamais exposé au navigateur), que cet
   identifiant existe bien dans `admin_users`.
5. **Seul cet identifiant vérifié** (`callerId`) est transmis comme `actor_id` aux fonctions SQL
   (`purge_expired_submissions`, `get_purge_eligible_media`, `mark_media_cloudinary_deleted`).
6. Les fonctions SQL elles-mêmes conservent en profondeur la validation `is_admin(actor_id)`
   (défense en profondeur si elles étaient un jour appelées par un autre processus serveur), mais
   ce n'est plus la seule barrière.

La clé `service_role` et les identifiants Cloudinary (API key/secret) ne sont lus que depuis
`Deno.env` dans la fonction Edge — jamais envoyés au client, jamais journalisés, jamais présents
dans aucun fichier de ce dépôt.

## 3. Pourquoi pas un contrôle `current_user = 'service_role'`

Rappel (déjà documenté dans `LOT_SEARCH_V5_SECURITY_FIX.sql` §1.3, toujours valable ici) : à
l'intérieur d'une fonction `SECURITY DEFINER`, `current_user` reflète le **propriétaire** de la
fonction, pas l'appelant réel. La vérification de droit d'exécution a lieu **avant** l'entrée
dans le corps de la fonction, contre le rôle réel de l'appelant. Le mécanisme correct reste donc
le `REVOKE`/`GRANT` au niveau PostgreSQL (`purge_expired_submissions`, `get_purge_eligible_media`
et `mark_media_cloudinary_deleted` sont toutes les trois réservées à `service_role` uniquement,
cf. `LOT_SEARCH_V5_SECURITY_FIX_FINAL.sql`). Ajouter un `actor_id` fiable est un sujet
**complémentaire**, pas un substitut.

## 4. Tests obligatoires — résultats

Voir `LOT_SEARCH_V5_SECURITY_FIX_TESTS.md` (reconduit du premier correctif) et
`LOT_SEARCH_V5_CLOUDINARY_PURGE_TESTS.md` (T1–T15, exécutés) pour le détail complet. Rappel des
résultats touchant directement `actor_id` :

| Test | Scénario | Résultat |
|---|---|---|
| T1 | Appel `anon` direct sur `purge_expired_submissions` | refusé (`insufficient_privilege`) |
| T2 | Appel `authenticated` non-admin direct | refusé (`insufficient_privilege`) |
| T3a/b | Appel `anon`/`authenticated` direct sur `get_purge_eligible_media` | refusé |
| T4 | `service_role` avec `actor_id` falsifié (uuid d'un non-administrateur) | refusé par `is_admin()` interne |
| T5–T10 | `service_role` avec `actor_id` d'un administrateur réel | autorisé, journal cohérent |

Un appel **direct** à la fonction SQL avec un `actor_id` falsifié reste refusé par la défense en
profondeur (T4). Ce que la fonction Edge ajoute, c'est que **dans le flux normal de l'application,
ce champ n'est jamais lu depuis l'extérieur** : il n'existe tout simplement pas de chemin par
lequel le navigateur peut influencer la valeur d'`actor_id` réellement transmise.

## 5. Ce qui n'a pas pu être testé ici

Le test T4 au niveau SQL prouve le refus d'un `actor_id` SQL falsifié. **La chaîne complète
JWT → `auth.getUser()` → fonction Edge n'a pas pu être exercée en conditions réelles** : cela
exigerait de déployer la fonction Edge sur le projet Supabase réel (ou un projet de test), ce qui
est explicitement hors périmètre de cette mission (aucun déploiement autorisé). Le code de la
fonction Edge a été relu ligne à ligne contre la documentation Supabase (`supabase.auth.getUser()`,
`createClient` avec en-tête `Authorization` forwardé) mais n'a pas été exécuté dans un runtime
Deno/Edge réel. Ce point est signalé comme **risque résiduel documenté**, pas comme un test
réussi : voir `LOT_SEARCH_V5_SECURITY_FINAL_REPORT.md` §"Tests non réalisables".

## 6. Purge système automatique (hors périmètre, par construction)

La demande précise qu'une éventuelle purge système automatique ne doit pas attribuer
fictivement l'opération à un administrateur humain. Aucun déclenchement automatique (cron,
`pg_cron`, planification) n'a été ajouté ni activé — cela reste conforme à la contrainte générale
"aucune activation de purge automatique". Si une purge système automatique devait un jour être
introduite, elle devrait utiliser un `actor_id` **nul** (comme le permet déjà la signature
`actor_id uuid default null`) et un `action_type` dédié distinct de ceux utilisés pour une action
humaine — ce choix de conception n'est pas implémenté ici, volontairement, faute de mandat pour
l'activer.
