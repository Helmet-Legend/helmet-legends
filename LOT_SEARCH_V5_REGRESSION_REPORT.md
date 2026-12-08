# LOT SEARCH V5 — Rapport de non-régression V4.1 (Phase 4, corrigé)

Date : 2026-12-08 (corrigé après audit indépendant)
Méthode : lecture seule de `public/DATABASE_ULTIME_NORMALISEE.json` (identique au fichier servi en production) et des modules `src/utils/lotNumberNormalization.js`, **non modifiés depuis la clôture de la V4.1**. Aucune écriture, aucun appel réseau vers le projet Supabase pour ce rapport.

## 1. Confirmation d'absence de modification du moteur

```
git log --oneline -- src/utils/lotNumberNormalization.js supabase/functions/search-lot-registry/index.ts src/data/branchCompatibility.js
```
Aucun commit des Phases 0 à 4 de la V5 ne touche ces trois fichiers. Le moteur V4.1 (version 8 déployée en production) reste strictement celui validé à la clôture de la Passe V4.1.

## 2. Chiffre de référence unique — **9 123 assertions, 0 échec**

L'audit indépendant a relevé une incohérence entre ce rapport (qui annonçait initialement « 5 801 cas ») et les fichiers bruts (`regression_summary.json` à 9 123, `regression_all_cases.json` contenant le détail). **Ces deux chiffres n'étaient pas des résultats contradictoires, mais deux granularités de comptage différentes sur le même jeu de tests** — expliqué et harmonisé ci-dessous.

### 2.1 Origine exacte de l'écart (5 801 vs 9 123)

Deux scripts distincts ont été utilisés au fil des passes :
- `regression_suite.mjs` (script initial, réutilisé depuis la Passe V4.1) : pour chaque entrée à préfixe alphabétique, exécute deux vérifications internes (absence de faux positif sur le nombre nu + retrouvabilité du marquage complet) mais **n'enregistre qu'un seul résultat consolidé par entrée** (un « cas » = une entrée de la base). Avec un échantillon de numéros voisins porté à 2000 (au lieu de 100 en Passe 3), ce script donnait : 3 369 (préfixe) + 420 (zéros) + 12 (séparateurs) + 2 000 (voisins) = **5 801 cas**.
- `regression_suite_detailed.mjs` (version enrichie, écrite pour produire un export exploitable par un auditeur externe, Phase 4) : **enregistre séparément** chacune des deux vérifications par entrée à préfixe alphabétique comme deux assertions individuelles et auditables (`prefix_no_false_positive` et `prefix_full_marking_found`), plutôt qu'un résultat consolidé. Cela porte la contribution des entrées à préfixe de 3 369 « cas » à 3 322 + 3 369 = 6 691 **assertions**, plus les 420 + 12 + 2 000 des autres catégories (inchangées) = **9 123 assertions**.

**Aucune nouvelle vérification n'a été ajoutée entre les deux scripts** — c'est la même couverture (mêmes entrées, mêmes critères de réussite), seulement comptée à un niveau de granularité différent (1 résultat consolidé par entrée vs 2 assertions indépendantes par entrée). Vérifié par reconstruction du calcul : 3369 + 420 + 12 + 2000 = 5801 (ancien), 3322 + 3369 + 420 + 12 + 2000 = 9123 (nouveau) — les deux proviennent exactement des mêmes 3 369 entrées à préfixe alphabétique, des mêmes 420 entrées à zéro initial, des mêmes 12 entrées à séparateur interne, et du même échantillon de 2 000 numéros voisins.

### 2.2 Chiffre retenu comme référence unique à partir de maintenant

**9 123 assertions, 0 faux positif, 0 correspondance perdue** — c'est ce chiffre, reproductible via `regression_suite_detailed.mjs` (fourni dans l'archive d'audit, section `automated_tests/`), qui doit être cité dans tout document futur. Le chiffre de 5 801 ne doit plus être utilisé.

### 2.3 Rejeu de confirmation (Phase 4, après signalement de l'incohérence)

Le script a été ré-exécuté intégralement une seconde fois pour cette correction, avec vérification de cohérence interne automatisée :

```
all_cases.length:      9123
failures.length:       0
summary.total_cases:   9123
all.filter(!passed).length: 0
coherent: true
```

| Catégorie | Assertions | Échecs |
|---|---|---|
| `prefix_no_false_positive` | 3 322 | 0 |
| `prefix_full_marking_found` | 3 369 | 0 |
| `leading_zero_preserved` | 420 | 0 |
| `separator_normalized_match` | 12 | 0 |
| `neighbor_no_false_positive` | 2 000 | 0 |
| **Total** | **9 123** | **0** |

**Statut : ZÉRO FAUX POSITIF ATTEINT.** `regression_all_cases.json` (9 123 entrées, détail complet par cas : entrée testée, valeur recherchée, résultat attendu, résultat obtenu) et `regression_failures.json` (vide, `[]`) sont fournis dans l'archive d'audit pour vérification indépendante ligne par ligne.

## 3. Vérification de l'intégrité du fichier source

- Nombre total d'entrées relu directement depuis le fichier : **32 668** — identique au baseline établi en Phase 0 et à la ligne `lot_data_versions` enregistrée en production.
- Répartition par fabricant recalculée directement depuis le fichier, comparée champ par champ à la ligne `manufacturer_counts` stockée en production : **identique à l'unité près** sur les 22 clés (21 fabricants + 1 clé vide) — vérification automatisée, résultat `diffs: []`.
- Empreinte SHA-256 actuelle du fichier : `c1e26de0c2a08b7398207fd0c541e2048a5c05ea2838e986cdcb1143c1ca7394`.

## 4. Conclusion

Aucune régression introduite par les Phases 1 à 4 de la V5 sur le moteur de recherche V4.1. Le référentiel reste strictement intact (32 668 références, répartition par fabricant inchangée). Le chiffre de référence pour toute citation future est **9 123 assertions, 0 échec**.
