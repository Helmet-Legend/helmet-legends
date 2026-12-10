# HELMET LEGENDS — Liste des problèmes UX identifiés
Chaque entrée : écran/composant concerné · problème constaté · impact utilisateur · priorité · solution recommandée · difficulté estimée.

---

### UX-01 — Incohérence hash/écran sur la fiche détaillée
- **Écran/composant** : `App.js` (`VALID_HASH_SCREENS`, ligne 24-42) + `Details.jsx`.
- **Problème constaté** : `"details"` n'est pas listé dans `VALID_HASH_SCREENS`, donc `setScreen("details")` écrit `#home` dans l'URL (fallback de `App.js:75`) alors que l'écran réellement affiché est `Details`.
- **Impact utilisateur** : un rafraîchissement de page pendant la consultation d'une fiche renvoie silencieusement à l'accueil, sans message, avec perte du contexte de lecture.
- **Priorité** : critique (bug de navigation réel, reproductible, sans message d'erreur pour l'utilisateur).
- **Solution recommandée** : ajouter `"details"` à `VALID_HASH_SCREENS`.
- **Difficulté estimée** : très faible (une ligne).

---

### UX-02 — Explications d'indisponibilité invisibles sur tactile
- **Écran/composant** : `Home.jsx` (boutons Galerie/Annonces/Messagerie lignes 304-333, Comparateur ligne 292-302).
- **Problème constaté** : l'explication du grisage (`title` HTML : « Sécurise ton compte... », « Temporairement suspendu ») ne s'affiche qu'au survol souris, jamais au doigt sur mobile.
- **Impact utilisateur** : sur le support principal de l'app (le téléphone), l'utilisateur touche un bouton visiblement différent sans jamais comprendre pourquoi avant d'avoir déjà cliqué.
- **Priorité** : élevé.
- **Solution recommandée** : afficher l'explication sous forme de texte visible en permanence sous le bouton grisé (petite légende), ou déclencher une bulle d'information au clic avant la redirection, sans changer le comportement de redirection lui-même.
- **Difficulté estimée** : faible (ajout d'un élément de texte conditionnel, pas de changement de logique).

---

### UX-03 — Richesse du Manuel de l'Expert non visible avant d'y entrer
- **Écran/composant** : `Home.jsx` (bouton « Manuel de l'Expert », ligne 289) / `Handbook.jsx`.
- **Problème constaté** : l'écran contient en réalité une encyclopédie de 15 chapitres, un glossaire, un quiz expert et des annexes — mais le bouton d'entrée depuis l'accueil ne porte qu'un libellé générique et une icône livre, sans évoquer ce contenu avant d'y entrer (le sous-titre « Encyclopédie... 15 Chapitres » n'apparaît qu'une fois l'écran déjà ouvert).
- **Impact utilisateur** : un utilisateur qui chercherait spécifiquement « glossaire » ou « encyclopédie » dans l'app n'a aucun indice, depuis l'accueil, que ce contenu existe sous ce bouton.
- **Priorité** : moyen.
- **Solution recommandée** : enrichir le libellé ou ajouter une légende courte sous le bouton d'accueil (« Encyclopédie, glossaire & quiz »), sans renommer l'écran lui-même ni son contenu.
- **Difficulté estimée** : très faible (texte uniquement).

---

### UX-04 — Suivi des contributions Lot Search non accessible depuis la navigation principale
- **Écran/composant** : `mylotsubmissions` (atteint uniquement via lien contextuel dans `LotSearch.jsx`), absent de `Home.jsx` et de `BottomNav.jsx`.
- **Problème constaté** : un contributeur qui a soumis un marquage doit obligatoirement repasser par l'écran de recherche pour retrouver le suivi de sa soumission.
- **Impact utilisateur** : parcours de suivi peu mémorable, risque d'abandon du suivi d'une contribution en cours.
- **Priorité** : moyen.
- **Solution recommandée** : ajouter un raccourci visible vers `mylotsubmissions` depuis `Home` (section Outils) ou `Account`, en plus du lien déjà existant dans `LotSearch` (ne pas le retirer).
- **Difficulté estimée** : faible (nouveau bouton pointant vers un écran déjà existant, aucune logique nouvelle).

---

### UX-05 — Mélange de conventions de couleurs (tokens / alias legacy / hex en dur)
- **Écran/composant** : `src/styles/tokens.js` (alias "legacy" lignes 27-37) + 7 écrans utilisant des couleurs hexadécimales en dur (`SubmitLotMarking.jsx`, `Compare.jsx`, `Expert.jsx`, `Handbook.jsx`, `Home.jsx`, `LotSearch.jsx`, `LotModeration.jsx`).
- **Problème constaté** : trois façons coexistantes d'exprimer une couleur (token nommé actuel, alias historique, hex brut), explicitement reconnu dans le commentaire de `tokens.js`.
- **Impact utilisateur** : aucun défaut visible confirmé aujourd'hui, mais risque croissant d'incohérence visuelle silencieuse à chaque nouvelle évolution si cette triple convention persiste.
- **Priorité** : faible (dette technique, pas un défaut visible actuellement).
- **Solution recommandée** : lors de toute prochaine modification de ces écrans, remplacer progressivement les hex en dur et les alias legacy par les tokens actuels — pas une réécriture dédiée, une règle à appliquer au fil de l'eau.
- **Difficulté estimée** : moyenne si traité en une fois (7 fichiers) ; faible si traité au fil des prochaines modifications de chaque écran.

---

### UX-06 — Doublon de point d'entrée non signalé visuellement (Recherche par Lot)
- **Écran/composant** : `Home.jsx` (bouton Outils ligne 290) et `BottomNav.jsx` (onglet « Recherche »).
- **Problème constaté** : les deux boutons mènent au même écran `lotsearch` sans indication visuelle qu'il s'agit du même endroit.
- **Impact utilisateur** : confusion mineure possible à la découverte (« est-ce vraiment la même recherche ? »), aucun risque fonctionnel.
- **Priorité** : faible.
- **Solution recommandée** : aucune action obligatoire ; si souhaité, retirer le bouton Outils redondant ou le conserver tel quel comme raccourci volontaire (à la discrétion du produit, pas un défaut bloquant).
- **Difficulté estimée** : triviale si une action est choisie.

---

### UX-07 — Absence de sous-groupes visuels dans la liste « Outils » de l'accueil
- **Écran/composant** : `Home.jsx` (bloc Outils, lignes 287-365).
- **Problème constaté** : 9 boutons/liens de nature très différente (identification, contenu de référence, fonctionnalités sociales verrouillées, liens secondaires, accès admin conditionnel) s'enchaînent sans séparation visuelle autre que la taille/couleur du texte.
- **Impact utilisateur** : liste longue à parcourir, logique de regroupement non explicite pour un nouvel utilisateur.
- **Priorité** : moyen.
- **Solution recommandée** : introduire des petits intitulés de section (« Identification », « Communauté », « Compte ») au-dessus des groupes déjà existants, sans réordonner ni retirer aucun bouton.
- **Difficulté estimée** : faible (ajout de texte de section, pas de logique nouvelle).

---

### UX-08 — Asymétrie de l'historique de recherche entre Manuel et Recherche par Lot
- **Écran/composant** : `utils/smartSearch.js` (`loadSearchHistory`/`saveSearchHistory`, utilisé uniquement par `Handbook.jsx`) vs `LotSearch.jsx` (aucun mécanisme équivalent trouvé).
- **Problème constaté** : seule la recherche dans l'encyclopédie conserve un historique ; la recherche par lot n'en a pas.
- **Impact utilisateur** : un utilisateur qui revient sur l'app ne retrouve pas ses recherches de lots précédentes, alors que ce comportement existe déjà ailleurs dans l'app (incohérence d'expérience entre deux fonctionnalités de recherche).
- **Priorité** : faible à moyen (selon l'usage réel, non mesurable depuis le code seul).
- **Solution recommandée** : si jugé utile, réutiliser le même mécanisme (`loadSearchHistory`/`saveSearchHistory`, déjà généreux et testé) pour `LotSearch.jsx`, sans rien changer au moteur de recherche lui-même.
- **Difficulté estimée** : faible (réutilisation d'une fonction déjà existante).

---

### UX-09 — Limite d'audit : accessibilité clavier/lecteur d'écran non vérifiable statiquement
- **Écran/composant** : ensemble de l'application.
- **Problème constaté** : hors `aria-current` sur `BottomNav.jsx`, aucun autre `aria-label`, ordre de tabulation ou contraste réel n'a pu être vérifié de façon fiable par la seule lecture du code (nécessite un test avec outil ou lecteur d'écran réel).
- **Impact utilisateur** : inconnu tant qu'un test manuel n'est pas fait — ne pas confondre cette limite d'audit avec un diagnostic de défaut réel.
- **Priorité** : à déterminer après test manuel (non classable en l'état).
- **Solution recommandée** : réaliser un passage manuel avec VoiceOver/TalkBack sur les parcours principaux (ajout de casque, recherche, fiche détaillée) avant de prioriser d'éventuelles corrections.
- **Difficulté estimée** : sans objet (étape de vérification, pas une correction).

---

### UX-10 — Limite d'audit : rendu visuel réel non observé
- **Écran/composant** : ensemble de l'application (densité d'information, longueur de défilement exacte, qualité du PDF généré, rendu des 5 emplacements photo sur petit écran).
- **Problème constaté** : cet audit est fondé sur la lecture du code source, pas sur une capture d'écran ni un test manuel sur téléphone réel.
- **Impact utilisateur** : certains constats de ce document (densité, longueur de défilement de `AddHelmet`, rendu du PDF) restent des déductions à partir de la structure du code, pas des observations visuelles directes.
- **Priorité** : à déterminer après vérification visuelle.
- **Solution recommandée** : compléter cet audit par une session de test manuel sur le déploiement preview déjà disponible, écran par écran, en suivant les 10 parcours de `USER_JOURNEYS.md`.
- **Difficulté estimée** : sans objet (étape de vérification, pas une correction).
