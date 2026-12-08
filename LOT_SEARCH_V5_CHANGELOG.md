# LOT SEARCH V5 — Changelog

## Phase 0 — Audit (2026-12-08)
- Audit des 163 entrées à fabricant non standardisé, statuts attribués selon le vocabulaire V5.
- Baseline quantitatif de référence établi : 32 668 références, 21 fabricants distincts.
- Aucun changement de code.

## Phase 1 — Conception (2026-12-08)
- Modèle de données complet (8 tables métier + `lot_reference_registry`).
- Proposition SQL, politiques RLS (description), système de provenance documentaire, système d'alias fabricants, parcours utilisateur, maquettes d'interface, plan de migration.
- Aucune migration appliquée.

## Phase 2 — Schéma testé (2026-12-08)
- 4 arbitrages intégrés (fabricants vides, attribution admin, rétention/purge, Cloudinary).
- Correctif : `lot_submission_reviews` découplée de `lot_submissions` par cascade (le journal de modération survit à une purge).
- Tests réels sur PostgreSQL local jetable (15 scénarios), aucune migration sur le vrai projet Supabase.

## Phase 3 — Contributions et modération (2026-12-08)
### Ajouté
- Migrations appliquées en production (additives uniquement) : schéma complet des 12 tables V5, politiques RLS, fonction de purge (non activée), fonctions `is_admin`/`am_i_admin`/`get_my_submission_reviews`.
- Amorçage de données : 15 lignes `manufacturer_aliases` (reprise de l'audit Phase 0), 1 ligne `lot_data_versions` (baseline 32 668).
- `src/screens/SubmitLotMarking.jsx` — formulaire de contribution.
- `src/screens/MyLotSubmissions.jsx` — suivi des contributions.
- `src/screens/LotModeration.jsx` — tableau de bord de modération (accès admin).
- `src/utils/cloudinary.js` — fonction `uploadSubmissionMedia()`, préfixe isolé `lot-submissions/<submission_id>/...`.
- Liens « Signaler un marquage manquant » / « Mes contributions » / « Modération » (conditionnel admin) sur `LotSearch.jsx`.
- Documents : `LOT_SEARCH_V5_SUBMISSIONS_UI.md`, `LOT_SEARCH_V5_MODERATION_UI.md`, `LOT_SEARCH_V5_PHASE3_TEST_REPORT.md`, `LOT_SEARCH_V5_SECURITY_REPORT.md`, ce changelog.
- Captures d'écran réelles (`docs/lot-search-v5-screenshots/`).

### Corrigé
- 1 finding `ERROR` (vue `SECURITY DEFINER`) et 3 findings `WARN` (search_path mutable) détectés par l'advisor Supabase sur les objets introduits par V5, corrigés dans la même session.
- Bug découvert pendant le test E2E réel : `SubmitLotMarking.jsx`/`LotModeration.jsx` utilisaient `supabase.auth.getUser()` (appel réseau), remplacé par `supabase.auth.getSession()` (lecture locale, plus fiable et plus rapide).

### Non fait (explicitement hors périmètre Phase 3)
- Activation de la purge automatique en production.
- Modification du moteur V4.1 (aucune ligne touchée, régression rejouée : 3901 cas, 0 faux positif).
- Intégration automatique d'une soumission acceptée dans le référentiel documentaire — reste une action éditoriale séparée.
- Fusion automatique de fabricants, suppression de références existantes.

## Phase 4 — Validation (2026-12-08, corrigée après audit indépendant)
### Ajouté
- 7 rapports de clôture Phase 4 (fonctionnel, sécurité, non-régression, performance, intégrité, restauration, final).
- `LOT_SEARCH_V5_SECURITY_WARNINGS_REVIEW.md` — analyse individuelle des 28 avertissements Supabase, demandée par l'audit indépendant.
- Séquence de rollback corrigée et vérifiée (`LOT_SEARCH_V5_MIGRATION_PLAN.md` §4.1).

### Corrigé (suite à l'audit indépendant)
- Incohérence de chiffre de non-régression (5801 vs 9123) harmonisée : 9123 assertions devient la référence unique, origine de l'écart expliquée.
- Rapport de restauration corrigé (ne prétendait plus à tort qu'une correction documentaire restait en attente).
- Désynchronisation entre `LOT_SEARCH_V5_SQL_PROPOSAL.sql` (dépôt) et le code réellement déployé (3 fonctions sans `search_path` explicite dans le fichier source) détectée et corrigée.

### Finding critique identifié (non corrigé, consigne de non-modification de production)
- **`purge_expired_submissions()` exécutable par un appelant non authentifié (`anon`), fonction `SECURITY DEFINER` sans vérification d'identité interne.** Impact actuel nul (table vide), mais risque réel démontré. Correctif proposé, non appliqué — à traiter en priorité dans une passe séparée. **La Phase 4 reste non close tant que ce point n'est pas résolu.**
- Finding mineur complémentaire : `is_admin(uuid)` exposée en RPC public (oracle d'énumération).

## Référence de conformité
- Build et lint vérifiés avant chaque commit.
- Toutes les données de test créées en production (comptes, soumissions, médias) ont été supprimées après usage, vérifié à zéro résidu.
- Toutes les vérifications de la Phase 4 (initiale et corrigée) sont restées en lecture seule sur le projet Supabase réel.
