# HELMET LEGENDS — LOT SEARCH V5 — Rapport final de correction de sécurité

**Décision à l'entrée :** Phase 4 non validée. Mission : finaliser la correction de
`purge_expired_submissions()` sur deux points restants (fiabilité de `actor_id`, suppression
physique Cloudinary) et sécuriser le retour arrière. **Cette mission est une correction et une
validation, pas une autorisation de déploiement.**

## 1. Modifications réalisées

| Fichier | Contenu |
|---|---|
| `LOT_SEARCH_V5_SECURITY_FIX_FINAL.sql` | Colonnes de suivi Cloudinary sur `lot_submission_media` ; nouvelles fonctions `get_purge_eligible_media(actor_id)` et `mark_media_cloudinary_deleted(...)` (réservées `service_role`) ; `purge_expired_submissions()` réécrite pour ne supprimer en SQL que les soumissions dont tous les médias sont confirmés supprimés sur Cloudinary (ou absents) |
| `LOT_SEARCH_V5_SECURITY_ROLLBACK_SAFE.sql` | Retour arrière qui restaure l'état du premier correctif (`8db9dc6`), en conservant impérativement `REVOKE` PUBLIC/anon/authenticated + `GRANT` service_role sur `purge_expired_submissions` — jamais de réouverture |
| `supabase/functions/purge-submissions/index.ts` | Fonction Edge (non déployée) : vérifie l'identité serveur via JWT, vérifie les droits admin via `admin_users`, orchestre réservation → suppression Cloudinary par média → compte-rendu → purge SQL gatée |
| `LOT_SEARCH_V5_ACTOR_ID_SECURITY_REPORT.md` | Analyse détaillée de la sécurisation de `actor_id` |
| `LOT_SEARCH_V5_CLOUDINARY_PURGE_TESTS.md` | 15 scénarios de test, résultats détaillés |
| `LOT_SEARCH_V5_SECURITY_FIX_FINAL.patch` | `git diff` exact des fichiers modifiés/ajoutés |

**Aucun fichier existant du moteur V4.1, du référentiel documentaire ou des écrans React n'a été
modifié.** `src/` n'a reçu aucune modification dans cette mission (confirmé par `git diff --stat`
ci-dessous, §7).

## 2. Tests réellement exécutés

- **Environnement :** PostgreSQL 16 local jetable, créé puis détruit (`DROP DATABASE`) à la fin
  de la session de test. Schéma complet V5 + correctif appliqués avant chaque run.
- **15 scénarios** couvrant : refus `anon`/`authenticated` (direct), refus d'un `actor_id`
  falsifié, dry-run sans effet, purge réelle d'une soumission sans média, blocage d'une
  soumission avec médias non confirmés, échec simulé puis reprise réussie, idempotence de la
  réservation, non-régression sur les soumissions `acceptee`/`soumise`, cohérence du journal
  `lot_change_log`, vérification `has_function_privilege` post-migration.
