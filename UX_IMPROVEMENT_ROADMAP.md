# HELMET LEGENDS — Feuille de route d'amélioration UX
Priorisation en trois phases, conforme aux contraintes impératives (aucune suppression de fonctionnalité, aucune modification des données d'encyclopédie ou du moteur de recherche, préservation de l'identité graphique). Aucune de ces actions n'est encore appliquée — ce document liste ce qui serait fait après validation.

## PHASE 1 — Corrections indispensables
Problèmes bloquants ou défauts ergonomiques importants, à faible risque et faible effort.

| # | Action | Réf. | Difficulté |
|---|---|---|---|
| 1.1 | Ajouter `"details"` à `VALID_HASH_SCREENS` (`App.js`) | UX-01 | très faible |
| 1.2 | Rendre visible au doigt l'explication des boutons grisés (Galerie/Annonces/Messagerie/Comparateur) sur `Home.jsx`, sans changer leur logique de verrouillage | UX-02 | faible |
| 1.3 | Ajouter un raccourci vers `mylotsubmissions` depuis `Home` ou `Account`, en conservant celui déjà existant dans `LotSearch` | UX-04 | faible |

Ces trois actions corrigent un bug réel et deux frictions confirmées, sans toucher à aucune règle métier, donnée d'encyclopédie ou logique de recherche.

## PHASE 2 — Amélioration de l'expérience
Simplification de la compréhension et de la hiérarchie, sans réorganisation profonde.

| # | Action | Réf. | Difficulté |
|---|---|---|---|
| 2.1 | Ajouter des intitulés de section dans la liste « Outils » de `Home.jsx` (Identification / Communauté / Compte), sans réordonner ni retirer de bouton | UX-07 | faible |
| 2.2 | Enrichir le libellé/légende du bouton d'entrée vers `Handbook.jsx` pour évoquer « Encyclopédie & Glossaire » avant d'y entrer | UX-03 | très faible |
| 2.3 | Harmoniser visuellement les deux points d'entrée de `lotsearch` (barre basse + bouton Outils), à la discrétion du produit | UX-06 | triviale |
| 2.4 | Étendre l'historique de recherche déjà existant (`utils/smartSearch.js`) à `LotSearch.jsx`, par simple réutilisation | UX-08 | faible |
| 2.5 | Test manuel d'accessibilité (VoiceOver/TalkBack) sur les parcours principaux, pour transformer UX-09 en constats actionnables | UX-09 | étape de vérification |
| 2.6 | Session de test visuel manuel sur le déploiement preview, écran par écran, pour confirmer ou infirmer les déductions de densité/longueur de cet audit | UX-10 | étape de vérification |

## PHASE 3 — Finitions premium
Cohérence visuelle fine, sans urgence fonctionnelle.

| # | Action | Réf. | Difficulté |
|---|---|---|---|
| 3.1 | Remplacer progressivement les couleurs hexadécimales en dur et les alias "legacy" de `tokens.js` par les tokens actuels, au fil des prochaines modifications de chacun des 7 écrans concernés (pas une réécriture dédiée en une fois) | UX-05 | moyenne répartie dans le temps |
| 3.2 | Micro-interactions et transitions discrètes à évaluer une fois les Phases 1 et 2 validées et testées visuellement (aucune base de code à modifier avant d'avoir vu le rendu réel) | — | à évaluer après Phase 2 |

## Ce qui n'est délibérément PAS dans cette feuille de route
Conformément aux règles impératives du cahier des charges : aucune refonte de l'architecture de navigation, aucun retrait de fonctionnalité, aucune modification des données d'encyclopédie (`encyclopediaData.js`, `glossaryData.js`) ni des règles métier, aucune dégradation du moteur de recherche (`LotSearch.jsx`, Edge Function `search-lot-registry`), aucun changement de l'identité graphique (palette, typographies, ton "musée sombre").
