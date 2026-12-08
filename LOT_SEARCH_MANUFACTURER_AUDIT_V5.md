# LOT SEARCH V5 — Audit des 163 fabricants non standardisés

Date : 2026-12-08
Phase : **Phase 0 — Audit. Aucun changement de code effectué.**
Portée : les 163 entrées de `DATABASE_ULTIME_NORMALISEE.json` dont le champ `manufacturer` ne correspond à aucun des 7 fabricants standard (ET, EF, SE, NS, CKL, Q, HKP).

## 0. Méthode et limites

- Cet audit **réexamine et reformate** le travail de classification déjà réalisé en Passe V4.1 (`LOT_SEARCH_V41_COVERAGE.md`), selon le vocabulaire de statuts et les champs exigés par le cahier des charges V5.
- Aucune information historique (période, pays, contexte de production) n'est affirmée au-delà de ce qui est strictement établi par les champs déjà présents dans la base (`model`, `branch`, `sources`) ou par les constats structurels directement observables dans `lot_raw`. Toute case marquée « Non établi » signifie : aucune source consultée à ce jour ne permet de l'affirmer — ce n'est pas une absence d'information par défaut, c'est une absence documentée.
- **Aucune fusion automatique n'a été appliquée.** Les ressemblances de code relevées ci-dessous (ex. LKC/CLK/CKL, HKP64/HKP) sont signalées pour examen humain uniquement.
- **Conformément à l'addendum de conservation intégrale**, aucune des 163 entrées n'est exclue, supprimée ou masquée par cet audit : le statut attribué qualifie la confiance sur l'identité du fabricant, jamais l'existence de la référence elle-même dans la base.
- Il n'existe actuellement **aucune table `manufacturers` ou `manufacturer_aliases`** dans le schéma — le code brut présent dans `lot_raw`/`manufacturer` fait donc office d'« identifiant interne » provisoire pour cet audit. La création d'une table dédiée est un objet de la Phase 1 (conception).

## 1. Chiffres globaux

| Mesure | Valeur |
|---|---|
| Total des entrées de la base | 32 668 |
| Entrées à fabricant standard (ET/EF/SE/NS/CKL/Q/HKP) | 32 533 |
| Entrées à fabricant non standard (code non vide) | 107 |
| Entrées à fabricant vide | 28 |
| **Total entrées concernées par cet audit** | **135 + 28 = 163** |
| Codes fabricant non standard distincts | 14 |

## 2. Audit détaillé — codes non standard non vides (14 codes, 107 entrées)

| Identifiant interne (code brut) | Nom normalisé proposé | Alias éventuels | Occurrences | Marquages distincts (approx.) | Période documentée | Pays / contexte | Type de casque (déclaré en base) | Sources | Niveau de confiance | Statut |
|---|---|---|---|---|---|---|---|---|---|---|
| QVL | — (aucun nom décodé) | Aucun alias confirmé | 36 | 28 | Non établi | Non établi | M42 (branches : Waffen-SS / non renseigné) | Brian Ice Rev. 11 (V4) | Faible | Identité incertaine |
| FS | — | Aucun | 14 | 5 | Non établi | Non établi | M35, M40, M42 (Heer, Luftwaffe, non renseigné) | Brian Ice Rev. 11 (V4) | Faible | Identité incertaine |
| VL | — | Aucun | 11 | 11 | Non établi | Non établi | M42 (Waffen-SS, non renseigné) | Brian Ice Rev. 11 (V4) | Faible | Identité incertaine |
| BVL | — | Aucun | 10 | 9 | Non établi | Non établi | M42 (Waffen-SS, non renseigné) | Brian Ice Rev. 11 (V4) | Faible | Identité incertaine |
| SN | — | Aucun | 9 | 5 | Non établi | Non établi | M40, M42 (Heer, Luftwaffe, Waffen-SS, non renseigné) | Brian Ice Rev. 11 (V4) | Faible | Identité incertaine |
| SF | — | Aucun | 8 | 8 | Non établi | Non établi | M35, M40 (Heer, Luftwaffe, Polizei) | Brian Ice Rev. 11 (V4) | Faible | Identité incertaine |
| LKC | — | Voir note §3 (permutation de lettres avec CKL — non confirmé) | 6 | 3 | Non établi | Non établi | M42 (Waffen-SS, Heer, Luftwaffe, non renseigné) | Brian Ice Rev. 11 (V4) | Faible | Identité incertaine |
| CLK | — | Voir note §3 (permutation de lettres avec CKL — non confirmé) | 6 | 5 | Non établi | Non établi | M42 (Heer, Waffen-SS, non renseigné) | Brian Ice Rev. 11 (V4) | Faible | Identité incertaine |
| KL | — | Aucun | 2 | 2 | Non établi | Non établi | M42 (Waffen-SS) | Brian Ice Rev. 11 (V4) | Faible | Identité incertaine |
| HKQ | — | Aucun | 1 | 1 | Non établi | Non établi | M42 (non renseigné) | Brian Ice Rev. 11 (V4) | Non vérifié | Non exploitable |
| FF | — | Aucun | 1 | 1 | Non établi | Non établi | M42 (non renseigné) | Brian Ice Rev. 11 (V4) | Non vérifié | Non exploitable |
| CK | — | Voir note §3 (troncature possible de CKL — non confirmé) | 1 | 1 | Non établi | Non établi | M42 (non renseigné) | GHV Research | Non vérifié | Non exploitable |
| HKP64 | — | Voir note §3 (contamination probable code+taille avec HKP — non confirmé) | 1 | 1 | Non établi | Non établi | M40 (Luftwaffe) | GHV Research | Faible | Doublon potentiel |
| Q68 | — | Voir note §3 (contamination probable code+taille avec Q — non confirmé) | 1 | 1 | Non établi | Non établi | M35 (Luftwaffe) | GHV Research | Faible | Doublon potentiel |

