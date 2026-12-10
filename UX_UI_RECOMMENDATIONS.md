# HELMET LEGENDS — Recommandations de design et d'ergonomie
Ces recommandations préservent explicitement l'identité visuelle actuelle ("Musée Sombre / Archive Historique de Luxe" : fond sombre `#171714`, accent bronze/cuivre `#b98a50`/`#d2a66b`, sérif Cormorant Garamond pour les titres, Inter pour le texte courant — `src/styles/tokens.js`). Aucune recommandation ci-dessous ne change une couleur, une police ou un ton visuel déjà en place.

## 1. Système de composants plutôt que corrections isolées
Le design system existe déjà et est globalement respecté (`src/styles/tokens.js`, `src/components/` : `PrimaryButton`, `SecondaryButton`, `TexturedButton`, `StatCard`, `StatusBadge`, `FilterChip`, `EmptyState`). La recommandation n'est pas d'en créer un nouveau mais de **discipliner son usage** : toute nouvelle couleur ou tout ajustement futur doit passer par `tokens.js`, jamais par une valeur hexadécimale locale à un écran — c'est déjà la règle écrite en commentaire dans le fichier lui-même (ligne 4-6), il s'agit de la faire respecter au fil des prochaines modifications plutôt que de réécrire les 7 écrans concernés en un seul passage risqué.

## 2. Légendes visibles plutôt que `title` HTML
Partout où une fonctionnalité est volontairement verrouillée ou suspendue (Galerie/Annonces/Messagerie pour compte non sécurisé, Comparateur suspendu), remplacer ou compléter l'attribut `title` (invisible au doigt) par une légende textuelle courte, visible en permanence sous le bouton concerné, dans le style déjà utilisé pour les textes secondaires de l'app (`colors.textSecondary`, taille ~11-12px, déjà omniprésent dans `Home.jsx`). Aucun nouveau composant n'est nécessaire, le style existe déjà.

## 3. Sectionnement léger de la liste « Outils »
Ajouter de courts intitulés de section au-dessus des groupes de boutons déjà existants dans `Home.jsx`, en reprenant le style déjà utilisé pour « Activité récente » et « Outils » eux-mêmes (`fontSize: 18px, fontWeight: 600`, ligne 243 et 286) — pas une nouvelle typographie, une répétition du motif déjà en place à une échelle plus fine.

Exemple concret (texte uniquement, aucune nouvelle logique) :
```
Outils
  Identification
    [Aide à l'identification]
    [Manuel de l'Expert — Encyclopédie & Glossaire]
    [Recherche par Lot]
    [Comparateur d'insigne]
  Communauté
    [Galerie] [Annonces] [Messagerie]
  Compte
    [Mes statistiques] [Mon compte] [Liens utiles] [Tableau de bord] (admin)
```

## 4. Rendre la richesse du Manuel visible avant d'y entrer
Le bouton d'accueil vers `Handbook.jsx` (actuellement « Manuel de l'Expert ») gagnerait à porter, sous son libellé principal, la même mention déjà écrite à l'intérieur de l'écran (« Encyclopédie 1934–1945 • 15 Chapitres », `Handbook.jsx:279-280`) — reprendre un texte déjà existant et déjà validé dans le ton de l'app, simplement le dupliquer au point d'entrée.

## 5. Raccourci de suivi des contributions
Ajouter, dans le groupe « Compte » proposé ci-dessus, un lien vers `mylotsubmissions` à côté de « Mon Compte » — réutilisation d'un écran déjà construit et testé, aucune nouvelle interface à produire.

## 6. Exemple concret d'écran amélioré : `Home.jsx` (description textuelle, pas de maquette)
**Avant** (constaté dans le code) : liste de 9 boutons/liens à la suite, sans séparation visuelle autre que la taille de police entre les boutons de premier rang (`TexturedButton`) et les liens texte en bas de liste.

**Après (proposition, même composants, même palette)** :
- Les mêmes `TexturedButton` existants (Aide à l'identification, Manuel de l'Expert, Recherche par Lot, Comparateur), simplement précédés d'un petit intitulé « Identification » dans le style déjà utilisé pour « Outils ».
- Les mêmes boutons Galerie/Annonces/Messagerie, précédés de « Communauté », avec leur légende de verrouillage désormais visible en permanence (recommandation 2) au lieu du `title` invisible au doigt.
- Les mêmes liens texte (Statistiques, Mon Compte, Liens utiles, Tableau de bord admin), précédés de « Compte », avec l'ajout du raccourci « Mes contributions » (recommandation 5).
Aucun bouton n'est supprimé, aucun n'est déplacé hors de son groupe logique actuel, aucune couleur ni taille de police nouvelle n'est introduite.

## 7. Exemple concret d'écran amélioré : bouton Comparateur suspendu (description textuelle)
**Avant** : bouton grisé (`opacity-40 grayscale`) avec `title="Temporairement suspendu"`, invisible au doigt.
**Après** : même bouton grisé, même icône `Clock` déjà choisie pour signaler la mise en pause (`Home.jsx:297`), avec une ligne de texte additionnelle sous le bouton, dans le style déjà utilisé pour les légendes secondaires de l'app : « Temporairement suspendu ». Le comportement au clic ne change pas (toujours redirigé vers l'écran, qui gère déjà lui-même son propre état de suspension si applicable) — seule l'information devient visible avant le clic plutôt qu'après.

## 8. Changements réalisables sans aucun risque pour les fonctionnalités existantes
Liste consolidée (reprise de `UX_IMPROVEMENT_ROADMAP.md` Phase 1 et 2.1-2.4), chacun vérifié comme n'impliquant ni changement de logique métier, ni de données, ni de moteur de recherche :
1. Ajout de `"details"` à `VALID_HASH_SCREENS` (une ligne, corrige un bug sans changer de comportement voulu).
2. Ajout de légendes textuelles visibles sous les boutons déjà grisés (texte uniquement, logique de verrouillage inchangée).
3. Ajout d'un bouton supplémentaire pointant vers un écran déjà existant (`mylotsubmissions`) depuis un nouvel emplacement — aucune modification de l'écran cible.
4. Ajout d'intitulés de section dans une liste déjà existante (texte uniquement, aucun bouton déplacé ou retiré).
5. Ajout d'une légende déjà écrite ailleurs dans l'app (dupliquée, pas inventée) sous le bouton d'entrée du Manuel.
6. Réutilisation de `loadSearchHistory`/`saveSearchHistory` (déjà existants et utilisés par ailleurs) pour `LotSearch.jsx`.

Toutes les autres recommandations (Phase 3, dette de style hexadécimal) sont volontairement classées comme non urgentes et à traiter progressivement, pour éviter tout risque de régression visuelle sur une réécriture en une seule fois.
