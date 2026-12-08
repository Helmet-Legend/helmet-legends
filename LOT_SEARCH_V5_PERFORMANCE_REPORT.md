# LOT SEARCH V5 — Rapport de performance (Phase 4)

Date : 2026-12-08
Méthode : invocation **en lecture seule** de l'Edge Function `search-lot-registry` déjà déployée (action `"search"`, aucune écriture, aucune donnée modifiée), **aucun redéploiement** effectué dans cette phase (contrairement aux mesures de cache froid des passes V4.1, qui nécessitaient de forcer un redémarrage d'instance — exclu ici pour respecter la consigne de n'apporter aucune nouvelle modification de production).

## 1. Cache chaud — 18 échantillons retenus

20 invocations consécutives ; les 2 premiers échantillons (1176 ms, 393 ms) exclus de l'analyse statistique car ils correspondent à la fin d'une période d'inactivité naturelle (cache encore en cours de stabilisation), pas à un état stationnaire.

```
108.1, 116.5, 117.1, 119.5, 123.6, 124.0, 128.1, 128.8, 134.3,
136.8, 146.9, 149.0, 149.7, 150.9, 152.3, 159.3, 161.6, 173.1  (ms)
```

| Statistique | Valeur |
|---|---|
| P50 | 135.6 ms |
| P95 | 163.4 ms |
| P99 | 171.2 ms |

Cohérent avec les mesures de clôture V4.1 (P50 = 146 ms) et de la Passe V4 (P50 = 115 ms) — aucune dégradation mesurable après le déploiement du schéma V5 (attendu : le moteur V4.1 et son cache en mémoire ne sont affectés par aucune des nouvelles tables, qu'il n'interroge jamais).

## 2. Cache froid — observation naturelle (non forcée)

Le premier échantillon de cette série (1176 ms) correspond à une invocation après une période d'inactivité suffisante pour que le cache de 10 minutes ait expiré naturellement — **aucun redéploiement n'a été effectué pour l'obtenir**. Cette valeur unique est cohérente avec les mesures de cache froid de la clôture V4.1 (976 ms, 881 ms, 1455 ms) et ne constitue pas une série statistiquement exploitable (un seul point), mais confirme l'absence de dérive par rapport aux mesures précédentes.

## 3. Tables V5 — impact nul confirmé

Les 12 nouvelles tables (vides ou quasi vides en production : 15 lignes `manufacturer_aliases`, 1 ligne `lot_data_versions`) ne sont interrogées par aucun chemin de code du moteur de recherche (`search-lot-registry`), qui continue de ne lire que le fichier JSON statique. Le temps de réponse mesuré est donc, par construction, insensible à la Phase 3/4 — confirmé empiriquement par les chiffres ci-dessus.

## 4. Limite assumée

Une mesure de cache froid rigoureuse (plusieurs échantillons) nécessiterait de forcer plusieurs redéploiements de l'Edge Function, ce qu'interdit la consigne « aucune nouvelle modification de production » de cette phase. Cette mesure reste donc partielle, volontairement, et devra être complétée si une Phase 5 l'exige.
