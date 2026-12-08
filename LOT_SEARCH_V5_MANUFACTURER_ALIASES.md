# LOT SEARCH V5 — Système d'alias fabricants

Statut : **Phase 1 — Conception.**
Date : 2026-12-08

## 1. Objectif

Permettre de documenter progressivement les 163 entrées non standardisées identifiées en Phase 0 (`LOT_SEARCH_MANUFACTURER_AUDIT_V5.md`), et toute future entrée similaire, **sans jamais fusionner automatiquement** un code avec un fabricant standard ou avec un autre code non standard.

## 2. Principe : une ligne par code brut, jamais par entrée JSON

`manufacturer_aliases.raw_code` est unique. Les 36 entrées portant `manufacturer = "QVL"` dans le référentiel partagent une seule ligne d'alias. C'est délibéré : l'audit Phase 0 raisonne déjà par code (c'est l'identité du *fabricant* qui est incertaine, pas chaque occurrence individuellement), et dupliquer la même incertitude 36 fois n'apporterait rien — au contraire, cela rendrait plus difficile de voir que toutes ces occurrences partagent le même statut de validation.

Le rattachement entre une entrée JSON précise et sa ligne d'alias se fait par égalité de code : `lot_reference_registry.manufacturer = manufacturer_aliases.raw_code`, jamais par une clé étrangère stockée sur chaque entrée (qui obligerait à modifier le registre à chaque changement de statut d'alias — contraire au principe d'indépendance des couches).

## 3. Les 163 entrées restent consultables à tout moment

