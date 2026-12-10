# HELMET LEGENDS — Audit de navigation

## Carte réelle des écrans (19, `App.js`)
| Écran (clé) | Dans la barre basse ? | Point(s) d'entrée réel(s) |
|---|---|---|
| `home` | oui | point de départ |
| `lotsearch` | oui | barre basse + `Home` > Outils |
| `registry` | oui | barre basse + KPI cliquables de `Home` |
| `listings` | oui | barre basse + `Home` > Outils (verrouillé si compte non sécurisé) |
| `account` | oui (libellé « Profil ») | barre basse + `Home` > Outils « Mon Compte » + déverrouillage Galerie/Annonces/Messagerie |
| `add` | non | `Home` (CTA + KPI « à documenter »), `Registry` (édition) |
| `details` | non | `Registry` (clic sur une pièce) |
| `stats` | non | `Home` > Outils |
| `expert` | non | `Home` > Outils |
| `compare` | non | `Home` > Outils (grisé si `COMPARATOR_ENABLED` faux) |
| `handbook` | non | `Home` > Outils (« Manuel de l'Expert » — contient en réalité Encyclopédie + Glossaire + Smart Search) |
| `gallery` | non | `Home` > Outils (verrouillé si compte non sécurisé) |
| `messages` | non | `Home` > Outils (verrouillé) + redirection automatique depuis `handleContact` |
| `links` | non | `Home` > Outils (bas de liste) |
| `dashboard` | non | `Home` > Outils, visible seulement si `isAdmin` |
| `submitlotmarking` | non | lien contextuel dans `LotSearch` |
| `mylotsubmissions` | non | lien contextuel dans `LotSearch` |
| `lotmoderation` | non | lien contextuel conditionnel admin dans `LotSearch` |

## Constats

### 1. Incohérence hash/écran sur `details` (critique, confirmé dans le code)
`App.js:24-42` définit `VALID_HASH_SCREENS` sans `"details"`, alors que l'écran existe (`App.js:315-327`) et y est bien envoyé depuis `Registry.jsx`. Conséquence directe de `setScreen` (`App.js:73-82`) : la barre d'adresse/hash retombe sur `#home` pendant qu'on est réellement sur `Details`. Un rechargement de page pendant la consultation d'une fiche renvoie silencieusement à l'accueil. C'est la seule incohérence de routing identifiée avec certitude dans le code (pas une supposition).

### 2. Profondeur d'accès très inégale
14 des 18 écrans hors accueil ne sont accessibles qu'en un clic depuis `Home` (liste "Outils"), ce qui est correct en profondeur (1 clic), mais cette liste mélange des fonctionnalités de nature très différente dans un ordre unique sans sous-groupes visuels dans le code (`Home.jsx:287-365`) : outils d'identification (Expert, Manuel, Recherche par Lot), fonctionnalités sociales verrouillées (Galerie, Annonces, Messagerie), et liens secondaires (Statistiques, Compte, Liens utiles, Tableau de bord admin). Rien dans le code ne les sépare par catégorie (pas de titres de section intermédiaires), seule la taille de police/couleur distingue les boutons de premier rang (`TexturedButton`) des liens texte de second rang en bas de liste.

### 3. Fonctionnalités Lot Search V5 (contribution/modération) invisibles de la navigation principale
`submitlotmarking`, `mylotsubmissions`, `lotmoderation` ne figurent dans aucun menu de premier niveau ; ils dépendent entièrement de liens contextuels posés à l'intérieur de `LotSearch.jsx` (confirmé par la recherche de leurs occurrences : aucune référence dans `Home.jsx` ni `BottomNav.jsx`). Un utilisateur qui veut suivre une contribution déjà soumise doit se souvenir qu'il faut repasser par l'écran de recherche pour y accéder — aucun raccourci depuis l'accueil ni la barre basse.

### 4. Le Glossaire/l'Encyclopédie n'ont pas d'identité de navigation propre
Techniquement, `Handbook.jsx` est le seul point d'entrée pour trois fonctionnalités de contenu distinctes (chapitres d'encyclopédie, glossaire modal, quiz expert, annexes Heer/Luftwaffe, checklist acheteur) — toutes regroupées sous un unique écran nommé « Manuel de l'Expert ». Rien dans l'arborescence de navigation ne distingue ces sous-fonctionnalités avant d'être entré dans l'écran (`Handbook.jsx` gère lui-même ses propres onglets internes, à en juger par `activeTab`/`category` dans son état, confirmé lignes autour de 108+).

### 5. Doublon volontaire mais non signalé visuellement
`lotsearch` est atteignable par la barre basse ET par `Home` > Outils (`Home.jsx:290`). Ce n'est pas une erreur de navigation, mais les deux points d'entrée ne sont pas visuellement reliés (aucune indication que c'est "le même endroit") — un utilisateur pourrait croire à deux fonctionnalités différentes avant de cliquer.

## Proposition d'architecture (à valider avant toute implémentation)
Sans supprimer ni renommer radicalement d'écran existant :
1. **Corriger `VALID_HASH_SCREENS`** pour inclure `"details"` (correction de bug, zéro risque, voir `UX_IMPROVEMENT_ROADMAP.md` Phase 1).
2. **Introduire des sous-titres visuels** dans la liste "Outils" de `Home.jsx` (ex. « Identification », « Communauté », « Compte ») sans changer l'ordre ni retirer de bouton — pure segmentation visuelle.
3. **Ajouter un raccourci visible vers `mylotsubmissions`** depuis `Home` ou le profil (`Account`), pour qu'un contributeur n'ait pas à repasser par l'écran de recherche pour suivre ses soumissions.
4. **Renommer le sous-titre d'entrée de `Handbook`** (pas l'écran lui-même) pour que le bouton depuis `Home` évoque explicitement « Encyclopédie & Glossaire » en plus de « Manuel de l'Expert », afin que la richesse du contenu soit visible avant d'y entrer.

Ces quatre points sont détaillés avec leur priorité et leur difficulté dans `UX_ISSUES.md` et `UX_IMPROVEMENT_ROADMAP.md`.