- **Résultat : 15/15 PASS, 0 échec.** Journal brut intégral : `test_final_raw_output.log` (fourni
  dans l'archive, non modifié après exécution).
- **Rollback testé séparément** sur le même type d'environnement : après exécution, les privilèges
  effectifs restent `anon=false, authenticated=false, service_role=true` — le retour arrière ne
  réintroduit jamais la vulnérabilité.
- **Build/lint** du dépôt : `pnpm run build` et `pnpm run lint` exécutés après les modifications,
  sans erreur — confirmation qu'aucune régression n'a été introduite côté application (attendu,
  puisque `src/` n'a pas été touché).

## 3. Tests non réalisables (honnêteté de portée)

Voir le détail dans `LOT_SEARCH_V5_CLOUDINARY_PURGE_TESTS.md` §"Tests non réalisables" et
`LOT_SEARCH_V5_ACTOR_ID_SECURITY_REPORT.md` §5. En résumé :

1. **Aucun appel réseau réel à l'API Cloudinary** — ni en production, ni sur un environnement de
   test isolé, faute d'identifiants Cloudinary de test disponibles dans cette session. La
   fonction `deleteCloudinaryResource()` est écrite et relue contre la documentation Cloudinary,
   mais jamais exécutée.
2. **Aucune exécution réelle de la fonction Edge** dans un runtime Deno/Supabase — ni déployée,
   ni invoquée. Sa logique d'orchestration a été vérifiée par lecture ligne à ligne et par
   correspondance avec les appels RPC testés en §2.
3. **Aucune vérification JWT réelle** (`supabase.auth.getUser`) en conditions de production.

Ces limitations découlent directement des contraintes de la mission (pas de déploiement, pas de
production en écriture) et de l'absence d'un compte Cloudinary de test dédié — elles ne sont pas
masquées : la Phase 4 ne doit pas être déclarée close sur la base d'une démonstration Cloudinary
de bout en bout qui n'a pas eu lieu.

## 4. Risques résiduels

- **Démonstration Cloudinary de bout en bout non faite** (point ci-dessus) — c'est le risque
  résiduel principal. Avant tout déploiement réel, il est recommandé d'exécuter la fonction Edge
  une fois dans un environnement Supabase de staging avec un dossier Cloudinary de test dédié
  (`lot-submissions-test/...`, jamais le préfixe de production) et de vérifier manuellement,
  depuis le dashboard Cloudinary, qu'une ressource test disparaît bien après l'appel.
- **`is_admin(uuid)` reste exposée à `PUBLIC`/`anon`/`authenticated`** — décision déjà prise et
  justifiée dans le premier correctif (la révoquer casse les politiques RLS admin elles-mêmes) ;
  non modifiée ici, conformément à la demande ("ne pas modifier `is_admin(uuid)` sans analyse de
  ses dépendances").
- **Purge système automatique non conçue** — volontairement absente (aucun cron, aucune
  planification). Si elle devait être introduite un jour, elle nécessite un `actor_id` nul et un
  `action_type` dédié distinct d'une action humaine (cf. `LOT_SEARCH_V5_ACTOR_ID_SECURITY_REPORT.md` §6).
- **La fonction Edge dépend de variables d'environnement** (`SUPABASE_SERVICE_ROLE_KEY`,
  `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) qui devront être configurées comme secrets Edge
  Function Supabase au moment du déploiement réel (jamais commitées, jamais dans le code).

## 5. Procédures de reprise

- **Média en échec de suppression Cloudinary** (`CLOUDINARY_DELETION_FAILED`) : un nouvel appel à
  `get_purge_eligible_media(actor_id)` le re-réserve automatiquement (il n'est exclu que s'il est
  déjà `CLOUDINARY_DELETED` ou `CLOUDINARY_DELETION_IN_PROGRESS`) — aucune intervention manuelle
  en base n'est nécessaire, un simple nouvel appel de la fonction Edge suffit (testé : T8→T10).
- **Soumission bloquée** (médias non confirmés) : reste visible dans le résultat de
  `purge_expired_submissions` avec l'action `IGNORÉE (...)`, et dans `lot_change_log`
  (`submission_purge_skipped_media_pending`) — rien n'est perdu, la reprise consiste simplement à
  relancer le cycle réservation → suppression → purge.
- **Retour arrière complet** : `LOT_SEARCH_V5_SECURITY_ROLLBACK_SAFE.sql`, testé, vérifie
  lui-même les privilèges effectifs en sortie (3 dernières lignes du script).

## 6. Preuves de préservation des données

Pendant toute la durée de cette mission :
- Aucune requête d'écriture n'a été exécutée contre le projet Supabase réel (`ytaxxjlpkrcucduiltup`).
- Aucune ligne de `DATABASE_ULTIME_NORMALISEE.json`, aucune des 32 668 références, aucun des
  1 779 entrées atypiques ni des 9 380 groupes de doublons potentiels n'a été lue ni modifiée par
  ce correctif — il ne concerne que les tables Phase 3 (`lot_submissions`, `lot_submission_media`,
  `lot_change_log`) et deux fonctions nouvelles, toutes additives.
- Aucun fichier du moteur V4.1 (`src/utils/lotNumberNormalization.js`,
  `supabase/functions/search-lot-registry/index.ts`, `src/data/branchCompatibility.js`) n'a été
  ouvert ni modifié dans cette mission.
- Aucune activation de purge automatique (pas de cron, pas de planification).

## 7. Résultat des contrôles de privilèges (local, reproductible)

```
 anon_purge | authenticated_purge | service_role_purge | anon_eligible | authenticated_eligible | service_role_eligible | anon_mark | authenticated_mark | service_role_mark
------------+---------------------+---------------------+---------------+-------------------------+------------------------+-----------+---------------------+--------------------
 f          | f                   | t                   | f             | f                       | t                      | f         | f                   | t
```

(extrait de T14, `LOT_SEARCH_V5_CLOUDINARY_PURGE_TESTS.md`)

## 8. Distinction des environnements de test

- **Tests locaux (PostgreSQL jetable) :** logique SQL complète, 15/15 PASS — voir §2.
- **Tests Cloudinary isolés :** non réalisés — aucun environnement Cloudinary de test n'a été mis
  à disposition de cette session (voir §3).
- **Vérifications en production, lecture seule :** aucune effectuée dans cette mission (le
  premier correctif en avait fait, via `has_function_privilege`, contre le projet réel ; ce tour
  n'a nécessité aucun accès production, puisque rien n'y a encore été appliqué).

## 9. Conditions de validation — état actuel

| Condition de la demande | État |
|---|---|
| Fonction de purge inaccessible à `anon`/`authenticated` | ✅ vérifié localement |
| Identité de l'auteur vérifiée côté serveur | ✅ conçu et codé (fonction Edge), ⚠️ non exécuté en conditions réelles |
| Suppression Cloudinary démontrée de bout en bout sur environnement isolé | ❌ non fait (pas d'environnement disponible) |
| Erreurs Cloudinary gérées sans perte de traçabilité | ✅ vérifié localement (T8, T9, T10) |
| Retour arrière conserve les protections | ✅ vérifié localement |
| Tests de non-régression réussis | ✅ (`pnpm run build`/`lint`, tests SQL C/D) |
| Intégrité des 32 668 références confirmée | ✅ non touchées (aucune requête sur ces données) |

**Conclusion : la Phase 4 ne peut pas être déclarée close sur ce tour.** Le point bloquant
restant est la démonstration Cloudinary de bout en bout, qui nécessite soit un accès à un compte
Cloudinary de test (identifiants à fournir), soit l'autorisation explicite de tester sur un
sous-dossier isolé et nommé du compte existant (`dmdoihdah`) avec des ressources jetables créées
pour l'occasion et vérifiées supprimées après coup — ce choix revient à l'utilisateur.
