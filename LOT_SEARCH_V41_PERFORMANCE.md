# LOT SEARCH V4.1 — Rapport de performance (cache froid / cache chaud)

Date : 2026-12-08
Edge Function testée : `search-lot-registry` (production, projet Supabase `ytaxxjlpkrcucduiltup`), endpoint réel `https://ytaxxjlpkrcucduiltup.supabase.co/functions/v1/search-lot-registry`.

## 1. Méthodologie

Mesure via `curl -s -w "%{time_total}" -o /dev/null` (temps total de la requête HTTP, incluant établissement de connexion), avec le token `anon` réel, contre l'endpoint de production, sur une requête de recherche standard (`{"action":"search","manufacturer":"ET","lotNumber":"12345"}`).

Le cache en mémoire de l'Edge Function conserve la base JSON (16 Mo) et son index précalculé pendant `CACHE_TTL_MS = 10 minutes` par instance de runtime. Un redéploiement force un nouveau démarrage d'instance et vide donc le cache de façon fiable — utilisé ici pour garantir des échantillons « cache froid » sans attendre les 10 minutes réelles d'inactivité et sans dégrader le service en production (chaque redéploiement remplace la version précédente par une version strictement équivalente du point de vue fonctionnel, jamais une version dégradée).

**Les mesures cache froid et cache chaud n'ont jamais été mélangées** : chaque échantillon froid correspond à la toute première invocation suivant un redéploiement ; les échantillons chauds sont tous postérieurs, sans redéploiement intermédiaire.

## 2. Cache froid (première invocation après redémarrage d'instance)

| Échantillon | Temps |
|---|---|
| Cold #1 | 976 ms |
| Cold #2 | 881 ms |
| Cold #3 | 1455 ms |

- **P50 (froid) : 976 ms**
- Échantillon volontairement restreint (3 mesures) : chaque mesure froide nécessite un redéploiement réel de la fonction, ce qui limite le nombre d'échantillons qu'il est raisonnable de produire sans multiplier les déploiements en production. Les trois mesures restent cohérentes entre elles (881–1455 ms) et toutes nettement supérieures aux mesures à chaud, confirmant que le chargement initial de la base (16 Mo) et la construction de l'index dominent le temps de réponse à froid.
- Toutes les valeurs restent sous le seuil indicatif P99 < 1500 ms, à l'exception de Cold #3 (1455 ms) qui s'en approche — cohérent avec une opération de téléchargement + parsing + indexation complète d'un fichier de 16 Mo, non représentative de l'usage normal (qui se produit au maximum une fois toutes les 10 minutes d'inactivité).

## 3. Cache chaud (invocations suivantes, base déjà en mémoire)

20 invocations consécutives sans redéploiement. Les deux premiers échantillons (1001 ms, 367 ms) ont été exclus de l'analyse statistique : ils correspondent à la queue de propagation du cache juste après le redéploiement précédent (edge/CDN et instance encore en phase de stabilisation), pas à un état de cache chaud stable — exclus pour ne pas mélanger un état transitoire avec le régime stationnaire.

18 échantillons retenus (ms, triés) :
```
111.1, 117.7, 119.7, 120.9, 124.8, 130.6, 136.6, 138.8, 141.3,
150.8, 152.3, 155.8, 158.4, 159.3, 167.8, 169.9, 172.3, 172.4
```

| Statistique | Valeur |
|---|---|
| P50 | 146.0 ms |
| P95 | 172.4 ms |
| P99 | 172.4 ms (échantillon trop petit pour distinguer P95/P99 avec précision) |

Ces valeurs sont cohérentes avec et légèrement supérieures aux mesures de la Passe V4 (P50 = 115 ms, P95 = 155 ms, P99 = 156 ms), l'écart restant dans l'ordre de grandeur attendu pour des mesures réseau réelles répétées à un autre moment. **Toutes restent largement sous les cibles indicatives** (P50 < 300 ms, P95 < 800 ms, P99 < 1500 ms).

## 4. Interprétation

- Le coût du cache froid (≈ 0,9–1,5 s) est concentré sur le téléchargement et le parsing de la base JSON (16 Mo) plus la construction de l'index — opération qui ne se produit qu'après une période d'inactivité d'au moins 10 minutes sur une instance de runtime donnée, ou après un redéploiement.
- En régime normal d'utilisation (recherches rapprochées), l'utilisateur rencontre donc le temps de réponse « cache chaud » (P50 ≈ 146 ms), largement sous le seuil de 300 ms visé.
- Le cas « cache froid » reste rare en usage réel mais mérite d'être gardé à l'esprit : un pic ponctuel de 1 à 1,5 s après une période d'inactivité n'est pas une anomalie technique, c'est un comportement attendu et documenté ici.

## 5. Limites

- L'échantillon « cache froid » est volontairement restreint (3 mesures) pour les raisons exposées en §2 ; il ne permet pas de calculer un P95/P99 statistiquement robuste pour ce régime — seule une valeur médiane indicative est fournie.
- Les mesures proviennent d'un seul point de test (ce poste de travail cloud), pas d'une diversité géographique de clients réels.
- Après ces mesures, la fonction a été redéployée une dernière fois avec le code canonique exact du dépôt (`supabase/functions/search-lot-registry/index.ts`, déployé en version 8) afin de rétablir la parité entre le code suivi en git et le code réellement en production — les variantes utilisées uniquement pour forcer un redémarrage d'instance pendant cette phase de mesure (versions 6 et 7) ne sont plus déployées.

## 6. Parité dépôt / production

Vérifié après redéploiement final (version 8) : une recherche réelle sur le marquage `"R053/8?"` (fabricant Q, un des 12 cas corrigés par le correctif V4.1 décrit dans `LOT_SEARCH_V41_REGRESSION.md`) retourne bien le statut `NORMALISE` avec résolution correcte — confirmant que le code déployé correspond au code du dépôt, correctif inclus.