Que leur `validation_status` soit `a_examiner`, `identite_incertaine`, `doublon_potentiel` ou `non_exploitable`, **aucune de ces entrées n'est retirée de la recherche**. Le statut d'alias n'influence jamais le moteur V4.1 : une recherche sur le fabricant `"QVL"` continue de fonctionner exactement comme avant la création de la ligne d'alias correspondante — celle-ci n'ajoute qu'une couche de documentation consultable séparément (ex. dans une page « Fabricants documentés », ou en complément d'un résultat de recherche).

## 4. Cycle de vie d'un alias

```
a_examiner ──────────────► alias_probable ───────► identite_confirmee
    │                              │
    │                              └──────────────► identite_incertaine
    │
    ├────────────────────────────────────────────► doublon_potentiel
    │
    └────────────────────────────────────────────► non_exploitable
```

- **`a_examiner`** : statut initial pour tout nouveau code détecté (ex. apparition future d'un code encore jamais vu). C'est aussi le statut attribué en Phase 0 aux 2 entrées à fabricant vide présentant l'anomalie de colonne suspectée.
- **`alias_probable`** : un administrateur a trouvé une source documentant un lien plausible avec un fabricant existant, mais sans confirmation suffisante pour fusionner. `alias_of_code` est alors renseigné à titre de proposition — **sans aucun effet automatique** (la recherche ne redirige pas automatiquement les requêtes du code vers le fabricant proposé).
- **`identite_confirmee`** : au moins un `historical_fact` de type `subject_type = 'manufacturer'` validé, avec source `primary` ou `secondary` non `unverified`, établit l'identité réelle du fabricant. Seul un administrateur peut faire franchir ce statut, jamais une automatisation.
- **`identite_incertaine`** : statut attribué en Phase 0 à QVL, FS, VL, BVL, SN, SF, LKC, CLK, KL — un motif documentaire cohérent existe (toutes rattachées à la même source spécialisée, avec des marquages structurellement similaires aux fabricants connus), mais sans identité décodée.
- **`doublon_potentiel`** : le code ressemble structurellement à un fabricant déjà standard (ex. HKP64/Q68, contamination code+taille suspectée) — la possibilité d'un doublon est documentée, mais **jamais appliquée** sans validation humaine explicite et sourcée.
- **`non_exploitable`** : occurrence unique, sans motif structurel ni source permettant d'avancer une hypothèse (HKQ, FF, CK, et 26 des 28 entrées vides).

**Aucune transition n'est automatique.** Chaque changement de `validation_status` est effectué manuellement par un administrateur via l'interface de gestion des alias (`LOT_SEARCH_V5_UI_MOCKUPS.md`, bloc « Gestion des alias fabricants »), et journalisé dans `lot_change_log` avec `action_type = 'manufacturer_alias_validated'`.

## 5. Ce qu'un alias confirmé change concrètement (et ce qu'il ne change pas)

Même au statut `identite_confirmee`, un alias :
- **ne renomme pas** le champ `manufacturer` dans le référentiel JSON ;
- **ne redirige pas** automatiquement une recherche sur le code d'origine vers le fabricant confirmé ;
- **ajoute** uniquement une information affichée en complément du résultat de recherche (« Ce code est documenté comme désignant également X, voir sources » dans le bloc « Documentation historique »), clairement distincte du résultat de correspondance lui-même.

Une éventuelle évolution future du moteur de recherche pour exploiter ces alias de façon active (ex. suggérer une recherche croisée) sortirait du périmètre V5 et nécessiterait une nouvelle validation explicite, car elle toucherait au comportement du moteur V4.1 — strictement protégé dans cette version.

## 6. Reprise des 163 entrées de l'audit Phase 0

Les 14 codes non vides et le traitement différencié des 28 entrées vides (§4 de `LOT_SEARCH_MANUFACTURER_AUDIT_V5.md`) sont repris tels quels comme données d'amorçage de `manufacturer_aliases` lors de la migration (Phase 2) :

| `raw_code` | `validation_status` initial | `confidence` initial |
|---|---|---|
| QVL, FS, VL, BVL, SN, SF, LKC, CLK, KL | `identite_incertaine` | `low` |
| HKP64, Q68 | `doublon_potentiel` | `low` |
| HKQ, FF, CK | `non_exploitable` | `unverified` |
| `""` (26 des 28 entrées vides) | `non_exploitable` | `unverified` |
| — (2 des 28 entrées vides, anomalie de colonne) | *non applicable — voir résolution ci-dessous, documentées individuellement hors `manufacturer_aliases`* | — |

### Arbitrage officiel (validé pour la Phase 2)

Les 28 entrées à fabricant vide ne sont **pas** représentées par une ligne unique indifférenciée. La résolution retenue évite toute collision sur la contrainte d'unicité `manufacturer_aliases.raw_code` tout en respectant l'exigence d'investigations distinctes pour les 2 entrées anormales :

- **26 entrées (fabricant non renseigné, sans attribution)** : une seule ligne `manufacturer_aliases` avec `raw_code = ""`, `validation_status = 'non_exploitable'`, `confidence = 'unverified'` — ce niveau d'alias documente l'absence d'identité fabricant comme concept, pas chacune des 26 occurrences individuellement (cohérent avec le principe « une ligne par code » du §2).
- **2 entrées (anomalie de colonne suspectée, `lot_raw` contenant littéralement « EF » ou « Q »)** : **ne passent pas par `manufacturer_aliases`** (elles partageraient le même `raw_code = ""` que les 26 autres, ce qui empêcherait toute distinction). Elles sont documentées individuellement au niveau de la référence elle-même : une ligne `historical_facts` par entrée, `subject_type = 'lot_reference'`, `subject_reference_id` pointant vers leur propre `lot_reference_registry.id`, `field = 'data_anomaly_note'`, `value` décrivant l'observation (« lot_raw contient littéralement le code fabricant "EF", suspicion de décalage de colonne lors de la saisie source »), `confidence = 'low'`, `validation_status = 'pending'` jusqu'à investigation humaine. Ainsi chacune des 2 entrées reçoit sa propre investigation, totalement indépendante, sans jamais être fusionnée ni entre elles ni avec les 26 autres.
- **Aucune correction automatique** n'est appliquée dans les deux cas : `manufacturer` et `lot_raw` restent strictement tels qu'ils sont dans `DATABASE_ULTIME_NORMALISEE.json`.

## 7. Cas de test prévus (Phase 4)

Repris du cahier des charges §11 :
1. Alias confirmé → `identite_confirmee`, visible publiquement avec sources, aucun impact sur le moteur.
2. Alias incertain → `identite_incertaine` ou `a_examiner`, visible avec mention explicite de l'incertitude.
3. Doublon potentiel → reste une entrée séparée dans la recherche, jamais fusionnée.
4. Fabricant non identifié → `non_exploitable`, toujours consultable dans la recherche brute.
5. Deux fabricants aux noms proches (ex. LKC vs CLK vs CKL) → chacun garde sa propre ligne, aucune fusion, les ressemblances restent de simples observations non appliquées (voir §3 de l'audit Phase 0).
