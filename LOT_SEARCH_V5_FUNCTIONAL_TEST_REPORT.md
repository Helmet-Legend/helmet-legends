# LOT SEARCH V5 — Rapport de tests fonctionnels (Phase 4)

Date : 2026-12-08
Méthode : tests exécutés sur un environnement PostgreSQL 16 local et jetable (même méthode qu'en Phase 2/3), **aucune écriture sur le projet Supabase réel** dans cette phase. Complète et consolide les 15 scénarios déjà testés réellement en production en Phase 3.

## 1. Scénarios complémentaires exécutés (Phase 4)

| # | Scénario | Résultat |
|---|---|---|
| F1 | Soumission avec **plusieurs photographies** (2 photos de marquage + 1 photo générale) | ✅ 3 lignes `lot_submission_media` créées, toutes liées à la même soumission |
| F2 | Fichier invalide — type MIME non autorisé (`application/pdf`) | ✅ Rejeté par la contrainte SQL `check` (`mime_type`) |
| F2 | Fichier invalide — taille hors limite (> 15 Mo) | ✅ Rejeté par la contrainte SQL `check` (`file_size_bytes`) |
| F3 | Cycle complet de décision : mise en attente → demande d'info → acceptation | ✅ 3 lignes `lot_submission_reviews`, statut final `acceptee`, 3 entrées `lot_change_log` générées automatiquement (une par décision) |
| F4 | Refus motivé puis archivage | ✅ Statut final `archivee`, motif de refus conservé dans `public_comment`/`internal_notes` |
| F5 | Absence d'intégration automatique | ✅ `historical_facts` reste à 0 ligne après acceptation, `integrated_fact_id` jamais renseigné automatiquement |
| F6 | Contribution en doublon (deux utilisateurs, même marquage) | ✅ Les deux soumissions coexistent sans fusion ni rejet automatique |

Combinés aux 15 scénarios de la Phase 3 (soumission valide réelle, accès à la contribution d'un autre utilisateur, auto-attribution admin bloquée, suppression de médias vérifiée par 404, conservation du journal après purge), **l'ensemble des 15 tests obligatoires du cahier des charges Phase 3 + les compléments F1-F6 de la Phase 4 sont couverts**.

## 2. Nettoyage

Toutes les données créées pour ces tests (sur l'environnement local jetable uniquement) ont été supprimées en fin de script ; vérification finale : `submissions=0, media=0, reviews=0, admins=0`. Aucune donnée de test n'a été créée sur le projet Supabase réel dans cette phase, conformément à la consigne de ne pas modifier la production.

## 3. Limite assumée

Ces tests complémentaires n'ont pas été rejoués en conditions réelles de production (contrairement à la Phase 3), précisément parce que la consigne de cette Phase 4 interdit toute nouvelle écriture en production avant ton examen. Ils restent donc des tests de schéma/logique (identiques à celui réellement déployé, vérifié ligne à ligne), pas des tests d'intégration bout en bout sur l'infrastructure réelle.
