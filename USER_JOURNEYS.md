# HELMET LEGENDS — Analyse des parcours utilisateurs
Chaque parcours est reconstitué à partir du code réel (`App.js` + l'écran concerné), pas d'une maquette. Quand une étape n'a pas pu être vérifiée par le code seul (rendu visuel, ressenti de fluidité), c'est signalé explicitement.

## 1. Un nouvel utilisateur découvre l'application
**Chemin réel** : ouverture de l'app → session anonyme créée automatiquement (`App.js:135-166`, `supabase.auth.signInAnonymously()`) → `Home` avec modale de bienvenue si collection vide (`Home.jsx:59-73`, une seule fois, clé `localStorage`) → CTA « Ajouter mon premier casque ».
**Constat** : parcours d'accroche court et direct, pas d'étape inutile identifiée. Aucun mode de démonstration avec de fausses données n'a été trouvé (conforme à l'exigence de ne jamais afficher de données fictives).
**Point de friction potentiel** : rien dans le code n'explique, à ce stade, ce qu'apporte un compte « sécurisé » (email/mot de passe) ni pourquoi certaines fonctionnalités (Galerie, Annonces, Messagerie) seront grisées tant qu'il n'est pas créé — cette explication n'apparaît que plus tard, au survol/clic sur les boutons concernés (voir parcours 7).

## 2. Un utilisateur recherche un casque allemand (Recherche par Lot)
**Chemin réel** : `Home` > Outils > « Recherche par Lot » (ou onglet « Recherche » de la barre basse) → `LotSearch.jsx`. Les résultats peuvent déclencher des alertes contextuelles tirées de l'encyclopédie en fonction du fabricant/branche/numéro saisis (`LotSearch.jsx:425-429`).
**Constat positif** : l'intégration croisée recherche ↔ encyclopédie existe déjà et fonctionne dans ce sens (une recherche peut faire apparaître un avertissement documentaire pertinent sans action supplémentaire de l'utilisateur).
**Limite non vérifiable sans rendu** : le volume d'information affiché par résultat (densité, longueur des alertes) n'a pas pu être évalué visuellement dans cet audit — seule la présence de la logique a été confirmée dans le code.

## 3. Un collectionneur consulte une fiche détaillée
**Chemin réel** : `Registry` → clic sur une pièce → `Details.jsx` (export PDF via `generateHelmetPDF`, partage natif via `navigator.share` avec repli propre si l'API n'existe pas sur l'appareil, `Details.jsx:198-200`).
**Point de friction confirmé** : le bug de hash sur `details` (voir `NAVIGATION_AUDIT.md` §1) signifie qu'un rafraîchissement de page pendant cette consultation renvoie à l'accueil sans prévenir — rupture de parcours silencieuse, pas d'message d'erreur, juste une perte de contexte.

## 4. Un utilisateur compare plusieurs modèles
**Chemin réel** : `Home` > Outils > « Comparateur d'insigne ». Le bouton est grisé (`opacity-40 grayscale`) et inerte visuellement si `COMPARATOR_ENABLED` est faux (`src/config/features.js`), avec un `title` HTML expliquant « Temporairement suspendu ».
**Point de friction confirmé** : sur mobile (tactile pur), ce `title` n'est jamais visible avant le clic — l'utilisateur touche un bouton visiblement différent des autres (grisé) sans pouvoir savoir pourquoi avant d'avoir déjà cliqué et d'être redirigé vers l'écran quand même (le clic reste actif, seule l'apparence change).

## 5. Un utilisateur identifie un casque à partir de ses caractéristiques
**Chemin réel** : `Home` > Outils > « Aide à l'identification » → `Expert.jsx`, qui propose également des alertes croisées avec l'encyclopédie une fois un modèle identifié (`Expert.jsx:57-62`, `getEncyclopediaAlerts`).
**Constat** : cohérent avec le parcours 2 (même mécanisme d'alerte réutilisé entre deux écrans différents) — bonne cohérence technique et fonctionnelle.

## 6. Un collectionneur ajoute un casque à son registre
**Chemin réel** : `Home` (CTA direct ou KPI « à documenter ») → `AddHelmet.jsx`, qui propose un mode rapide (modèle + photo principale seulement, `AddHelmet.jsx:476-495`) avec une barre de progression, puis un bouton « Détails avancés » révélant le reste (branche, tailles, état, decals, message d'expertise + 4 emplacements photo supplémentaires).
**Constat positif** : c'est le parcours le mieux pensé du point de vue ergonomique dans le code consulté — divulgation progressive réelle, pas de surcharge immédiate.
**Limite non vérifiable sans rendu** : la longueur exacte du défilement une fois « Détails avancés » ouvert (771 lignes de JSX pour l'écran entier) n'a pas pu être mesurée visuellement ; à vérifier manuellement sur téléphone.

## 7. Un utilisateur ajoute des photographies
**Chemin réel** : inclus dans le parcours 6 (`UploadRow` par emplacement photo, `main/front/left/right/interior`). Le composant d'upload réutilise la même logique à travers les 5 emplacements (cohérence confirmée par la structure du code, une seule fonction `handleUpload` passée en prop à chaque `UploadRow`).

## 8. Un utilisateur consulte ses objets enregistrés
**Chemin réel** : barre basse > « Collection » → `Registry.jsx`, qui réutilise `normalizeText` de `utils/smartSearch.js` pour le filtrage/recherche dans la collection personnelle (cohérence technique avec la recherche du Manuel, confirmée par import direct).
**Limite** : la pertinence et la rapidité perçue du filtrage sur une grande collection n'ont pas été testées (pas de données de volume disponibles dans cet audit statique).

## 9. Un utilisateur génère une fiche PDF
**Chemin réel** : inclus dans le parcours 3, via `Details.jsx` → `utils/pdfGenerator.js`. Le code ne permet pas de vérifier le rendu exact du PDF généré (mise en page, lisibilité) sans l'exécuter réellement — limite de cet audit statique, à tester manuellement.

## 10. Un utilisateur revient sur une recherche précédente
**Chemin réel** : `Handbook.jsx` conserve un historique de recherche persistant via `loadSearchHistory`/`saveSearchHistory` (`utils/smartSearch.js`) — confirmé pour la recherche dans l'encyclopédie.
**Constat** : en revanche, rien dans `LotSearch.jsx` n'a été trouvé pour un historique équivalent des recherches de lots (aucun appel à une fonction de persistance de ce type repéré lors de la lecture de cet écran) — l'historisation des recherches n'est donc disponible que pour un des deux moteurs de recherche de l'application, pas les deux. Si cette asymétrie est voulue (les recherches de lots sont ponctuelles, les consultations d'encyclopédie sont répétées dans le temps), elle n'est pas documentée comme un choix explicite dans le code consulté.
