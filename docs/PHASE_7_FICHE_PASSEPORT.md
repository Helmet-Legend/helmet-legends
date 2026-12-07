# Phase 7 — Fiche casque, collection et passeport numérique

Sous-ensemble implémenté dans ce lot : **7.1 (séparation des types d'information)**,
**7.3 (passeport numérique)** et **7.4 (historique des modifications)**. **7.2** (grille/liste,
favoris, brouillons, export) est reportée à un lot séparé — périmètre trop large pour être
traité avec le même niveau de rigueur dans le même lot, sans risque d'éviter une vérification
correcte des autres points.

## 7.1 — Séparation des types d'information

`Details.jsx` affichait jusqu'ici les observations personnelles du propriétaire
(`description`) et l'hypothèse d'identification générée automatiquement
(`expertise_message`) dans un seul bloc visuel "Expertise & Histoire", sans distinction
claire. Corrigé : deux blocs séparés, explicitement intitulés "Observations du
propriétaire" (icône `User`) et "Hypothèse d'identification (automatique)" (icône
`BookOpen`), avec une note précisant que ce second bloc est généré automatiquement et
n'est pas une certification.

Aucune fusion automatique entre donnée personnelle et donnée documentaire n'existe dans
le code (confirmé en Phase 0) : ce correctif rend cette séparation visible à l'écran,
elle existait déjà au niveau des données.

## 7.3 — Passeport numérique

Éléments déjà présents avant ce lot : identifiant non séquentiel (UUID), photo
principale, modèle/fabricant, description, date de création, sources (implicite via
`expertise_message`), QR code vers la fiche publique (PDF via `pdfGenerator.js`).

**Corrigé dans ce lot — faille bloquante** : la fonction `get_public_helmet_certificate`
renvoyait **n'importe quelle fiche par id, privée ou publique**, sans vérifier
`is_public`. Un lien ou QR code généré une seule fois restait donc valide même après
avoir basculé la pièce sur "Privée" — contraire à l'exigence explicite du plan ("le
partage doit être révocable", "le QR code ne doit jamais exposer une fiche privée").
Migration `restrict_public_helmet_certificate_to_public_helmets` : la fonction ne
renvoie plus de ligne du tout si `is_public = false`. Vérifié par un test SQL
transactionnel (fiche privée → aucune ligne ; fiche publique → ligne complète).

**Ajouté dans ce lot** :
- Mention obligatoire exacte du plan ("Ce document présente les informations
  enregistrées par le propriétaire... Il ne constitue pas, à lui seul, un certificat
  d'authenticité.") sur la fiche publique (`PublicHelmet.jsx`), sur la fiche privée dès
  qu'un partage est actif (`Details.jsx`), et dans le PDF (`pdfGenerator.js`, pied de
  page).
- Rappel explicite dans `Details.jsx` que le partage reste révocable en repassant sur
  "Privée".

## 7.4 — Historique des modifications

Nouvelle table `public.helmet_history` + trigger `log_helmet_changes` (migration
`add_helmet_modification_history`) : trace automatiquement, à chaque `UPDATE` sur
`helmets`, les champs de fiche qui changent réellement (modèle, fabricant, lot, branche,
tailles, peinture, état coiffe, jugulaire, décalcomanie, description, les 5 photos) —
avant/après, horodaté. Volontairement exclus : `is_public`/`listing_*` (statut
annonce/galerie, pas la fiche) et `created_at`.

RLS stricte : `select` réservé à `auth.uid() = user_id` (le propriétaire de la fiche),
aucune policy d'écriture cliente — seul le trigger (`SECURITY DEFINER`, même pattern que
les autres triggers du projet) écrit dans cette table. Vérifié par un test SQL
transactionnel : une modification réelle de 2 champs produit exactement 2 lignes, une
ré-écriture de la même valeur n'en produit aucune, le propriétaire voit son historique,
un autre utilisateur n'en voit aucune ligne (RLS testée avec deux comptes distincts, un
anonyme par défaut).

Affiché dans `Details.jsx` sous un panneau repliable "Historique des modifications",
jamais exposé sur `PublicHelmet.jsx` (fiche publique) — conforme à l'exigence du plan
("les notes privées... ne doivent jamais être exposées publiquement").

## Vérification effectuée

- Deux comptes distincts + une session anonyme utilisés pour vérifier la RLS de
  `helmet_history` et le comportement de `get_public_helmet_certificate`.
- 7 tests de fumée ajoutés (`Details.test.jsx` ×3, `PublicHelmet.test.jsx` ×2 — les 2
  autres étaient déjà dans ce lot pour `LotSearch`/`Account`), suite complète : 19/19
  passent.
- `pnpm run lint` : 0 erreur, mêmes 9 warnings pré-existants. `pnpm run build` : succès.
- `get_advisors` (sécurité) revérifié après migration : aucune nouvelle classe de risque,
  `log_helmet_changes` suit le même profil d'exposition RPC que les autres fonctions
  déclenchées uniquement par trigger dans ce projet (`bump_conversation_last_message`,
  `prevent_username_change`, etc.).

## Reporté (hors périmètre de ce lot)

- **7.2 — Gestion de collection** (grille/liste, recherche/filtres/tri dans la
  collection, favoris, brouillons, état de synchronisation, export, séparation valeur
  d'achat/valeur estimée) : nécessite son propre lot, avec ses propres tests et sa propre
  validation.
