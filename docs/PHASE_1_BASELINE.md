# Phase 1 — Socle qualité minimal (baseline)

Date : 2026-12-07
Portée : infrastructure de qualité uniquement (lint, format, tests, build, baseline perf).
Aucun écran fonctionnel, aucune navigation, aucune donnée Supabase n'a été modifié(e).

## 1. Vérification des conclusions de la Phase 0

Les chiffres d'usage réel cités dans `docs/KNOWN_ISSUES.md` ont été revérifiés en direct contre la
base Supabase (lecture seule, aucune écriture) :

| Indicateur | Phase 0 (AS_IS_AUDIT) | Revérifié le 2026-12-07 | Écart |
|---|---|---|---|
| Comptes créés | 136 | 136 | aucun |
| Comptes sécurisés (email+mdp) | 2 | 2 | aucun |
| Casques enregistrés | 5 | 5 | aucun |
| Utilisateurs distincts avec ≥1 casque | 4 | 4 | aucun |

Aucune contradiction trouvée. Les conclusions de la Phase 0 restent valides.

## 2. Lint (ESLint)

- Config : `.eslintrc.json` → `extends: ["react-app"]` (le preset déjà fourni par `react-scripts`,
  donc aucune règle maison ajoutée). L'ancien `{"parser": "@typescript-eslint/parser"}` a été retiré :
  il ne faisait rien (ce parser n'existe dans le projet qu'en dépendance transitive pnpm non hissée,
  et il n'y a aucun fichier `.ts`/`.tsx` dans `src/`).
- Script ajouté : `pnpm run lint` (`eslint src --ext js,jsx`), et `pnpm run lint:fix`.
- Dépendances ajoutées explicitement (`eslint@8.57.1`, `eslint-config-react-app@7.0.1`) car pnpm ne
  hisse pas les dépendances transitives de `react-scripts` au niveau racine.
- **Résultat réel** : `0 erreur, 9 avertissements` (variables/imports inutilisés dans
  `AddHelmet.jsx`, `Compare.jsx`, `Handbook.jsx`, `Stats.jsx` — pré-existants, non corrigés dans cette
  phase pour ne pas toucher aux écrans fonctionnels).

## 3. Formatage (Prettier)

- Config ajoutée : `.prettierrc.json`, `.prettierignore`.
- Scripts ajoutés : `pnpm run format` (écrit), `pnpm run format:check` (vérifie sans modifier).
- **Résultat réel de `format:check`** : 27 fichiers ne respectent pas encore le style Prettier (tout
  le code existant, jamais formaté jusqu'ici). **Volontairement non appliqué** dans cette phase : un
  `--write` global modifierait la quasi-totalité des écrans fonctionnels en un seul commit, ce que le
  plan interdit pour la Phase 1. Le formatage réel du code existant est reporté à une phase dédiée,
  validée séparément.

## 4. Typecheck

- **Non applicable** : le projet ne contient aucun fichier `.ts`/`.tsx` et aucun `tsconfig.json`.
  `typescript` est présent en devDependency mais n'est utilisé par aucun outil du projet actuellement.
  Ajouter un vrai typecheck supposerait soit d'écrire du TypeScript, soit de configurer `tsc --checkJs`
  sur du JS existant — les deux sortent du périmètre "ne pas toucher aux écrans fonctionnels" de cette
  phase. Indiqué explicitement comme non configuré, conformément à la consigne du plan.

## 5. Tests de fumée

- Infrastructure ajoutée : `src/setupTests.js` (polyfill `TextEncoder`/`TextDecoder` requis par une
  dépendance de `jspdf` sous Jest/jsdom + import de `@testing-library/jest-dom`), mock Supabase
  (`src/__mocks__/supabaseClient.js`, activé via `jest.mock("../supabaseClient")` dans chaque test —
  le client réel fait un vrai appel réseau à la création, ce qui est impossible/indésirable en test).
- Dépendances ajoutées : `@testing-library/react`, `@testing-library/jest-dom`,
  `@testing-library/user-event`.
- Scripts ajoutés : `pnpm run test` (CI, `--watchAll=false`), `pnpm run test:watch`.
- Tests écrits :
  - `src/App.test.js` : l'app démarre et affiche l'écran d'accueil (logo visible) sans crasher.
  - `src/screens/Home.test.jsx` (3 tests) : l'état vide affiche l'action "Commence ta collection" /
    "Ajouter mon premier casque" ; le clic déclenche `onAddHelmet` ; cette action disparaît dès que la
    collection n'est plus vide.
- **Résultat réel** : `2 suites, 4 tests, tous passés`.

## 6. Build

- Commande : `pnpm run build` (`react-scripts build`).
- **Résultat réel** : build réussi en ~9,5 s, avec les mêmes 9 avertissements ESLint que ci-dessus (0
  erreur).

## 7. Baseline de performance (build de production)

| Fichier | Taille gzip |
|---|---|
| `main.<hash>.js` | 304,85 kB |
| chunk `470.<hash>.js` | 46,35 kB |
| chunk `297.<hash>.js` | 33,56 kB |
| chunk `515.<hash>.js` | 11,72 kB |

- Taille totale du dossier `build/` : ~27 Mo (dont ~4,1 Mo pour `build/static/media`, les images —
  déjà converties en WebP lors d'une phase précédente).
- Temps de build mesuré : ~9,5 s sur cette machine.
- **Non mesuré dans cette phase** (nécessite un navigateur réel / un appareil mobile, hors périmètre
  outillage) : temps de chargement réel de l'écran d'accueil et de la recherche de lot, comportement
  sur émulateur Android, erreurs console en conditions réelles. À couvrir dans une phase ultérieure
  disposant d'un test end-to-end (Playwright) dédié à la performance.

## 8. Ce qui n'a pas été touché (conformément au périmètre de la Phase 1)

- Aucun écran fonctionnel modifié.
- Aucune navigation modifiée.
- Aucune donnée Supabase modifiée (une seule requête `SELECT` de vérification, section 1).
- Aucune migration CRA → Vite.
- Aucune conversion de l'application en TypeScript.
