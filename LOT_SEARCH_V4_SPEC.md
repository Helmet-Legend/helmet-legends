# LOT SEARCH V4 — Spécification du nouveau moteur

Version : 1.0.0
Statut : implémenté (voir `LOT_SEARCH_TEST_REPORT.md` pour les résultats de tests réels)

---

## 1. Constat de départ

Voir `LOT_SEARCH_DATA_AUDIT.md`. Le point déclencheur de cette refonte : le champ `lot_number` de la base perd silencieusement les préfixes alphabétiques des marquages (`"B3260"` → `"3260"`), créant 2 331 faux positifs potentiels dans le moteur précédent (qui ne comparait que sur `lot_number`).

## 2. Principe du nouveau moteur

Le moteur ne compare **jamais** sur `lot_number` seul. Il reconstruit, pour chaque entrée, une **clé de comparaison** à partir de `lot_raw` via `extractLotKey()` (voir `src/utils/lotNumberNormalization.js`), qui conserve tout préfixe alphabétique significatif.

La saisie utilisateur passe par `normalizeLotNumber()` avant comparaison. Les deux fonctions sont documentées, déterministes et testées (section "Tests" de `LOT_SEARCH_TEST_REPORT.md`).

## 3. Les 4 niveaux de recherche

### Niveau 1 — EXACT
`normalizeLotNumber(saisie).normalized === extractLotKey(entrée.lot_raw).key`, **et** la saisie originale ne contenait aucune transformation de séparateur (c'est-à-dire que la forme brute saisie, hors casse, correspondait déjà telle quelle). Concrètement : si l'utilisateur tape exactement `"13260"` et qu'une entrée a pour clé `"13260"`, c'est EXACT.

### Niveau 2 — NORMALISÉ
Même égalité des clés normalisées, mais la saisie **a nécessité** une transformation (espace, tiret, casse) pour atteindre cette égalité — par exemple `"13 260"` → clé `"13260"`. Le résultat affiche explicitement quelle règle a été appliquée (`rules` renvoyées par `normalizeLotNumber`).

### Niveau 3 — PROCHE (jamais confirmé)
Si aucune entrée ne correspond aux niveaux 1 ou 2, le moteur propose, **dans une section séparée et jamais mélangée aux résultats confirmés** :
- les entrées du même fabricant dont la clé normalisée est à distance d'édition 1 (insertion/suppression/substitution d'un caractère) ;
- les variantes générées par `generateNearKeyCandidates()` (substitutions visuelles O/0, I/1, S/5, B/8) si elles correspondent à une entrée réelle.

Chaque proposition est accompagnée d'une explication de pourquoi elle est montrée (ex. "numéro voisin à un caractère près", "lecture alternative possible : S ↔ 5"). Jamais présentée comme une correspondance confirmée.

### Niveau 4 — NON TROUVÉ
Aucune entrée pertinente, aux trois niveaux précédents, pour le fabricant sélectionné. Message explicite, aucune invention (pas de fabricant alternatif, pas de date, pas de plage de fabrication suggérée).

## 4. Statuts de résultat (jamais confondus)

| Statut | Signification |
|---|---|
| `EXACT` | Correspondance directe, saisie telle quelle |
| `NORMALISE` | Correspondance après transformation déterministe documentée |
| `PROCHE` | Résultat similaire, explicitement non confirmé |
| `INCOHERENT` | La combinaison fabricant/branche de l'entrée contredit `branchCompatibility.js` (niveau `never`) — affiché **en plus** du statut de correspondance, jamais à la place |
| `NON_TROUVE` | Aucune correspondance pertinente |
| `DONNEES_INSUFFISANTES` | Entrée trouvée mais `lot_raw` contient du contenu additionnel non structuré (`extra` non nul) empêchant une conclusion ferme sur le numéro exact |
| `ERREUR_TECHNIQUE` | La recherche n'a pas pu être exécutée (réseau, timeout, erreur serveur) — **jamais confondu avec NON_TROUVE** |

## 5. Compatibilité fabricant/branche

Logique inchangée, extraite dans `src/data/branchCompatibility.js` (version 1.0.0), réutilisée par `AddHelmet.jsx` (refactor sans changement de comportement) et par le nouveau moteur de recherche par lot. Un fabricant absent de la table (ex. `CKL`, présent dans le sélecteur mais sans règle documentée) est traité comme `undocumented` — jamais comme `ok` ni comme `never` par défaut.

## 6. Traçabilité de chaque résultat

Chaque résultat renvoyé par l'Edge Function inclut : `source_entry_index` (position dans la base, sert d'identifiant stable), `manufacturer`, `original_input`, `normalized_input`, `match_type`, `lot_raw`, `extra` (contenu additionnel non fusionné le cas échéant), `sources` (copiées telles quelles depuis la base), `queried_at` (horodatage serveur), `database_version` (nombre total d'entrées de la base au moment de la requête, sert de version informelle tant qu'aucun versionnage explicite n'existe sur le fichier).

## 7. Architecture technique

- Edge Function Supabase `search-lot-registry` (v2), toujours server-side : le client ne télécharge jamais les 32 668 entrées.
- La base JSON (16 Mo) reste chargée et mise en cache en mémoire côté Edge Function (TTL 10 min, inchangé) — c'est la limite de performance actuelle (premier appel après expiration du cache = re-téléchargement + re-parsing complet).
- Pas de base de données dédiée pour la recherche par lot (les 32 668 entrées restent dans le fichier statique, pas dans Postgres) — une migration vers une table indexée Postgres est documentée comme amélioration future possible (section Limites du rapport de tests), non réalisée dans cette passe (hors scope : pas de nouvelle infrastructure si la performance mesurée est déjà suffisante, voir résultats réels).

## 8. Interface utilisateur

- En-tête inchangé : "REGISTRE D'EXPERTISE".
- Résultat EXACT : badge "EXACT" (vert), fabricant, numéro, référence, informations, sources.
- Résultat NORMALISÉ : badge "NORMALISÉ" (bleu/bronze), numéro saisi affiché à côté du numéro retrouvé, explication de la règle appliquée en toutes lettres.
- Résultats PROCHES : section visuellement distincte, titre "Aucune correspondance exacte — références proches à examiner", chaque entrée explique pourquoi elle est montrée.
- Aucun résultat : écran dédié existant conservé et retitré selon la spec ("Aucun résultat trouvé" / explication / actions "vérifier le numéro, modifier le fabricant, recommencer").
- Erreur technique : message dédié distinct de "aucun résultat", avec bouton réessayer (déjà existant, conservé).
- Incohérence fabricant/branche : bandeau distinct, jamais mélangé avec le statut de correspondance du numéro.

## 9. Ce qui n'a pas changé

- Recherche nécessite toujours la sélection d'un fabricant (pas de recherche "tous fabricants" — hors scope de cette passe, non demandé explicitement).
- Les statistiques de production (section "Statistiques de production" dépliable) restent alimentées par la même action `"stats"` de l'Edge Function, inchangée dans sa forme.
