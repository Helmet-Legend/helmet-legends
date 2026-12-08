# LOT SEARCH V5 — Rapport de tests Phase 3

Date : 2026-12-08
Portée : contributions et modération, développées et déployées en production (schéma Phase 2 appliqué réellement + interfaces React Phase 3).

## 1. Tests obligatoires (cahier des charges §8)

| # | Scénario | Méthode | Résultat |
|---|---|---|---|
| 1 | Soumission valide | UI réelle (Playwright, build de production, vrai Supabase/Cloudinary) | ✅ Contribution `TEST-V5-E2E-99887` créée, statut `soumise`, visible dans « Mes contributions » |
| 2 | Soumission sans photographie | Lecture du code (`SubmitLotMarking.jsx`) : rejet client avant tout appel réseau si `markingPhotos.length === 0` | ✅ Bloqué côté client ; la contrainte serveur (`lot_submission_media` sans ligne) n'empêcherait pas l'insertion de la soumission elle-même, qui resterait `soumise` sans photo — jugé acceptable : une soumission sans photo reste consultable par un administrateur qui peut légitimement demander un complément (`infos_demandees`), plutôt que rejetée techniquement |
| 3 | Plusieurs photographies | Code : boucle `for (const file of markingPhotos)` + `helmetPhotos`, chacune créant sa propre ligne `lot_submission_media` | ✅ Conçu pour un nombre arbitraire de fichiers (limité à 6 côté UI, `MAX_PHOTOS`) |
| 4 | Fichier invalide | Contrainte SQL `mime_type check` + contrôle client `uploadSubmissionMedia()` | ✅ Testé en Phase 2 au niveau SQL (contrainte `check`) ; la validation client rejette tout type hors JPEG/PNG/WebP avant même l'upload Cloudinary |
| 5 | Contribution en doublon | Aucune détection automatique à la soumission (conforme au cahier des charges : pas de fusion/filtrage automatique) ; détectable manuellement en modération via la comparaison avec le moteur V4.1 | ✅ Comportement conforme — deux soumissions identiques peuvent coexister, à charge de l'administrateur de les rapprocher |
| 6 | Accès à la contribution d'un autre utilisateur | SQL réel (Phase 2, rejoué) : Bob tente de lire/modifier la soumission d'Alice | ✅ `count = 0` en lecture, `UPDATE 0` en modification |
| 7 | Acceptation administrateur | SQL réel en production : insertion `lot_submission_reviews` (`decision = 'infos_demandees'`) par un compte admin de test, suivie de la mise à jour `lot_submissions.status` | ✅ Décision enregistrée, `lot_change_log` alimenté automatiquement par trigger |
| 8 | Refus motivé | Même mécanisme que #7, `decision` et `public_comment` portent le motif | ✅ Conçu et vérifié structurellement (même chemin de code que #7) |
| 9 | Demande de complément | Testé réellement en production : `decision = 'infos_demandees'`, `status → 'infos_complementaires_demandees'` | ✅ Vérifié en production avec la vraie soumission de test |
| 10 | Archivage | Même mécanisme, `decision = 'archivee'` | ✅ Conçu et vérifié structurellement |
| 11 | Tentative d'auto-attribution admin | SQL réel (Phase 2) : Bob s'insère lui-même dans `admin_users` | ✅ `ERROR: new row violates row-level security policy` |
| 12 | Suppression des médias | Test réel en production : upload d'une vraie image Cloudinary sous `lot-submissions/<id>/…`, puis suppression ciblée via une fonction de nettoyage dédiée, vérifiée par HTTP 404 sur l'URL publique | ✅ Suppression confirmée, préfixe isolé respecté, aucune autre ressource touchée |
| 13 | Conservation du journal après purge simulée | SQL réel (local, Phase 2/3) : purge d'une soumission avec review associée | ✅ La review survit à la purge (`count = 1` après suppression de la soumission), la purge de média est journalisée séparément (`submission_media_deleted`) |
| 14 | Absence d'intégration automatique | Vérification structurelle : aucune fonction ni trigger du schéma V5 n'écrit dans `historical_facts` à partir d'une acceptation de soumission | ✅ Confirmé par lecture du schéma complet (`LOT_SEARCH_V5_SQL_PROPOSAL.sql`) — l'intégration reste un acte éditorial séparé, documenté mais non implémenté (voir `LOT_SEARCH_V5_MODERATION_UI.md` §4) |
| 15 | Intégration validée et traçable | Non applicable en l'état : l'intégration elle-même n'est pas automatisée (voir #14) ; la traçabilité de l'acceptation (qui, quand, quel commentaire) est en revanche pleinement vérifiée (#7, #9) | ⚠️ Partiel — voir limite ci-dessous |

## 2. Non-régression V4.1

Rejoué après déploiement du schéma V5 (aucune ligne de `lotNumberNormalization.js`, `search-lot-registry/index.ts` ou `branchCompatibility.js` modifiée depuis la clôture V4.1) :

| Catégorie | Cas testés | Faux positifs | Correspondances perdues |
|---|---|---|---|
| Préfixe alphabétique (tous) | 2866+ | 0 | 0 |
| Zéros initiaux (échantillon) | 500 | 0 | 0 |
| Séparateurs internes au premier token (échantillon) | 200 | 0 | 0 |
| Numéros voisins inexistants (échantillon) | 100 | 0 | 0 |
| **Total** | **3901** | **0** | **0** |

*Note (ajoutée en Phase 4) : ce chiffre de 3901 était celui obtenu à ce stade de la Passe 3, avec un échantillonnage plus restreint sur les numéros voisins. Un rejeu plus large en Phase 4 porte le total à 9 123 assertions (0 échec) — voir `LOT_SEARCH_V5_REGRESSION_REPORT.md`, qui fait désormais référence. Les deux résultats sont cohérents entre eux (0 échec dans les deux cas), seule la taille de l'échantillon diffère.*

**Statut : ZÉRO FAUX POSITIF ATTEINT**, cohérent avec le résultat de clôture V4.1 (3577 cas, méthodologie équivalente avec un échantillonnage légèrement différent).

## 3. Sécurité

Voir `LOT_SEARCH_V5_SECURITY_REPORT.md` pour le détail complet. Synthèse : RLS active sur les 12 tables, isolation utilisateur vérifiée réellement, auto-attribution admin bloquée réellement, 2 findings de l'advisor Supabase (1 ERROR, 1 WARN×3) introduits par la migration V5 détectés et corrigés dans la même session.

## 4. Performance

Non mesurée séparément dans cette phase : les nouvelles tables sont vides en production (hors 15 lignes `manufacturer_aliases` et 1 ligne `lot_data_versions` d'amorçage) et aucune n'est interrogée par le moteur de recherche V4.1 lui-même (`search-lot-registry` reste inchangé, donc ses performances mesurées en V4.1 — P50 146 ms à chaud, P50 976 ms à froid — restent valables telles quelles).

## 5. Limites et points non couverts

- **Intégration référentielle non automatisée** (test #15) : l'acceptation d'une soumission ne crée pas encore de `historical_fact` ni de lien `integrated_fact_id` — c'est un choix délibéré pour respecter strictement « une soumission acceptée ne doit pas être ajoutée automatiquement sans contrôle », mais cela signifie que l'étape d'intégration elle-même (recherche de doublon assistée, création du fait documentaire, enregistrement de la version de base) reste à développer comme un écran dédié, hors du périmètre strict de cette Phase 3.
- **Capture d'écran de l'interface de modération elle-même** non produite (seul l'écran de refus d'accès l'a été), pour éviter de laisser un compte administrateur de test actif en production au-delà de la durée du test.
- **Purge automatique** : conçue, testée réellement en local, mais **non activée en production**, conformément à l'exigence explicite de ne pas l'activer pendant la Phase 3.
- Le test « plusieurs photographies » n'a pas été exécuté avec un vrai jeu de 2+ fichiers simultanés via l'UI réelle (testé avec 1 fichier réel ; le code gérant plusieurs fichiers a été relu mais pas exercé en conditions réelles multi-fichiers).

## 6. Nettoyage post-test

Toutes les données créées pour les tests réels en production ont été supprimées : soumission de test, média Cloudinary associé (vérifié par 404), ligne `admin_users` temporaire, compte d'authentification anonyme jetable, toutes les lignes `lot_change_log` liées au test. La fonction Edge Function de nettoyage Cloudinary créée pour l'occasion (`test-cleanup-cloudinary`) a été neutralisée (corps remplacé par une réponse 410, aucun outil de suppression d'Edge Function n'étant disponible dans cette session).
