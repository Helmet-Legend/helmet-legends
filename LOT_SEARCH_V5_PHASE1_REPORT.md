# LOT SEARCH V5 — Rapport de clôture Phase 1 (Conception)

Date : 2026-12-08
Statut : **Phase 1 livrée sous forme de conception et de propositions uniquement. En attente de validation explicite avant Phase 2.**

## 1. Rappel du périmètre autorisé

Autorisation reçue : « Produire une conception technique et fonctionnelle complète de la V5, sans implémenter de modification en production. » Baseline Phase 0 confirmé comme référence à préserver : 32 668 références, 21 fabricants distincts, 1 779 entrées atypiques, 9 380 groupes de doublons potentiels — tous à conserver sans dédoublonnage automatique. Statuts des 163 entrées non standardisées confirmés inchangés.

## 2. Livrables produits

| Livrable | Contenu |
|---|---|
| `LOT_SEARCH_V5_DATABASE_DESIGN.md` | 8 tables métier + 1 table d'infrastructure (`lot_reference_registry`) documentées : rôle, colonnes, PK/FK, contraintes, index, relations, règles de suppression/conservation. |
| `LOT_SEARCH_V5_SQL_PROPOSAL.sql` | DDL complet proposé (tables, contraintes, index, triggers, fonction de contrôle d'intégrité). **Non exécuté.** |
| `LOT_SEARCH_V5_RLS_DESIGN.md` | Politiques RLS table par table, rôle administrateur (`admin_users`, jamais auto-attribuable), contrôle d'accès médias, prévention des injections. |
| `LOT_SEARCH_V5_DATA_PROVENANCE.md` | Typologie des sources, distinction primaire/secondaire/non vérifiée, niveaux de confiance et leurs conditions d'attribution, gestion des contradictions, indépendance stricte entre niveau documentaire et statut de correspondance moteur. |
| `LOT_SEARCH_V5_MANUFACTURER_ALIASES.md` | Système d'alias sans fusion automatique, cycle de vie des statuts, reprise des 163 entrées de l'audit Phase 0, un point d'arbitrage explicite laissé ouvert (§6). |
| `LOT_SEARCH_V5_USER_FLOWS.md` | Parcours de contribution, parcours de modération, processus d'intégration contrôlée en 7 étapes (reprise fidèle du cahier des charges), journalisation systématique. |
| `LOT_SEARCH_V5_UI_MOCKUPS.md` | Maquettes textuelles des 8 interfaces demandées, charte graphite/bronze/ivoire respectée, confirmation que l'écran de recherche principal reste visuellement inchangé. |
| `LOT_SEARCH_V5_MIGRATION_PLAN.md` | Ordre d'application proposé, contrôles d'intégrité à chaque étape, stratégie de retour arrière, conditions de passage en Phase 2. |
| Ce rapport | `LOT_SEARCH_V5_PHASE1_REPORT.md` |

## 3. Conformité aux interdictions de la Phase 1

| Interdiction | Respectée |
|---|---|
| Ne pas remplacer le référentiel actuel | Oui — `lot_reference_registry` s'y rattache en lecture, ne le duplique pas en écriture. |
| Ne pas réécrire les identifiants existants | Oui — aucun identifiant n'existait ; l'identifiant proposé est additif et dérivé, jamais imposé au JSON. |
| Ne pas supprimer de références | Oui — aucune suppression proposée ni effectuée. |
| Ne pas fusionner automatiquement les fabricants | Oui — `manufacturer_aliases` ne permet que des propositions humaines, jamais d'effet automatique sur la recherche. |
| Ne pas transformer les doublons potentiels en suppressions | Oui — `lot_submissions.duplicate_of_reference_id` ne fait qu'un lien documentaire, aucune suppression de référence. |
| Ne pas modifier le moteur V4.1 | Oui — aucune ligne de `src/utils/lotNumberNormalization.js`, `supabase/functions/search-lot-registry/index.ts` ou `src/data/branchCompatibility.js` n'a été touchée. |
| Aucune migration SQL appliquée en production | Oui — `LOT_SEARCH_V5_SQL_PROPOSAL.sql` est un fichier de proposition, jamais soumis à `apply_migration`. |
| Aucune modification du référentiel existant | Oui — `DATABASE_ULTIME_NORMALISEE.json` n'a pas été ouvert en écriture durant cette phase. |

## 4. Points nécessitant une décision explicite avant la Phase 2

1. **Représentation des 28 entrées à fabricant vide dans `manufacturer_aliases`** (`LOT_SEARCH_V5_MANUFACTURER_ALIASES.md` §6) : une seule ligne `raw_code = ""` (recommandé) ou une distinction fine à un autre niveau du modèle.
2. **Mécanisme concret d'attribution du rôle administrateur** (`LOT_SEARCH_V5_RLS_DESIGN.md` §2) : opération manuelle hors application — à confirmer comme acceptable, ou à remplacer par une procédure plus formelle si l'équipe grandit.
3. **Politique de rétention des soumissions refusées/archivées** (`LOT_SEARCH_V5_DATABASE_DESIGN.md` §5) : aucune durée n'est fixée dans cette conception — à définir avant la Phase 3 si une purge automatique est souhaitée.
4. **Préfixe de stockage Cloudinary dédié aux soumissions** (`LOT_SEARCH_V5_RLS_DESIGN.md` §4) : proposé (`lot-submissions/<submission_id>/...`) mais non implémenté, à confirmer en Phase 2/3.

## 5. Prochaine étape

Conformément à la règle de déroulement obligatoire, **la Phase 2 (développement des sources et informations historiques, sans toucher au moteur V4.1) ne démarre qu'après validation explicite de cette conception** — en particulier des 4 points ouverts ci-dessus.
