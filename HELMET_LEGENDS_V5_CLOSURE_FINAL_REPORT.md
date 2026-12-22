# HELMET LEGENDS — LOT SEARCH V5 — Audit final consolidé

**Document unique de décision. Ne propose aucune nouvelle correction au-delà du périmètre demandé.**

## 0. Verdict

> ## **VALIDÉ, SOUS UNE RÉSERVE EXPLICITE ET NON MASQUÉE**
>
> L'ensemble du dispositif de purge (restriction de privilèges, identité serveur vérifiée,
> cycle de vie Cloudinary tracé avec reprise sur interruption, protection contre le double
> traitement, retour arrière sécurisé) est **testé et conforme** sur l'environnement local
> disponible dans cette session — 16/16 scénarios demandés PASS, régression V4.1 9123/9123
> assertions sans faux positif ni perte de correspondance.
>
> **La seule réserve, inchangée depuis les livraisons précédentes et non résolue ici** : aucun
> environnement Cloudinary de test isolé n'a jamais été disponible dans cette session, donc
> **aucun appel réseau réel vers l'API Cloudinary n'a été exécuté**. Le dispositif SQL/Edge est
> prêt et cohérent, mais ce point précis reste **non testé en conditions réelles** — ce n'est pas
> un défaut trouvé, c'est une impossibilité matérielle de cette session (pas d'identifiants ni de
> compte Cloudinary de test fournis). La décision d'accepter ce risque résiduel avant mise en
> production appartient à l'utilisateur.

## 1. Défaut corrigé dans ce tour

**`mark_media_cloudinary_deleted()` — fenêtre TOCTOU entre vérification et écriture.**

Le correctif précédent vérifiait `id` + `status = IN_PROGRESS` + `reservation_token` dans un
`SELECT` séparé, puis exécutait l'`UPDATE` en ne filtrant que sur `id`. Entre les deux, une
réservation expirée aurait pu être reprise par un autre appel (nouveau jeton) sans que ce
premier appel ne le détecte — il aurait alors écrasé l'état du nouveau détenteur.

**Correction appliquée (`LOT_SEARCH_V5_SECURITY_FIX_FINAL.sql`, voir `LOT_SEARCH_V5_CLOSURE_FINAL.patch`) :**
chaque `UPDATE` (branche succès et branche échec) porte désormais lui-même la condition complète
(`id = p_media_id AND cloudinary_deletion_status = 'CLOUDINARY_DELETION_IN_PROGRESS' AND
cloudinary_reservation_token = p_reservation_token`), suivi de `GET DIAGNOSTICS v_rows = ROW_COUNT`.
Vérification et écriture sont désormais une seule opération atomique — plus de fenêtre possible.
Si `v_rows = 0` : aucun journal écrit (ni succès ni échec), aucune autre modification, retour
`false`. Si `v_rows > 0` : journal écrit, retour `true`.

**Comparaison avant/après :** voir `LOT_SEARCH_V5_CLOSURE_FINAL.patch` (diff exact, 74 lignes).

## 2. Vérification complète du dispositif (point 2 de la demande)

| Exigence | Vérifié comment | Résultat |
|---|---|---|
| Authentification admin vérifiée côté serveur, identité fiable | Relecture de `supabase/functions/purge-submissions/index.ts` : `supabase.auth.getUser()` sur le JWT, puis lecture `admin_users` via `service_role` | Conforme (code inchangé depuis le rapport précédent, non modifié dans ce tour car hors du défaut signalé) |
| Aucun `actor_id` fourni librement par le navigateur | Même relecture : `callerId` vient exclusivement de `auth.getUser()`, jamais de `req.json()` | Conforme |
| Fonctions sensibles réservées à `service_role` | Test 1/1b/1c + complément « droits effectifs » | Conforme : `anon=false, authenticated=false, service_role=true` sur les 3 fonctions |
| Aucun droit sensible pour `PUBLIC`/`anon`/`authenticated` | Idem + relecture des `REVOKE` explicites dans le SQL | Conforme |
| Réservation Cloudinary avec jeton unique | Test 7 (jeton généré par `gen_random_uuid()` à chaque appel) | Conforme |
| Expiration et reprise automatique | Test 10 (bail forcé expiré, repris, `attempts` 1→2) | Conforme |
| Protection contre le double traitement concurrent | Test 11 (deux connexions réelles séparées) + Test 12/12b (jeton obsolète, double appel) | Conforme |
| Journalisation exacte par appel | Test 14 + concurrence (journal filtré par `actor_id`, aucune entrée croisée) | Conforme |
| Vérification des erreurs RPC dans l'Edge Function | Relecture `index.ts` (§"Phase 2" : `markError` contrôlé, jamais avalé) + Test 13 | Conforme |
| Aucune suppression SQL avant confirmation Cloudinary | Test 6/9 (B bloquée tant qu'un média n'est pas `CLOUDINARY_DELETED`) | Conforme |
| Soumissions acceptées/en attente intactes | Test 15 | Conforme |
| Aucune suppression globale par préfixe Cloudinary | Relecture `deleteCloudinaryResource()` : un seul `public_id` exact par appel, jamais de motif | Conforme (code, non testé en réseau réel — voir §4) |

