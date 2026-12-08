# LOT SEARCH V5 — Cahier des charges technique et fonctionnel

Statut global : **Phase 0 (Audit) en cours de clôture — en attente de validation avant Phase 1.**
Date : 2026-12-08

Ce document suit le déroulement obligatoire défini dans le cahier des charges V5 : chaque phase y est documentée au fur et à mesure, avec son propre rapport de validation, avant passage à la phase suivante.

## 1. Rappel du principe absolu

Aucune information historique ne doit être inventée ou présentée comme certaine sans source suffisante. Le moteur V4.1 (normalisation, extraction de clé, règles de correspondance, règles de compatibilité fabricant/branche, performance) est **protégé** : aucune ligne de `src/utils/lotNumberNormalization.js`, `supabase/functions/search-lot-registry/index.ts` ou `src/data/branchCompatibility.js` n'a été modifiée dans le cadre de cette Phase 0, et ne doit l'être dans les phases suivantes que par une couche strictement additive (ajout d'informations documentaires en marge des résultats, jamais par modification des règles de correspondance elles-mêmes).

## 2. Phase 0 — Audit (ce document + audits associés)

### 2.1 État de l'architecture actuelle (rappel, aucun changement)

- Moteur de recherche : Edge Function `search-lot-registry` (Deno), base statique `public/DATABASE_ULTIME_NORMALISEE.json` (32 668 entrées, 16 Mo), chargée et indexée en mémoire avec cache de 10 minutes.
- Aucune table Postgres dédiée à la recherche de lot aujourd'hui : la base de référence vit uniquement dans le fichier JSON statique.
- Aucune notion de « fabricant » en tant qu'entité de base de données : le champ `manufacturer` est une simple chaîne de caractères dans chaque entrée JSON.
- Aucune table de contribution utilisateur, de source historique, ou de modération n'existe à ce jour.
- RLS est actif sur les tables existantes de l'application (helmets, messages, media_deletion_log, etc.) — aucune de ces tables n'est concernée par le moteur de recherche de lot.

### 2.2 Contrôle quantitatif de référence (obligatoire, addendum V5)

Mesuré directement sur `public/DATABASE_ULTIME_NORMALISEE.json`, à l'instant T0 de ce document (2026-12-08), avant toute modification. **Ces chiffres constituent la référence à laquelle chaque migration future devra être comparée**, conformément à l'addendum de conservation intégrale.

| Mesure | Valeur (T0) |
|---|---|
| Nombre total de références | **32 668** |
| Nombre de fabricants distincts (codes non vides présents dans `manufacturer`) | **21** (7 standard + 14 non standard) |
| Nombre de références sans fabricant identifié (`manufacturer` vide) | **28** |
| Nombre de références sans marquage brut (`lot_raw` vide) | **20** |
| Nombre de modèles de casque distincts (`model`) | **4** |
| Nombre de références à contenu additionnel non interprété (champ `extra` non nul après extraction de clé — « atypiques » au sens du moteur V4.1) | **1 779** |
| Nombre de groupes (fabricant + clé de recherche) comportant plus d'une entrée (doublons potentiels, au sens strict de la clé de recherche) | **9 380 groupes**, représentant **30 154 entrées** |
| Répartition par fabricant | ET: 10 797 · EF: 6 334 · SE: 3 769 · NS: 3 600 · CKL: 3 463 · Q: 2 426 · HKP: 2 144 · QVL: 36 · FS: 14 · VL: 11 · BVL: 10 · SN: 9 · SF: 8 · LKC: 6 · CLK: 6 · KL: 2 · HKQ: 1 · FF: 1 · HKP64: 1 · Q68: 1 · CK: 1 · (vide): 28 |
| Nombre d'entrées à fabricant non standard (hors ET/EF/SE/NS/CKL/Q/HKP) | **107** (+ 28 à fabricant vide = **135 + 28 = 163** entrées concernées par l'audit fabricants, voir `LOT_SEARCH_MANUFACTURER_AUDIT_V5.md`) |

**Important — lecture du chiffre « doublons potentiels » (9 380 groupes / 30 154 entrées) :** ce chiffre ne signifie PAS que 30 154 entrées sont des doublons à supprimer. Il s'agit du nombre d'entrées qui partagent une même clé de recherche normalisée (fabricant + numéro) avec au moins une autre entrée — ce qui est attendu et légitime dans ce référentiel : une même combinaison fabricant/numéro peut documenter plusieurs casques physiques distincts (sources multiples, exemplaires multiples, variantes de branche/insigne pour un même lot de production). Ce chiffre est fourni **à titre de référentiel quantitatif de contrôle**, pas comme une liste de suppression. Conformément à l'addendum V5, **aucun dédoublonnage automatique ne sera appliqué** — toute entrée signalée comme doublon potentiel reste consultable et ne peut être fusionnée ou supprimée que par décision explicite et documentée d'un administrateur, enregistrée dans `lot_change_log`.

**Critère de validation pour toute migration future** : après chaque migration (ajout de tables documentaires, enrichissement), le nombre total de références (32 668) et la répartition par fabricant ci-dessus doivent rester identiques ou supérieurs, sauf correction exceptionnelle explicitement autorisée et tracée dans `lot_change_log`.

### 2.3 Audit des 163 fabricants non standardisés

Voir `LOT_SEARCH_MANUFACTURER_AUDIT_V5.md` (document séparé). Résumé : 14 codes fabricant non standard non vides (107 entrées) + 28 entrées à fabricant vide, classés selon le vocabulaire de statuts V5 (Identité incertaine : 97 ; Doublon potentiel : 2 ; À examiner : 2 ; Non exploitable : 29). Aucune fusion automatique appliquée ; toutes les observations structurelles suspectes (permutations LKC/CLK/CKL, contamination HKP64/Q68, anomalie de colonne sur 2 entrées vides) sont documentées mais non appliquées, réservées à l'examen humain en Phase 1.

### 2.4 Ce que la Phase 0 n'a PAS fait (conformité)

- Aucune ligne de code du moteur de recherche (V4.1) modifiée.
- Aucune migration SQL appliquée.
- Aucune Edge Function déployée ou modifiée.
- Aucune entrée de la base supprimée, fusionnée ou masquée.
- Aucune interface utilisateur modifiée.

### 2.5 Clôture de Phase 0 — en attente de validation

Conformément à la règle de déroulement obligatoire (« Ne pas passer à la phase suivante sans rapport de validation de la précédente »), la Phase 1 (conception du modèle de données, des règles de provenance et des interfaces) ne sera entamée qu'après validation explicite des livrables de Phase 0 :

- `LOT_SEARCH_V5_SPEC.md` (ce document, section 2).
- `LOT_SEARCH_MANUFACTURER_AUDIT_V5.md`.

## 3. Phases suivantes (aperçu, non engagées)

Les sections correspondant aux Phases 1 à 5 (conception du modèle de données, développement documentaire, contributions/modération, validation, déploiement progressif) seront rédigées et complétées au fur et à mesure de l'avancement, chacune précédée d'un rapport de validation de la phase précédente, conformément à la section 13 du cahier des charges V5. Elles ne sont pas détaillées ici tant que la Phase 0 n'est pas validée.