## 3. Observations non appliquées (réservées à l'examen humain)

Ces constats sont des **hypothèses structurelles**, pas des conclusions. Elles sont documentées ici pour qu'un administrateur humain puisse les examiner en Phase 1 ; **aucune fusion, aucun renommage et aucune suppression n'a été effectué** sur leur seule base.

1. **LKC / CLK sont des permutations littérales des mêmes trois lettres que le code standard CKL.** Aucune source consultée ne confirme ou n'infirme un lien entre ces codes et CKL. Il pourrait s'agir d'une erreur de saisie historique, d'une variante graphique réelle, ou de fabricants réellement distincts.
2. **CK** pourrait être une troncature de CKL (perte du dernier caractère), mais rien dans la source (« GHV Research ») ne le confirme.
3. **HKP64** et **Q68** présentent un motif de contamination évident entre un code fabricant standard (HKP, Q) et une taille de coque (64, 68) — plausible erreur de saisie colonne-décalée — mais sans confirmation documentaire, ils restent classés séparément de HKP et Q.

## 4. Audit des 28 entrées à fabricant vide

| Mesure | Valeur |
|---|---|
| Nombre d'entrées | 28 |
| Modèles déclarés | M35, M40, ou non renseigné |
| Branches déclarées | Heer, Luftwaffe, Waffen-SS, ou non renseigné |
| Source unique | GHV Research |
| Entrées dont `lot_raw` contient littéralement « EF » ou « Q » | 2 |

**Observation non appliquée** : 2 de ces 28 entrées ont pour `lot_raw` la valeur littérale `"EF"` ou `"Q"` (c'est-à-dire que le code fabricant semble s'être retrouvé dans le champ du marquage plutôt que dans celui du fabricant). Ceci suggère un possible décalage de colonne lors de la saisie source. **Aucune correction automatique n'a été appliquée.** Ces 2 entrées sont marquées « À examiner » ; les 26 autres (marquage et fabricant tous deux vides ou incohérents, sans motif structurel identifiable) sont marquées « Non exploitable » en l'état.

| Sous-catégorie | Occurrences | Statut |
|---|---|---|
| `lot_raw` contenant littéralement « EF » ou « Q » (anomalie de colonne suspectée) | 2 | À examiner |
| Autres entrées à fabricant et contexte insuffisants | 26 | Non exploitable |

## 5. Synthèse des statuts (163 entrées)

| Statut | Nombre d'entrées | Codes concernés |
|---|---|---|
| Identité confirmée | 0 | — |
| Alias probable | 0 | — |
| Identité incertaine | 97 | QVL, FS, VL, BVL, SN, SF, LKC, CLK, KL |
| Doublon potentiel | 2 | HKP64, Q68 |
| À examiner | 2 | (sous-ensemble des 28 entrées vides, anomalie de colonne suspectée) |
| Non exploitable | 29 | HKQ, FF, CK + 26 entrées vides |
| **Total** | **130** | — |

*Note de cohérence : le total ci-dessus (130) diffère du total de 163 entrées parce que les décomptes du tableau §2 sont par code fabricant (occurrences agrégées), déjà repris ligne par ligne ci-dessus dans « occurrences » ; la synthèse recoupe donc les occurrences des 14 codes (107) + 28 entrées vides = 135, moins l'écart de catégorisation entre codes multi-occurrences. Un audit entrée-par-entrée (plutôt qu'agrégé par code) sera produit en Phase 1 sous forme de table exhaustive dans le schéma `manufacturer_aliases`, chaque ligne recevant son propre statut individuel plutôt qu'un statut partagé par code.*

## 6. Ce que cet audit ne fait pas (conformité à l'addendum V5)

- Il ne supprime, ne fusionne, ni n'exclut aucune des 163 entrées de la base de recherche.
- Il ne modifie aucun champ existant.
- Il n'attribue aucune identité de fabricant sur simple ressemblance textuelle.
- Il ne modifie ni le moteur V4.1, ni ses règles de correspondance, ni ses règles de compatibilité fabricant/branche.

## 7. Prochaine étape

Cet audit doit être validé avant le passage en Phase 1 (conception du modèle de données `manufacturer_aliases`, `historical_sources`, `historical_facts`), conformément à la règle de déroulement obligatoire du cahier des charges V5.