## 3. Batterie de tests finale — résultats bruts (16 scénarios demandés)

Fichiers fournis : `test_final_battery.sql` / `test_final_battery_raw_output.log` (tests 1–10,
12, 12b, 13–15, complément droits), `test_concurrency.sh` / `test_concurrency_raw_output.log`
(test 11), `rollback_final_raw_output.log` (test 16).

| # | Scénario | Résultat |
|---|---|---|
| 1 | Accès refusé anon (3 fonctions) | **PASS** |
| 2 | Accès refusé authenticated non-admin | **PASS** |
| 3 | Accès administrateur autorisé | **PASS** |
| 4 | Usurpation d'identité refusée (3 fonctions) | **PASS** |
| 5 | Dry-run sans suppression | **PASS** |
| 6 | Soumission sans média | **PASS** |
| 7 | Soumission avec plusieurs médias | **PASS** |
| 8 | Suppression Cloudinary réussie (simulée) | **PASS** |
| 9 | Échec Cloudinary (simulé) et reprise possible | **PASS** |
| 10 | Interruption après réservation, reprise après expiration | **PASS** (`attempts` 1→2) |
| 11 | Deux processus concurrents sur les mêmes médias | **PASS** (2 connexions PostgreSQL réelles, chaque média traité une seule fois) |
| 12 | Ancien jeton refusé après reprise par un autre processus | **PASS** (0 ligne modifiée, 0 journal de succès/échec) |
| 12b | Atomicité — double confirmation sur le même jeton (test complémentaire, preuve directe du correctif §1) | **PASS** (2ᵉ appel : `ROW_COUNT=0`, `false`, 1 seul journal de succès) |
| 13 | Échec RPC détecté et signalé (média inexistant) | **PASS** (`false`, aucune exception, aucun journal) |
| 14 | Journal cohérent, sans attribution croisée | **PASS** |
| 15 | Soumissions acceptées/en attente préservées | **PASS** |
| 16 | Retour arrière sécurisé | **PASS** (`anon=false, authenticated=false, service_role=true` après rollback) |

**Score : 16/16 PASS, 0 échec.**

Une anomalie de rédaction de test (pas de la fonction) a été détectée puis corrigée pendant
l'exécution : l'assertion du test 12 comptait initialement toute ligne de journal pour le média
concerné, y compris la ligne de réservation légitime (1 ligne, normale), au lieu de ne compter
que les lignes de succès/échec de suppression (0 ligne, correct). Corrigée dans
`test_final_battery.sql` avant la mesure finale.

## 4. Tests de non-régression — recherche de lots (V4.1)

```
$ node regression_suite_detailed.mjs
{
  "total_cases": 9123,
  "false_positives": 0,
  "lost_matches": 0,
  "status": "ZERO_FAUX_POSITIF_ATTEINT"
}
```
Sortie brute complète : `regression_9123_raw_output.json`. **9123/9123 assertions valides, aucun
faux positif, aucune perte de correspondance.** Aucun fichier du moteur V4.1
(`src/utils/lotNumberNormalization.js`, `supabase/functions/search-lot-registry/index.ts`,
`src/data/branchCompatibility.js`) n'a été modifié dans ce tour ni dans aucun des précédents de
cette mission — confirmé par `git diff --stat` (aucune de ces entrées n'apparaît).

`pnpm run build` et `pnpm run lint` exécutés après le correctif SQL : succès, aucune erreur.

## 5. Test Cloudinary réel (point 4 de la demande)

**Déclaré explicitement non réalisé.** Aucun environnement Cloudinary de test isolé (compte ou
sous-dossier dédié, identifiants `CLOUDINARY_API_KEY`/`CLOUDINARY_API_SECRET` de test) n'a été
mis à disposition de cette session, à aucun moment de cette mission. Les 5 scénarios demandés
(suppression réussie, média inexistant, identifiant incorrect, erreur API, reprise après échec)
n'ont donc **pas pu être exécutés contre un vrai serveur Cloudinary**. Ils ont été **simulés** au
niveau SQL (tests 8 et 9 de la batterie, via des appels directs à `mark_media_cloudinary_deleted`
avec succès/échec forcés) — ce qui valide la logique de traitement du résultat, mais pas le
comportement réel de l'API Cloudinary elle-même (format de réponse exact, codes d'erreur réels,
latence). **Aucun test local ne doit être interprété comme une validation du fonctionnement réel
de Cloudinary** — ce point est répété ici sans ambiguïté, comme demandé. Aucun média de
production n'a été utilisé ni approché.

