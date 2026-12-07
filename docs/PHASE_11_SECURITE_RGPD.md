# Phase 11 — Sécurité, RGPD et stockage (partielle)

## 11.1 — Audit sécurité Supabase

Réalisé avec deux comptes distincts (A, B) et une session anonyme, par tests SQL
transactionnels (jamais sur la base réelle — tout en `rollback`) :

| Vérification | Résultat |
|---|---|
| B peut-il lire les casques privés de A ? | **Non** — 0 ligne |
| B peut-il lire `push_subscriptions`/`app_events`/`helmet_history` de A ? | **Non** — 0 ligne sur les trois |
| B peut-il insérer un casque avec `user_id = A` (usurpation) ? | **Non** — bloqué par RLS (`new row violates row-level security`) |
| Un tiers C (non participant) peut-il lire une conversation/les messages de A↔B ? | **Non** — 0 ligne |
| C peut-il envoyer un message dans la conversation A↔B en usurpant A ? | **Non** — bloqué par RLS |
| B (participant légitime) voit-il bien les messages de sa conversation ? | **Oui** — comportement attendu |
| Session anonyme : peut-elle lire les casques privés de A ? | **Non** — 0 ligne |
| `profiles` : un tiers peut-il lire le profil d'un autre utilisateur directement (hors RPC) ? | **Non** — `SELECT` restreint à `auth.uid() = id` ; les pseudos publics (Galerie/Annonces) passent uniquement par des RPC `SECURITY DEFINER` dédiées, jamais par un accès direct à la table |
| Supabase Storage : buckets configurés ? | **Aucun** — l'app n'utilise jamais Supabase Storage, uniquement Cloudinary |

**Conclusion** : aucune fuite RLS détectée sur les tables testées, aucune usurpation de
`user_id` possible (conforme à la consigne "ne jamais faire confiance au `user_id`
fourni par le client" — déjà respectée par construction, RLS vérifie `auth.uid()`
partout).

**Non couvert dans cet audit** (à faire dans un lot ultérieur si besoin) : Realtime
(la policy existe sur `realtime.messages`, déjà repérée par les advisors en Phase 3,
mais non testée ici avec un abonnement Realtime réel) ; droits RPC exhaustifs (la
liste complète des fonctions `SECURITY DEFINER` a été revue à chaque phase précédente
via `get_advisors`, pas réauditée fonction par fonction ici).

## 11.2 — Gestion des images

**Corrigé** (`src/utils/cloudinary.js`) : l'upload Cloudinary étant non signé (aucun
contrôle serveur), **rien ne validait côté client le type ou la taille du fichier**
avant envoi (KNOWN_ISSUES #8). Ajouté : liste blanche de types MIME (JPEG/PNG/WebP/HEIC)
et taille maximale (15 Mo), avec message d'erreur explicite remonté à l'utilisateur
(`AddHelmet.jsx`, `Messages.jsx` — les messages d'erreur génériques affichaient
auparavant un texte fixe qui aurait masqué cette nouvelle validation).

Supprimé : `src/utils/imageCompressor.js`, trouvé mort (zéro import nulle part dans
`src/`, revérifié avant suppression) — un doublon jamais branché de la logique de
compression réellement utilisée dans `AddHelmet.jsx`.

**Non corrigé, nécessite un accès au dashboard Cloudinary** (hors de ce qui est
modifiable depuis le code) : noms de fichiers non prédictibles, quotas, anti-abus côté
serveur, suppression des fichiers orphelins, coût des transformations, suppression des
images Cloudinary lors de `delete_own_account` (actuellement, seules les lignes
`helmets` sont supprimées côté Supabase — les fichiers restent sur Cloudinary, orphelins
mais non rattachés à un compte existant).

**Comparaison Cloudinary vs Supabase Storage** (demandée explicitement avant toute
migration — aucune migration effectuée dans ce lot) :

| | Cloudinary (actuel) | Supabase Storage |
|---|---|---|
| Upload non signé | Oui, configuré (preset `helmet_legends_unsigned`) | Nécessiterait une policy RLS sur le bucket, pas un "preset" |
| Contrôle serveur du type/taille | Configurable dans le dashboard Cloudinary (non vérifié depuis cette session) | Policy SQL + `file_size_limit`/`allowed_mime_types` du bucket, versionnable en migration |
| Transformations d'image (resize, format) | Natif, à la volée via l'URL | Nécessite une fonction/Edge Function dédiée |
| Coût | Plan gratuit limité, facturation à la transformation au-delà | Inclus dans le plan Supabase existant, pas de coût supplémentaire direct |
| Suppression liée au compte | Manuelle (aucun webhook configuré vers Supabase) | Peut être supprimée dans la même transaction que `delete_own_account` (même base) |
| Migration | — | Nécessiterait de réimporter toutes les images existantes et de changer `cloudinary.js` + tous les appelants |

**Recommandation (non appliquée)** : Supabase Storage réduirait la dette (suppression
atomique à la suppression de compte, politiques versionnées comme le reste du schéma)
mais demande une migration des images déjà hébergées sur Cloudinary — à planifier
séparément, pas une amélioration "en passant".

## 11.3 — RGPD

`public/privacy.html` couvrait déjà : qui nous sommes, données collectées, finalités,
sous-traitants (Supabase/Cloudinary/Vercel/qrserver — déjà la minimisation nécessaire),
suppression de compte (Phase 4), âge minimum, contact.

**Ajouté dans ce lot** :
- **Export des données** (droit à la portabilité) : nouveau bouton "Exporter mes
  données" dans `Account.jsx` (visible pour tout utilisateur, anonyme ou sécurisé) —
  télécharge un JSON contenant le profil et l'intégralité de la collection de
  l'utilisateur, en ne lisant que ce que RLS autorise déjà (aucun nouveau droit
  d'accès créé). `privacy.html` mis à jour dans les deux langues.
- **Procédure en cas d'incident** : section ajoutée dans `privacy.html` (FR/EN).

**Toujours manquant, nécessite une décision du porteur du projet plutôt qu'une
correction de code** : désinscription explicite des notifications mentionnée dans la
politique (la fonctionnalité existe déjà dans `Account.jsx`, mais `privacy.html` ne la
documente pas) ; consentement explicite horodaté pour les traitements qui en
nécessiteraient un (aujourd'hui implicite via l'usage de l'app).

## Vérification effectuée

- Tests SQL transactionnels (11.1), détaillés ci-dessus.
- 2 tests ajoutés (`Account.test.jsx`) : export réussi déclenche bien le téléchargement,
  erreur d'export affichée à l'utilisateur. Suite complète : 27/27 passent.
- `pnpm run lint` : 0 erreur, mêmes 9 warnings pré-existants.
- `pnpm run build` : succès.
