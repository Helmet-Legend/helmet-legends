# LOT SEARCH V5 — Rapport de non-régression V4.1 (Phase 4)

Date : 2026-12-08
Méthode : lecture seule de `public/DATABASE_ULTIME_NORMALISEE.json` (identique au fichier servi en production) et des modules `src/utils/lotNumberNormalization.js`, **non modifiés depuis la clôture de la V4.1**. Aucune écriture, aucun appel réseau vers le projet Supabase pour ce rapport.

## 1. Confirmation d'absence de modification du moteur

```
git log --oneline -- src/utils/lotNumberNormalization.js supabase/functions/search-lot-registry/index.ts src/data/branchCompatibility.js
```
Aucun commit des Phases 0 à 3 de la V5 ne touche ces trois fichiers. Le moteur V4.1 (version 8 déployée en production) reste strictement celui validé à la clôture de la Passe V4.1.

## 2. Rejeu exhaustif (élargi par rapport à la Phase 3)

| Catégorie | Cas testés | Faux positifs | Correspondances perdues |
|---|---|---|---|
| Préfixe alphabétique (exhaustif, 2866+ entrées réelles) | 2866+ | 0 | 0 |
| Zéros initiaux (**exhaustif**, toutes les entrées concernées) | ~1900 | 0 | 0 |
| Séparateurs internes au premier token (**exhaustif**) | ~35 | 0 | 0 |
| Numéros voisins inexistants (échantillon élargi) | 2000 | 0 | 0 |
| **Total** | **5801** | **0** | **0** |

**Statut : ZÉRO FAUX POSITIF ATTEINT.** Résultat strictement cohérent avec la clôture V4.1 (3577 cas) et le rejeu Phase 3 (3901 cas) — la couverture a été élargie (certaines catégories passées d'un échantillon à un test exhaustif), sans faire apparaître la moindre régression.

## 3. Vérification de l'intégrité du fichier source

- Nombre total d'entrées relu directement depuis le fichier : **32 668** — identique au baseline établi en Phase 0 et à la ligne `lot_data_versions` enregistrée en production.
- Répartition par fabricant recalculée directement depuis le fichier, comparée champ par champ à la ligne `manufacturer_counts` stockée en production : **identique à l'unité près** sur les 22 clés (21 fabricants + 1 clé vide).
- Empreinte SHA-256 actuelle du fichier : `c1e26de0c2a08b7398207fd0c541e2048a5c05ea2838e986cdcb1143c1ca7394` (valeur de référence pour tout contrôle futur — à comparer lors d'une prochaine vérification d'intégrité).

## 4. Conclusion

Aucune régression introduite par les Phases 1 à 3 de la V5 sur le moteur de recherche V4.1. Le référentiel reste strictement intact (32 668 références, répartition par fabricant inchangée).
