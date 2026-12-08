# Phase 8 — UX/UI et design system global (partielle)

Sous-ensemble implémenté dans ce lot : **8.1 (direction artistique)** et **8.2 (design
system, première pierre)**, avec une application concrète à l'écran qui violait le plus
nettement la règle "aucun écran ne doit définir une palette différente en CSS inline"
(`LotSearch.jsx`). **8.3 (refonte de la navigation mobile)** et **8.4 (harmonisation des
13 écrans)** ne sont **pas** traitées ici — voir "Reporté" ci-dessous.

## 8.1 — Direction artistique : constat

En auditant les couleurs réellement utilisées dans l'app (recherche des hex codes à
travers `src/`), la direction artistique demandée par le plan (noir charbon, graphite,
bronze/cuivre, blanc ivoire, gris chaud, vert discret, rouge erreur) est déjà celle en
usage dans la quasi-totalité des écrans : `#1a1812` / `#2a2822` / `#3a3832` (charbon /
graphite), `amber-600`/`amber-500` Tailwind (cuivre), `#f0ede0` / `#d0c7a8` (ivoire /
gris chaud), `green-500` (validations), `red-400` (erreurs). **Aucun changement de
direction artistique n'était donc nécessaire** — le travail de cette phase est de
centraliser ces valeurs déjà cohérentes, pas de les redéfinir.

La seule exception nette trouvée : `LotSearch.jsx` définissait sa propre micro-palette
(`#050505`, `#d3791d`, `#c1b49a`, `#e67373`...), proche visuellement mais jamais
identique aux teintes utilisées ailleurs — exactement le cas que la règle du plan vise.

## 8.2 — Design system : première pierre

Ajouté :
- `src/styles.css` (existait déjà dans le dépôt mais **n'était importé nulle part**,
  donc jamais appliqué — corrigé au passage) : variables CSS `--hl-*` pour les couleurs,
  espacements, rayons, ombres et points de rupture de référence, plus une règle
  `prefers-reduced-motion` (8.5) et une classe d'aide `.hl-focus-visible`.
- `src/styles/tokens.js` : les mêmes valeurs côté JS, pour les écrans qui utilisent des
  objets `style={{...}}` bruts plutôt que des classes Tailwind (ce projet charge
  Tailwind via CDN, sans fichier de config — donc pas de `theme.extend.colors`
  utilisable ; les tokens JS/CSS sont la solution compatible avec cette contrainte).
- `LotSearch.jsx` migré vers ces tokens partagés (`colors`, `radii`, `shadows`) : plus
  aucune couleur de marque codée en dur localement. Les gris purement décoratifs
  (bordures très discrètes `#222`/`#333`) sont restés locaux : ils ne faisaient pas
  partie de la palette de marque citée dans le plan, les centraliser aurait été une
  généralisation non demandée.

## Vérification effectuée

- `pnpm run lint` : 0 erreur, mêmes 9 warnings pré-existants (aucun nouveau).
- `pnpm run build` : succès ; le build produit maintenant un fichier CSS
  (`build/static/css/main.*.css`), confirmant que `src/styles.css` est bien importé et
  appliqué (il ne l'était pas avant ce lot).
- `pnpm test` : 19/19 passent, aucune régression sur les écrans déjà couverts par des
  tests de fumée.
- **Non vérifié visuellement** : une capture d'écran via Playwright a été tentée aux
  résolutions 360×800, 768×1024 et 1920×1080 (exigence 8.5), mais l'environnement de
  cette session bloque l'accès réseau sortant vers le CDN Tailwind et vers Supabase —
  la page ne peut donc se charger stylée dans ce sandbox, rendant le test non
  significatif. **À vérifier manuellement** sur l'app déployée ou en local avec accès
  réseau complet, aux résolutions listées en 8.5, avant de considérer cette phase
  pleinement validée.

## Reporté (hors périmètre de ce lot)

- **8.3 — Navigation mobile** (Accueil / Recherche / Collection / Communauté / Profil) :
  restructurer la navigation touche tous les écrans et leur articulation ; à traiter
  dans un lot dédié, avec ses propres tests de navigation et la préservation explicite
  du lien profond `/helmet/:id`.
- **8.4 — Harmonisation des 13 écrans** listés par le plan (accueil, collection, ajout
  rapide, fiche casque, recherche par lot, expertise, encyclopédie, comparateur,
  galerie, annonces, messagerie, profil, paramètres) : migrer chaque écran vers les
  tokens partagés et vérifier visuellement chacun est un travail d'une ampleur
  nécessitant son propre lot (et un accès réseau complet pour la vérification visuelle),
  pas quelque chose qui peut être fait de façon fiable "en passant".
- **8.5 — Audit responsive/accessibilité complet** (5 résolutions, contraste WCAG AA,
  zones tactiles ~44×44px, navigation clavier) sur l'ensemble de l'app : seule la base
  technique (tokens, réduction d'animation, classe focus visible) a été posée ici: un
  audit exhaustif suppose d'abord 8.3/8.4 faits, et un accès réseau pour vérifier
  visuellement.
