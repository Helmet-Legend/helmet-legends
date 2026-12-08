# LOT SEARCH V5 — Système de provenance documentaire

Statut : **Phase 1 — Conception.**
Date : 2026-12-08

## 1. Principe absolu

Une information historique n'est affichée comme fait établi que si elle est à la fois (a) rattachée à au moins une source identifiable et consultable, et (b) passée par une validation humaine explicite (`historical_facts.validation_status = 'validated'`). Tant que ces deux conditions ne sont pas réunies, l'information reste invisible du public (RLS, voir `LOT_SEARCH_V5_RLS_DESIGN.md`) ou visible uniquement avec un marquage explicite de son statut provisoire côté interface de modération.

## 2. Typologie des sources (`historical_sources.source_type`)

| Valeur | Définition | Exemple |
|---|---|---|
| `book` | Ouvrage publié, imprimé ou numérique, avec auteur et éditeur identifiables. | Un ouvrage de référence sur les casques M42. |
| `archive` | Document d'archive original (registre de production, correspondance d'époque, document militaire). | Un registre d'inspection d'arsenal. |
| `museum` | Fiche ou catalogue d'un musée identifié. | Catalogue d'exposition d'un musée militaire. |
| `academic` | Publication universitaire ou revue à comité de lecture. | Article de revue d'histoire militaire. |
| `manufacturer_document` | Document émanant directement du fabricant historique (catalogue, correspondance commerciale). | Catalogue d'arsenal d'époque. |
| `specialist_publication` | Publication spécialisée de collectionneurs, non académique mais reconnue dans le milieu (ex. travaux de référence cités dans la base actuelle, comme « Brian Ice Rev. 11 » ou « GHV Research »). | Les deux sources déjà citées dans `DATABASE_ULTIME_NORMALISEE.json`. |
| `other` | Toute source ne correspondant à aucune catégorie ci-dessus — à documenter dans `notes` plutôt que de forcer une catégorie inexacte. | — |

## 3. Niveau de primauté (`historical_sources.source_tier`)

Distinct du type, car un même type peut être primaire ou secondaire :

