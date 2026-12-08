# LOT SEARCH V4.1 — Rapport de régression

Date : 2026-12-08
Portée : vérification non-régressive du moteur de recherche par numéro de lot (V4) sur l'ensemble du jeu de données réel (`DATABASE_ULTIME_NORMALISEE.json`, 32 668 entrées), avant intégration des correctifs V4.1.

## 1. Méthodologie

Un harnais de test Node (`regression_suite.mjs`, script interne, non livré en production) charge directement les fonctions réelles `extractLotKey()` et `normalizeLotNumber()` utilisées par le moteur (copie du module `src/utils/lotNumberNormalization.js`), ainsi que la base de données complète. Il reconstruit le même index en mémoire que celui utilisé par l'Edge Function (`entry -> { key, extra }` via `extractLotKey(entry.lot_raw)`), puis exécute quatre familles de cas :

1. **Cas à préfixe alphabétique (2 866 entrées)** — pour chaque entrée dont `lot_raw` commence par une lettre : vérifie (a) qu'une recherche sur le seul nombre (sans préfixe) ne produit **pas** de faux positif EXACT sur cette entrée, et (b) qu'une recherche sur le marquage complet retrouve bien l'entrée.
2. **Cas à zéros initiaux (417 entrées)** — échantillon des numéros commençant par un ou plusieurs zéros, vérifiant que le zéro initial est préservé dans la clé et dans la correspondance.
3. **Cas de séparateurs (194 entrées)** — échantillon de marquages contenant espace, tiret ou barre oblique, vérifiant la normalisation symétrique saisie/stockage.
4. **Cas de numéros voisins (100 entrées)** — échantillon vérifiant qu'un numéro proche d'un numéro existant (mais distinct) n'est jamais remonté en EXACT ou NORMALISÉ.

## 2. Anomalie découverte et investiguée

Le premier passage du harnais a signalé 6 « correspondances légitimes perdues » sur deux marquages du fabricant Q contenant une barre oblique (`"R053/8?"`, `"T3339/0"`).

**Investigation :**
- Le harnais de test lui-même reconstruisait naïvement le marquage « complet » attendu via une regex simplifiée (lettre + chiffres), ignorant le caractère `/` littéral que `extractLotKey()` conserve réellement dans le premier token.
- Après correction du harnais pour utiliser la vraie sortie de `extractLotKey(entry.lot_raw).key` comme référence, un bug réel et plus profond est apparu : `extractLotKey()` ne normalisait jamais sa propre sortie. Pour les 12 entrées de la base dont `lot_raw` contient une barre oblique, la clé stockée conservait le `/` littéral (`"R053/8?"`), alors que `normalizeLotNumber()` — appliquée à toute saisie utilisateur — supprime systématiquement les séparateurs. Résultat : même la saisie exacte du marquage historique, barre oblique incluse, ne pouvait jamais produire de correspondance (ni EXACT, ni NORMALISÉ).

Vérification directe :
```
avant correctif : clé stockée "R053/8?" | saisie normalisée "R0538?" | correspondance : false
après correctif : clé stockée "R0538?"  | saisie normalisée "R0538?" | correspondance : true
```

**Correctif appliqué** (synchronisé dans les deux copies — `src/utils/lotNumberNormalization.js` et `supabase/functions/search-lot-registry/index.ts`) : `extractLotKey()` repasse désormais le premier token par `normalizeLotNumber()` avant d'en faire la clé.

**Effet secondaire confirmé comme correct (non une régression)** : la saisie du marquage historique avec sa barre oblique littérale résout désormais sous le palier NORMALISÉ plutôt qu'EXACT, puisqu'une normalisation (suppression du séparateur) a été nécessaire — conforme à la définition du cahier des charges V4 : EXACT signifie « aucune transformation nécessaire ».

## 3. Résultat final (après correctif)

| Catégorie | Cas testés | Faux positifs | Correspondances légitimes perdues |
|---|---|---|---|
| Préfixe alphabétique | 2 866 | 0 | 0 |
| Zéros initiaux | 417 | 0 | 0 |
| Séparateurs | 194 | 0 | 0 |
| Numéros voisins | 100 | 0 | 0 |
| **Total** | **3 577** | **0** | **0** |

**Statut : ZÉRO FAUX POSITIF ATTEINT.**

Aucune correspondance légitime n'a été perdue par le correctif ; au contraire, 12 entrées auparavant injoignables (barre oblique) sont désormais accessibles via recherche normalisée.

## 4. Limites de ce rapport

- Le harnais de test réimplémente l'indexation du moteur en Node plutôt que d'appeler l'Edge Function en production ; il valide la logique de correspondance, pas le comportement HTTP de bout en bout (couvert séparément par `LOT_SEARCH_TEST_REPORT.md`).
- Les échantillons « zéros initiaux », « séparateurs » et « numéros voisins » sont des échantillons représentatifs, pas des populations exhaustives (contrairement au test « préfixe alphabétique » qui couvre les 2 866 cas réels à 100 %).
- Les 9 scénarios de non-régression de la Passe 3.1 restent couverts par `LOT_SEARCH_TEST_REPORT.md` (V4) et n'ont pas été modifiés par ce correctif V4.1.

## 5. Conformité aux contraintes V4.1

- Aucune entrée supprimée.
- Aucune fusion automatique de fabricant.
- Aucune règle fabricant/branche modifiée.
- Aucune suggestion proche transformée en correspondance exacte.
- Correctif appliqué dans les deux copies synchronisées (client + Edge Function), re-testé après modification.
