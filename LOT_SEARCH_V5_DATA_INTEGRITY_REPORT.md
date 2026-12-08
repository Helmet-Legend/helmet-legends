# LOT SEARCH V5 — Rapport d'intégrité des données (Phase 4)

Date : 2026-12-08
Méthode : exclusivement des requêtes `select` en lecture seule sur le projet Supabase réel, et une relecture directe du fichier `public/DATABASE_ULTIME_NORMALISEE.json`. **Aucune écriture effectuée.**

## 1. Conservation intégrale du référentiel (exigence non négociable de l'addendum V5)

| Mesure | Baseline (Phase 0, enregistré en production) | Valeur actuelle (relue directement) | Écart |
|---|---|---|---|
| Nombre total de références | 32 668 | 32 668 | **0** |
| Fabricants distincts | 21 (+ 1 clé vide) | 21 (+ 1 clé vide) | **0** |
| Répartition par fabricant | Voir `lot_data_versions.manufacturer_counts` | Recalculée directement depuis le fichier | **Identique à l'unité près sur les 22 clés** |

**Critère de validation rempli : le nombre total de références est identique au nombre initial, aucune exception n'a été nécessaire.**

## 2. Conservation des entrées atypiques et des doublons potentiels

- Les 1 779 entrées « atypiques » (contenu additionnel non interprété après extraction de clé) n'ont fait l'objet d'aucune suppression ni modification — ce chiffre dépend uniquement du contenu de `DATABASE_ULTIME_NORMALISEE.json`, inchangé (vérifié par l'empreinte SHA-256 constante avec les passes précédentes).
- Les 9 380 groupes de doublons potentiels (au sens de la clé de recherche fabricant+numéro) n'ont fait l'objet d'aucun dédoublonnage automatique — aucune fonction du schéma V5 ne supprime ni ne fusionne d'entrées du référentiel ; seule `purge_expired_submissions()` existe, et elle ne touche que `lot_submissions`/`lot_submission_media`/`lot_submission_reviews`, jamais `lot_reference_registry` ni le fichier JSON.

## 3. Fabricants non standardisés — conservation confirmée

Les 163 entrées auditées en Phase 0 restent toutes consultables par la recherche (aucune n'a été retirée du fichier JSON, aucune n'a été fusionnée). Les 15 lignes `manufacturer_aliases` créées en Phase 3 (amorçage de l'audit) sont intactes et inchangées depuis leur création :

```
select raw_code, validation_status, confidence from manufacturer_aliases order by raw_code;
```
→ 15 lignes, statuts identiques à ceux documentés dans `LOT_SEARCH_MANUFACTURER_AUDIT_V5.md` (Identité incertaine ×9, Doublon potentiel ×2, Non exploitable ×4).

## 4. Fonction de contrôle d'intégrité (`check_reference_integrity`)

Cette fonction compare deux lignes `lot_data_versions`. Une seule version est actuellement enregistrée en production (`2026-12-08-v5-phase0-baseline`) ; aucune seconde version n'a été créée dans cette phase pour respecter la consigne « aucune nouvelle écriture ». La fonction elle-même a été testée et validée fonctionnellement en Phase 2 (environnement local, avec deux versions synthétiques, détection correcte d'une régression simulée). Son application réelle contre une future version du référentiel reste à faire lors d'une prochaine mise à jour éditoriale du fichier JSON.

## 5. Traçabilité en cas de documentation absente

Conformément à l'exigence « permettre de retrouver une référence même si sa documentation est absente » : aucune des 32 668 références ne dépend de l'existence d'une ligne `historical_facts` pour rester trouvable — le moteur de recherche V4.1 continue d'opérer exclusivement sur le fichier JSON, indépendamment du contenu (actuellement vide) des tables documentaires.

## 6. Conclusion

**Aucune référence existante n'a disparu.** Le nombre total de références est resté strictement identique au nombre initial sur l'ensemble des trois phases déployées (0, 1 au sens conception, 2 et 3 au sens schéma réel). Aucune exception n'a été nécessaire ni tracée dans `lot_change_log` (table vide).
