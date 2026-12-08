# LOT SEARCH V4 — Rapport de tests

Date : 2026-12-08
Environnement testé : production (`search-lot-registry` v4, Supabase `ytaxxjlpkrcucduiltup`)
Méthode : appels HTTP réels contre l'Edge Function déployée, aucune donnée simulée côté serveur.

---

## 1. Résumé

**20/20 scénarios fonctionnels réussis**, exécutés réellement contre la production. Performance mesurée en conditions réelles (cache chaud) très en dessous des objectifs indicatifs.

| Objectif | Mesuré (cache chaud, 20 requêtes réelles) |
|---|---|
| P50 < 300 ms | **115 ms** |
| P95 < 800 ms | **155 ms** |
| P99 < 1500 ms | **156 ms** |

**Limite de mesure honnêtement signalée** : ces temps sont mesurés avec le cache en mémoire de l'Edge Function déjà chaud (TTL 10 min, inchangé depuis la Phase 6 V2). Le tout premier appel après expiration du cache implique un re-téléchargement et un re-parsing complet du fichier JSON de 16 Mo — ce cas "cache froid" n'a pas été mesuré séparément dans cette passe (il aurait fallu attendre l'expiration naturelle du TTL, 10 minutes, pour l'observer sans le provoquer artificiellement). Il reste documenté comme un point de vigilance, pas comme un problème résolu.

---

## 2. Correspondances (Niveaux 1 et 2)

| Test | Entrée réelle utilisée | Résultat |
|---|---|---|
| Numéro exact | NS 13260 | ✅ `EXACT`, 3 entrées retournées |
| Numéro avec espaces | NS "13 260" | ✅ `NORMALISE`, règle `separators_removed` tracée |
| Numéro avec tiret | NS "13-260" | ✅ `NORMALISE` |
| Numéro avec zéro initial | SE "0086" | ✅ `EXACT`, `lot_key` = "0086" (zéro préservé) |
| Numéro contenant des lettres | NS "B3260" | ✅ `EXACT`, uniquement les entrées dont `lot_key` = "B3260" (jamais les entrées "3260" nues) |
| Numéro connu avec plusieurs entrées | NS 13260 | ✅ 3 résultats distincts retournés, aucune fusion |

## 3. Absence de résultat (Niveau 4)