- **`primary`** (source primaire) : document produit à l'époque des faits, ou document officiel direct (registre d'archive, document de fabricant d'origine). Ne doit être attribué qu'après vérification explicite — par défaut, une source est créée en `unverified`.
- **`secondary`** (source secondaire) : interprète, compile ou synthétise des sources primaires (ouvrage de référence moderne, publication spécialisée analysant des archives). **Une source secondaire ne doit jamais être présentée comme une archive primaire** — règle explicite du cahier des charges, appliquée ici en forçant la distinction de `source_tier` indépendamment du `source_type` (ex. un `book` peut être `secondary` même s'il cite des archives).
- **`unverified`** (valeur par défaut à la création) : la nature primaire/secondaire de la source n'a pas encore été établie par un administrateur. Une source `unverified` peut toujours être citée par un fait, mais ce fait ne peut dépasser `confidence = 'low'` tant que la source elle-même reste `unverified` (règle applicative, voir §5).

## 4. Niveaux de confiance (`historical_facts.confidence`)

Repris exactement du cahier des charges V5 (§5) :

| Niveau | Définition | Condition d'attribution |
|---|---|---|
| **Élevé** (`high`) | Information confirmée par des sources solides et concordantes. | Au moins deux sources de `source_tier` différent de `unverified`, dont au moins une `primary`, sans contradiction connue sur ce champ. |
| **Moyen** (`medium`) | Information soutenue par une source spécialisée crédible, mais nécessitant une confirmation complémentaire. | Au moins une source `secondary` ou `specialist_publication` non `unverified`, sans confirmation croisée. |
| **Faible** (`low`) | Hypothèse ou interprétation qui ne peut pas être considérée comme établie. | Source(s) `unverified`, ou interprétation structurelle sans source bibliographique directe (ex. observations §3 de `LOT_SEARCH_MANUFACTURER_AUDIT_V5.md`). |
| **Non vérifié** (`unverified`) | Information enregistrée, mais dont la source ou la validité reste à confirmer. | Valeur par défaut à la création de tout `historical_fact`, avant toute revue administrative. |

**Important — indépendance vis-à-vis du moteur de recherche** : ce niveau documentaire ne modifie jamais `match_type` (EXACT/NORMALISÉ/PROCHE/NON TROUVÉ) retourné par le moteur V4.1. Un résultat EXACT peut n'avoir qu'une documentation `low` ou aucune documentation du tout ; un résultat PROCHE peut être accompagné d'une documentation `high` sur le fabricant associé. L'interface (voir `LOT_SEARCH_V5_UI_MOCKUPS.md`) présente ces deux informations dans des blocs visuellement distincts, jamais fusionnés dans un badge unique.

## 5. Règle de cohérence confiance / primauté des sources

Contrôle applicatif (à l'interface de modération, en complément des contraintes SQL qui ne peuvent pas exprimer cette règle relationnelle complexe directement) :

- Un fait ne peut être marqué `confidence = 'high'` que si toutes ses sources liées ont `source_tier in ('primary', 'secondary')` (aucune `unverified`), et qu'au moins une est `primary`.
- Un fait ne peut être marqué `confidence = 'medium'` que si au moins une source liée a `source_tier != 'unverified'`.
- Si toutes les sources liées à un fait sont `unverified`, le fait est automatiquement plafonné à `confidence = 'low'` par l'interface d'administration (le champ reste modifiable par un administrateur qui jugerait `unverified` plus honnête, mais l'interface ne propose jamais `high`/`medium` tant que ce plancher n'est pas atteint).

## 6. Contradictions entre sources

- Le modèle ne force **jamais** une valeur unique par `(subject, field)` : plusieurs lignes `historical_facts` peuvent coexister pour le même sujet et le même `field`, avec des `value` différentes, chacune avec ses propres sources et son propre niveau de confiance.
- L'interface de documentation historique (voir `LOT_SEARCH_V5_UI_MOCKUPS.md`, bloc « Observations ») affiche explicitement les contradictions détectées plutôt que de n'en montrer qu'une — avec un libellé du type « Sources contradictoires sur ce point » lorsque plusieurs faits validés existent pour le même sujet/champ avec des valeurs différentes.
- Aucune fusion ou arbitrage automatique entre faits contradictoires. Un administrateur peut, s'il le souhaite, marquer l'un des faits `rejected` avec justification dans `notes` et trace dans `lot_change_log`, mais ce n'est jamais une opération automatique.

## 7. Informations incomplètes

- Une référence bibliographique incomplète (ex. titre sans auteur ni année) reste acceptée dans `historical_sources` — les colonnes `author`, `publisher`, `publication_year`, `page`, `url` sont toutes nullables. **Rien n'est inventé pour compléter une référence incomplète.**
- Un `historical_fact` dont la source est incomplète hérite de la limitation de confiance décrite en §5 (une source incomplète reste `unverified` par défaut tant qu'un administrateur ne confirme pas explicitement sa nature, après vérification — compléter arbitrairement une référence pour la faire paraître plus solide est exactement le risque que cette règle neutralise).

## 8. Source inaccessible

- `historical_sources.url` est nullable précisément pour couvrir le cas d'une source physique (ouvrage papier, archive non numérisée) qui n'a pas d'URL. L'absence d'URL n'empêche pas la citation de la source, mais l'interface doit indiquer clairement « Source non consultable en ligne » plutôt que de laisser un lien cassé ou un vide ambigu.
- Si une URL existe mais devient inaccessible après coup (lien mort), c'est un cas de maintenance documentaire (Phase 3+), pas un cas traité différemment au niveau du modèle de données — `is_archived` permet de retirer une source de la mise en avant sans la supprimer.

## 9. Cas de test documentaires prévus (Phase 4)

Repris du cahier des charges §11 :
1. Information avec source valide → `confidence` cohérent avec §5, visible publiquement une fois `validated`.
2. Information sans source → ne peut jamais atteindre `validated` (bloqué par le trigger SQL `check_historical_fact_has_source`).
3. Sources contradictoires → les deux faits restent visibles et signalés comme contradictoires (§6).
4. Source inaccessible (pas d'URL) → acceptée, affichage « non consultable en ligne ».
5. Source secondaire → jamais affichée comme source primaire (contrôle `source_tier` indépendant de `source_type`, §3).
6. Référence bibliographique incomplète → acceptée telle quelle, jamais complétée par invention, confiance plafonnée à `low`/`unverified` tant que non confirmée.