## 6. Retour arrière — vérifications (point 5 de la demande)

- **Ne rétablit aucun droit dangereux** : `LOT_SEARCH_V5_SECURITY_ROLLBACK_SAFE.sql` ne contient
  aucune ligne `GRANT ... TO anon` ni `TO authenticated` ni `TO PUBLIC` sur une fonction de purge
  — relecture intégrale confirmée.
- **Maintient les restrictions `service_role` uniquement** : vérifié par la requête de contrôle
  intégrée à la fin du script lui-même (`rollback_final_raw_output.log`) :
  `anon=false, authenticated=false, service_role=true`.
- **Ne touche pas aux anciennes données** : le script ne modifie que les colonnes/fonctions
  ajoutées par les correctifs de purge (`lot_submission_media.cloudinary_*`,
  `get_purge_eligible_media`, `mark_media_cloudinary_deleted`) et le corps de
  `purge_expired_submissions` — aucune ligne de `lot_submissions`, `historical_facts`,
  `manufacturer_aliases` ou toute autre table V5/V4.1 n'est touchée.
- **Testé intégralement en environnement local** : exécuté sur PostgreSQL 16 jetable après
  application complète du correctif de ce tour (`rollback_final_raw_output.log`), succès.

## 7. Liste des fichiers modifiés dans ce tour

- `LOT_SEARCH_V5_SECURITY_FIX_FINAL.sql` — correction de la fenêtre TOCTOU (§1)
- `LOT_SEARCH_V5_SECURITY_ROLLBACK_SAFE.sql` — inchangé dans ce tour (déjà à jour depuis le lot
  précédent), revérifié contre le nouveau correctif
- `HELMET_LEGENDS_V5_CLOSURE_FINAL_REPORT.md` — ce rapport (nouveau)
- `LOT_SEARCH_V5_CLOSURE_FINAL.patch` — diff exact (nouveau)

Aucun autre fichier du dépôt n'a été modifié (ni `src/`, ni `supabase/functions/purge-submissions/index.ts`
— le défaut signalé était purement SQL, l'Edge Function n'avait pas besoin de changer).

## 8. Limites et tests non réalisables

1. **Appel réseau réel vers l'API Cloudinary** — non réalisé (§5), faute d'environnement de test
   disponible. Risque résiduel principal avant toute mise en production.
2. **Exécution réelle de la fonction Edge dans un runtime Deno/Supabase** — jamais déployée ni
   invoquée ; sa logique est relue et mise en correspondance avec les tests SQL exécutés, mais
   pas exercée en conditions réelles.
3. **Vérification JWT réelle (`supabase.auth.getUser`) en conditions de production** — non
   réalisée, même limite que les tours précédents.

Ces trois limites sont identiques à celles déjà signalées dans
`LOT_SEARCH_V5_SECURITY_FIX_CLOSURE_REPORT.md` — elles ne se sont pas résorbées dans ce tour,
faute de moyen matériel pour le faire depuis cette session, et sont redites ici sans
reformulation optimiste.

## 9. Préservation absolue des données (point 6 de la demande)

Aucune requête d'écriture contre le projet Supabase réel dans ce tour (toutes les validations
ci-dessus sont locales). Aucune ligne de `DATABASE_ULTIME_NORMALISEE.json`, aucune des 32 668
références, des 21 fabricants, des 1 779 entrées atypiques ou des groupes de doublons existants
n'a été lue ni modifiée. La logique V4.1 de recherche de lots est confirmée inchangée par la
régression (§4). Aucune fusion, suppression ou réattribution documentaire.

## 10. Restrictions d'intervention — respectées

Aucune migration appliquée sur Supabase production. Aucune purge réelle déclenchée. Aucun média
de production supprimé. Aucune fusion dans `main`. Aucun déploiement Vercel. Aucune donnée
documentaire modifiée.