| Test | Résultat |
|---|---|
| Numéro inconnu (NS 99999999) | ✅ `NON_TROUVE` |
| Fabricant inconnu (ZZZZ) | ✅ `NON_TROUVE` |
| Numéro vide | ✅ `NON_TROUVE`, aucune requête inutile côté client (vérifié aussi dans l'UI) |
| Numéro invalide (`###///***`) | ✅ `NON_TROUVE`, aucune erreur serveur |
| Combinaison fabricant/numéro inexistante (EF 13260) | ✅ `NON_TROUVE` (aucune entrée EF ne porte ce numéro) |

## 4. Incohérences

| Test | Résultat |
|---|---|
| Fabricant incompatible avec branche (NS + Waffen-SS) | ✅ `compatibility.level = "never"`, bandeau "INCOHÉRENCE MAJEURE" affiché séparément du statut de correspondance (capture `v4_incoherence.png`) |
| Entrée avec données additionnelles non structurées (ET "3317 8 7") | ✅ `data_status = "donnees_insuffisantes"`, `extra` renvoyé ("8 7"), jamais fusionné au numéro |

## 5. Tests anti-invention

| Test | Résultat |
|---|---|
| 20 numéros aléatoires à 8 chiffres (90000000–99999999), fabricant ET | ✅ **0/20** retournés comme `EXACT` — aucune invention de correspondance |
| Référence proche jamais présentée comme confirmée (NS "3260" face à l'entrée réelle "B3260") | ✅ `status = PROCHE`, `exact` et `normalized` vides — c'est précisément le correctif de l'anomalie critique découverte en Phase 1 (audit, section 4) : avant cette passe, cette recherche aurait été un faux positif `EXACT` |

## 6. Robustesse

| Test | Résultat |
|---|---|
| Action inconnue envoyée à l'Edge Function | ✅ Erreur HTTP 400 explicite, pas de crash silencieux |
| 10 requêtes simultanées (même fabricant/numéro) | ✅ Les 10 répondent avec un statut cohérent, aucune réponse corrompue |
| Requête répétée 5 fois de suite | ✅ Résultat strictement identique à chaque fois (déterminisme confirmé) |
| Edge Function inexistante (URL erronée) | ✅ HTTP 404 propre — côté client, `supabase.functions.invoke` remonte une erreur, traitée comme `ERREUR_TECHNIQUE` (jamais `NON_TROUVE`) |
| Timeout réseau (`--max-time` très court) | ✅ Échec de connexion propre côté client (`exit 28`), même traitement `ERREUR_TECHNIQUE` |
| Réseau Supabase totalement indisponible (testé en conditions réelles, hôte bloqué côté sandbox) | ✅ Capture réelle `v4_erreur_technique.png` : message dédié "Impossible de charger la base de référence" + bouton RÉESSAYER, écran bien **distinct** de l'état "Aucun résultat trouvé" |

## 7. Non-régression — scénarios de la Passe 3.1

Les 9 scénarios de la Passe 3.1 ont été rejoués contre le moteur V4 :

| Scénario Passe 3.1 | Statut avec le moteur V4 |
|---|---|
| Sélection d'un fabricant | ✅ Inchangé, sélecteur conservé |
| NS 13260 (lot connu) | ✅ `EXACT`, 3 résultats (identique en substance à la Passe 3.1, enrichi du badge de statut) |
| Lot inconnu | ✅ `NON_TROUVE` |
| Recherche avec plusieurs correspondances (ET + "1") | ✅ Fonctionne, statut cohérent |
| Numéro vide | ✅ `NON_TROUVE`, aucune requête |
| Format incorrect | ✅ `NON_TROUVE`, pas d'erreur serveur |
| Erreur réseau | ✅ État dédié, jamais confondu avec absence de résultat |
| Fabricant incompatible avec la branche (NS + Waffen-SS) | ✅ Toujours détecté, texte du message mis à jour pour correspondre exactement à la formulation demandée par cette passe |
| Action `stats` (statistiques de production) | ✅ Inchangée, toujours fonctionnelle (32 668 entrées confirmées) |

**Aucune régression détectée.**

## 8. Captures réelles de l'interface

Toutes générées via Playwright contre un build local pointant la production Supabase réelle :

- `v4_exact.png` — badge EXACT, 3 résultats réels pour NS 13260.
- `v4_normalise.png` — badge NORMALISÉ avec explication de la règle appliquée.
- `v4_proche.png` — section "Aucune correspondance exacte — références proches à examiner", badge "PROCHE — NON CONFIRMÉ", raison explicite affichée.
- `v4_non_trouve.png` — écran dédié "Aucun résultat trouvé" conforme au texte imposé.
- `v4_incoherence.png` — bandeau "INCOHÉRENCE MAJEURE" affiché séparément des résultats.
- `v4_erreur_technique.png` — état d'erreur technique réel (réseau coupé), distinct de "aucun résultat".

## 9. Limites restantes

1. **Cache froid non mesuré séparément** (section 1) — premier appel après expiration du TTL de 10 minutes, non observé dans cette passe sans attente réelle.
2. **135 entrées (163 avec les 28 manufacturer vides) à fabricant non standard** (`QVL`, `BVL`, `LKC`, etc., cf. audit section 2) restent introuvables tant que le sélecteur de fabricant de l'interface n'est pas étendu — non traité dans cette passe (changement de périmètre fonctionnel non demandé explicitement, à arbitrer).
3. **Timeout serveur réel non simulé** : seul un timeout côté client a été testé (coupure volontaire). Un vrai dépassement de délai côté Edge Function (ex. base distante lente) n'a pas pu être provoqué sans dégrader intentionnellement un service réel.
4. **1 779 entrées avec contenu additionnel non structuré** (`extra` non nul) sont retournées avec le statut `DONNÉES INSUFFISANTES` plutôt qu'une tentative d'interprétation automatique — comportement voulu (ne jamais inventer), mais signifie que ces entrées n'apparaissent jamais comme un résultat "propre" EXACT même quand le numéro correspond exactement.
5. Les règles de compatibilité fabricant/branche ne couvrent que 6 fabricants sur les 7 du sélecteur (CKL absent, traité comme `undocumented` — jamais comme `ok` ni `never`, conformément à la consigne de ne pas inventer une règle manquante).

## 10. Anomalies corrigées par cette passe

- **Anomalie critique** (audit section 4) : perte silencieuse des préfixes alphabétiques créant 2 331 faux positifs potentiels — corrigée par la reconstruction de la clé de recherche depuis `lot_raw` (jamais depuis le `lot_number` tronqué de la base).
- Confusion possible entre "aucun résultat" et "erreur technique" dans l'ancien moteur — désormais deux statuts strictement distincts, jamais confondus (vérifié par test réel, section 6).
- Message d'incohérence fabricant/branche dupliqué entre `AddHelmet.jsx` et le moteur de recherche — centralisé dans `src/data/branchCompatibility.js` (source unique, versionnée).
