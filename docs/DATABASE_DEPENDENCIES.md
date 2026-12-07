# Helmet Legends — Dépendances base de données (Phase 0)

Établi par recherche exhaustive (`grep`) des appels Supabase dans `src/`, puis vérifié contre l'API Supabase du projet réel (`ytaxxjlpkrcucduiltup`) lors d'un audit antérieur de cette session.

## Tables interrogées directement (`.from(...)`)

| Table | RLS activée | Utilisée par |
|---|---|---|
| `helmets` | Oui | `App.js` (fetch/save/delete), `AddHelmet.jsx`, `Details.jsx` |
| `profiles` | Oui | `App.js`, `Account.jsx` |
| `messages` | Oui | `Messages.jsx` (lecture directe en plus des RPC) |
| `blocked_users` | Oui | `Messages.jsx` |
| `reports` | Oui | `Messages.jsx` (création de signalement) |
| `push_subscriptions` | Oui | `src/utils/push.js` |
| `conversations` | Oui | **Jamais interrogée directement par le frontend** — uniquement via les fonctions RPC ci-dessous |

Confirmé par l'audit Supabase (`get_advisors`) : RLS activée sur les 7 tables de `public`.

## Fonctions RPC appelées par le frontend

| Fonction | Appelée depuis | Rôle |
|---|---|---|
| `get_my_conversations` | `Messages.jsx` | Liste des conversations de l'utilisateur courant |
| `get_unread_message_count` | `Messages.jsx` / badge global | Compteur de messages non lus |
| `mark_conversation_read` | `Messages.jsx` | Marque une conversation comme lue |
| `start_conversation_about_helmet` | `Gallery.jsx`, `Listings.jsx` | Initie un contact à propos d'une pièce publique |
| `get_public_gallery` | `Gallery.jsx` | Liste des pièces publiées en vitrine |
| `get_public_listings` | `Listings.jsx` | Liste des annonces vente/échange |
| `get_public_helmet_certificate` | `PublicHelmet.jsx` | Lecture publique d'une fiche par UUID exact (sans authentification) |
| `admin_hide_from_gallery` | `Gallery.jsx` (modération admin) | Retire une pièce de la galerie publique |
| `get_admin_dashboard_stats` | `Dashboard.jsx` | Statistiques globales (réservé admin) |

## Fonctions RPC existantes côté serveur mais **non appelées directement par le frontend**

(confirmées lors de l'audit sécurité Supabase antérieur — présentes en base, utilisées en interne par d'autres fonctions ou non utilisées du tout)

| Fonction | Statut |
|---|---|
| `start_or_get_conversation` | Appelée en interne par `start_conversation_about_helmet`, jamais directement par le client |
| `is_blocked_pair` | **Non appelée nulle part**, ni par le frontend ni par une autre fonction serveur — code mort côté base, exposé en API publique (corrigé pour exiger que l'appelant soit une des deux parties lors d'un audit antérieur) |
| `bump_conversation_last_message` | Trigger interne (sur insertion de message), jamais appelée en RPC directe |
| `prevent_username_change` | Trigger interne (sur update de profil) |
| `require_profile_for_public_helmet` | Trigger interne (sur publication d'un casque) |
| `notify_new_message` | Trigger interne, déclenche un appel HTTP (`pg_net`) vers l'Edge Function `notify-new-message` pour les notifications push |

## Authentification (`.auth.*`)

| Méthode | Usage |
|---|---|
| `signInAnonymously` | Session anonyme créée automatiquement à chaque premier chargement sans session (`App.js`) |
| `getSession` / `getUser` | Lecture de la session courante |
| `onAuthStateChange` | Écoute centrale dans `App.js`, pilote le rechargement de la collection/profil |
| `updateUser` | Conversion anonyme → compte sécurisé (ajout email/mot de passe) |
| `signInWithPassword` | Connexion à un compte sécurisé existant |
| `signOut` | Déconnexion (recrée une session anonyme ensuite) |

## Realtime

- Un seul usage confirmé : `Messages.jsx`, un canal par conversation ouverte (`supabase.channel(\`messages-${activeConv.id}\`)`), pour la réception de messages en direct sans polling.

## Stockage

- **Supabase Storage : 0 usage** (`grep ".storage."` sur tout `src/` : aucun résultat).
- Toutes les photos (casques, certificats) passent par **Cloudinary**, upload non signé (`src/utils/cloudinary.js`) — point de sécurité à traiter en Phase 1 selon le plan directeur §7.2.

## Edge Functions

| Fonction | Déclenchée par | Secret |
|---|---|---|
| `notify-new-message` | Trigger Postgres `notify_new_message` (jamais appelée directement par un client) | Authentification par en-tête `x-webhook-secret`, valeur stockée dans Supabase Vault côté base et dans les secrets de la fonction Edge côté exécution (migré hors du code source lors d'un audit sécurité antérieur) |

## Éléments impossibles à vérifier depuis ce dépôt

- Le schéma SQL complet (colonnes exactes, contraintes, index) n'est pas versionné dans ce dépôt — les informations ci-dessus proviennent d'une inspection directe du projet Supabase en production via son API d'administration, pas d'un fichier de migration que l'on pourrait relire ici.
- Les quotas et la configuration exacte du compte Cloudinary (plan, limites de taille/format effectivement appliquées côté serveur) ne sont pas accessibles depuis le code.