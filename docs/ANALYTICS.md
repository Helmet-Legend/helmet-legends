# Analytics — tunnel d'activation (Phase 3 V2)

Objectif : mesurer, avec de vraies données, où les utilisateurs abandonnent entre
l'inscription et le premier casque enregistré (problème #10 de `KNOWN_ISSUES.md` : 136
comptes créés, 5 casques enregistrés au total).

## Table

`public.app_events` (migration `create_app_events_table`) :

| Colonne | Type | Description |
|---|---|---|
| `id` | uuid | identifiant de l'événement |
| `user_id` | uuid | `auth.users.id` — même identifiant pseudonyme que pour le reste de l'app |
| `event_name` | text | nom de l'événement (voir ci-dessous) |
| `metadata` | jsonb | détails optionnels propres à l'événement |
| `created_at` | timestamptz | horodatage serveur |

RLS : écriture autorisée uniquement pour `auth.uid() = user_id` (un utilisateur ne peut
enregistrer que ses propres événements). Aucune policy `SELECT` : la table n'est pas
lisible depuis le client, l'analyse se fait depuis le SQL Editor / dashboard Supabase
avec un rôle disposant des droits suffisants.

## Événements instrumentés

| Événement | Déclenché | Fichier |
|---|---|---|
| `app_opened` | une fois par session, dès qu'une session (anonyme ou sécurisée) est établie | `src/App.js` |
| `add_helmet_screen_viewed` | affichage de l'écran d'ajout pour une **nouvelle** pièce (pas en modification) | `src/screens/AddHelmet.jsx` |
| `add_helmet_advanced_opened` | clic sur "Ajouter des détails" (dépliage des champs avancés) | `src/screens/AddHelmet.jsx` |
| `helmet_saved` | sauvegarde réussie d'un casque ; `metadata.is_first_helmet` distingue le tout premier ajout d'une collection vide | `src/App.js` |

Chaque appel passe par `src/utils/analytics.js` (`logEvent`), qui avale silencieusement
toute erreur (réseau, RLS, etc.) : l'instrumentation ne doit jamais faire échouer ou
ralentir une action réelle de l'utilisateur.

## Lire le tunnel d'activation

```sql
select
  count(distinct user_id) filter (where event_name = 'app_opened') as a_ouvert_app,
  count(distinct user_id) filter (where event_name = 'add_helmet_screen_viewed') as a_vu_formulaire,
  count(distinct user_id) filter (where event_name = 'add_helmet_advanced_opened') as a_deplie_details,
  count(distinct user_id) filter (where event_name = 'helmet_saved') as a_sauvegarde_un_casque,
  count(distinct user_id) filter (where event_name = 'helmet_saved' and (metadata->>'is_first_helmet')::boolean) as premiere_piece
from public.app_events
where created_at >= now() - interval '30 days';
```

## Limites connues

- Mesure uniquement ce qui se passe **après** le déploiement de cette phase : aucune
  donnée rétroactive sur les 136 comptes déjà créés.
- `app_opened` est compté une fois par session JS (un rechargement de page recompte un
  nouvel `app_opened`), pas une fois par jour : à affiner si une vraie mesure de
  rétention quotidienne est nécessaire plus tard.
- Aucun outil tiers (GA, PostHog, etc.) : volontairement limité à Supabase pour rester
  dans le périmètre existant et éviter d'ajouter un service externe sans validation.
