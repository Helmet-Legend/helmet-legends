# LOT SEARCH V4 — Audit complet de la base documentaire

Date : 2026-12-08
Source : `public/DATABASE_ULTIME_NORMALISEE.json`
Méthode : analyse statique du fichier réel, aucune modification des données.

---

## 1. Structure et format

- **32 668 entrées**, format JSON (liste d'objets).
- Champs présents sur **100 %** des entrées : `lot_raw`, `lot_number`, `lot_tags`, `manufacturer`, `size`, `model`, `insignia_type`, `branch`, `liner`, `decals`, `documented`, `sources`.
- Chaque entrée possède donc tous les champs de la structure, mais leur **valeur** peut être vide/nulle — la présence du champ n'indique pas qu'il est renseigné.

### Schéma observé

```
{
  "lot_raw": string,              // marquage brut tel que documenté (ex: "13260 SD", "B3260 SD")
  "lot_number": string|null,       // numéro extrait, toujours purement numérique (voir section 4)
  "lot_tags": string[],            // vocabulaire fermé, 8 valeurs observées (section 3)
  "manufacturer": string,          // code fabricant (souvent 2-3 lettres)
  "size": string|null,             // taille de coque
  "model": "M35"|"M40"|"M42"|"M41"|null,
  "insignia_type": string|null,
  "branch": "Heer"|"Luftwaffe"|"Kriegsmarine"|"Waffen-SS"|"Polizei"|null,
  "liner": { "material": string|null, "year": string|null },
  "decals": { "description_brute": string|null, "notes": string|null },
  "documented": boolean,           // toujours `true` sur les 32 668 entrées (champ non discriminant, voir anomalie 7.6)
  "sources": string[]
}
```

---

## 2. Contrôle de qualité — chiffres

| Indicateur | Valeur |
|---|---|
| Entrées totales | **32 668** |
| Avec `manufacturer` renseigné | 32 640 (99,91 %) — 28 entrées vides |
| Avec `lot_number` renseigné | 32 610 (99,82 %) — 58 entrées nulles |
| Avec `branch` renseigné | 26 877 (82,27 %) — 5 791 sans branche documentée |
| Avec `model` renseigné | 32 645 (99,93 %) — 23 entrées sans modèle |
| Avec `size` renseigné et exploitable | 30 947 (94,7 %) — le reste est vide, `"0"`, ou une valeur non numérique (`"??"`, `"Q"`, `"6?"`) |
| Avec `sources` renseigné | **32 668 (100 %)** — aucune entrée sans source |
| `documented = true` | 32 668 (100 %) — **aucune entrée à `false`**, champ non discriminant en l'état |
| Doublons "exacts" (même fabricant + lot + modèle + taille + branche) | **14 011 lignes excédentaires**, réparties sur 10 314 groupes |
| Combinaisons fabricant+lot avec plusieurs entrées (modèle/taille/branche différents) | 9 129 combinaisons, 21 490 lignes au-delà de la première |

### Répartition par fabricant

| Code | Entrées | Commentaire |
|---|---|---|
| ET | 10 797 | Fabricant "officiel" (couvert par le sélecteur de l'app) |
| EF | 6 334 | idem |
| SE | 3 769 | idem |
| NS | 3 600 | idem |
| CKL | 3 463 | idem |
| Q | 2 426 | idem |
| HKP | 2 144 | idem |
| QVL | 36 | **non couvert** par le sélecteur actuel de l'app |
| *(vide)* | 28 | donnée manquante |
| FS | 14 | non couvert |
| VL | 11 | non couvert |
| BVL | 10 | non couvert |
| SN | 9 | non couvert |
| SF | 8 | non couvert |
| LKC | 6 | non couvert |
| CLK | 6 | non couvert |
| KL | 2 | non couvert |
| HKQ, FF, HKP64, Q68, CK | 1 chacun | non couverts, probables anomalies de saisie (ex. "HKP64" mélange code fabricant + taille) |

**163 entrées (0,5 %) utilisent un code fabricant qui n'existe pas dans le sélecteur actuel de l'application** (`MFR_LABELS` / `MFR_DISPLAY_ORDER` dans `LotSearch.jsx` ne couvrent que ET, EF, SE, NS, CKL, Q, HKP). Ces entrées sont **actuellement introuvables par un utilisateur** quel que soit le numéro de lot saisi, puisque le fabricant ne peut même pas être sélectionné.

### Répartition par branche

| Branche | Entrées |
|---|---|
| Heer | 14 560 |
| Luftwaffe | 7 764 |
| *(non renseignée)* | 5 791 |
| Waffen-SS | 2 338 |
| Polizei | 1 336 |
| Kriegsmarine | 879 |

### Répartition par modèle

M35 (12 166), M42 (11 136), M40 (9 342), *(non renseigné)* (23), M41 (1 — modèle très rare, à ne pas considérer comme une erreur de saisie sans vérification).

---

## 3. Vocabulaire fermé observé

`lot_tags` : exactement 8 valeurs — `SD` (16 803), `DD` (10 299), `HEER` (8 890), `ND` (6 540), `LW` (5 940), `SS` (3 048), `POLIZEI` (1 367), `KM` (795).

`sources` : 3 sources documentées — *Brian Ice Rev. 11 (V4)* (19 352 entrées), *V3 Master* (10 921), *GHV Research* (2 395). Chaque entrée référence au moins une source, aucune source fictive ou vide.

---

## 4. Analyse de `lot_number` — **constat critique pour la normalisation**

`lot_number` est **toujours une chaîne purement numérique** (aucune lettre, aucun séparateur) : 32 610 valeurs numériques pures, 58 valeurs nulles, zéro exception. Cela signifie que la chaîne `lot_number` a déjà subi une normalisation **en amont**, au moment de la constitution de la base, et que cette normalisation **supprime silencieusement tout préfixe alphabétique du marquage brut**.

### Anomalie majeure : collisions par troncature de préfixe

**2 866 entrées** ont un `lot_raw` commençant par une lettre suivie de chiffres (ex. `"B3260 SD"`, `"D155 ND"`, `"R741 DD"`). Dans ces cas, `lot_number` ne conserve que la partie numérique (`"3260"`, `"155"`, `"741"`), **en supprimant la lettre comme si elle n'existait pas**.

Conséquence vérifiée : **2 331 de ces 2 866 entrées** (81 %) produisent un `lot_number` identique à celui d'une **autre entrée réelle et distincte**, dont le `lot_raw` est purement numérique, pour le **même fabricant** (ex. fabricant NS : `"B3260 SD"` → `lot_number "3260"`, qui collisionne avec une entrée réelle `"3260"` sans préfixe).

**Impact sur le moteur actuel** : une recherche sur le numéro `"3260"` pour le fabricant `NS` retourne aujourd'hui, sans distinction, à la fois l'entrée réellement marquée `"3260"` et l'entrée réellement marquée `"B3260"` — deux marquages physiquement différents, présentés comme équivalents. **C'est un faux positif de fait, déjà présent en production**, et il concerne environ 7 % des entrées à préfixe alphabétique de la base.

Ceci est la justification concrète du principe de la Phase 2/3 de la Passe 4 : le niveau "EXACT" du nouveau moteur doit comparer le marquage **tel que saisi** contre `lot_raw` (ou une normalisation qui **préserve** la lettre), et ne jamais traiter la coïncidence de `lot_number` seul comme une correspondance exacte lorsque `lot_raw` diffère par un préfixe significatif.

### Anomalie mineure : troncature apparente

1 entrée détectée (fabricant NS, `lot_raw: "1 3260 SD"`, `lot_number: "1"`) où le numéro semble avoir été coupé en deux lors de la saisie/extraction (probablement `"13260"` scindé par un espace erroné). Non corrigée (aucune suppression ni modification automatique), mais à signaler pour vérification historique humaine.

---

## 5. Doublons

- **10 314 groupes** d'entrées strictement identiques sur (fabricant, numéro de lot, modèle, taille, branche) — 14 011 lignes au-delà du premier exemplaire de chaque groupe. Ces doublons ne sont **pas supprimés** (consigne explicite) ; ils reflètent probablement des saisies répétées depuis plusieurs sources ou des vérifications croisées légitimes (plusieurs entrées identiques avec des `sources` différentes ont été observées).
- **9 129 combinaisons** fabricant+lot avec plusieurs entrées dont au moins un autre champ diffère (modèle, taille, branche, décalques) — ce ne sont **pas des doublons** mais des variantes documentées du même numéro de lot sur des casques différents (cas légitime et attendu : un même lot de coques a pu équiper plusieurs tailles/modèles).

---

## 6. Incohérences identifiées (signalées, non corrigées)

1. **163 entrées** avec un code fabricant hors du sélecteur applicatif actuel (section 2).
2. **2 331 entrées** à risque de collision par troncature de préfixe alphabétique (section 4).
3. **1 entrée** avec un `lot_number` probablement tronqué (section 4).
4. **5 791 entrées** sans branche documentée (26,27 % — déjà géré par l'application comme catégorie "à confirmer" / `default`, pas une erreur mais une absence d'information réelle).
5. Valeurs de `size` non numériques résiduelles (`"??"`, `"Q"`, `"6?"`, 12+4+5 entrées) — anomalies de saisie mineures, sans impact sur la recherche par lot.
6. Le champ `documented` vaut `true` sur 100 % des entrées : **il ne distingue rien** en l'état et ne doit pas être utilisé comme critère de fiabilité tant qu'il n'est pas réellement peuplé avec des valeurs variées par une révision historique humaine.

Aucune de ces entrées n'a été supprimée ou modifiée. Un mécanisme de signalement (sans altération) est proposé en section « Limites et recommandations » du rapport de tests.

---

## 7. Conclusion de l'audit

La base est globalement saine (aucun champ manquant structurellement, sources toujours présentes, vocabulaire fermé cohérent), mais contient une faille de conception silencieuse et mesurable : la perte du préfixe alphabétique dans `lot_number` crée de vrais faux positifs pour ~2 300 entrées. C'est la priorité technique du nouveau moteur (Phase 2/3), détaillée dans `LOT_SEARCH_V4_SPEC.md`.
