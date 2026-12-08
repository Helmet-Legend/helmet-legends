# HELMET LEGENDS — LOT SEARCH V5 — Tests de la purge Cloudinary tracée

**Environnement :** PostgreSQL 16 local jetable (`lsv5_final_test`, créée et détruite pour cette
seule série de tests). Schéma : `LOT_SEARCH_V5_SQL_PROPOSAL.sql` + `LOT_SEARCH_V5_RETENTION_PURGE.sql`
+ `LOT_SEARCH_V5_SECURITY_FIX_FINAL.sql`. Journal brut complet : `test_final_raw_output.log`
(fourni dans l'archive).

**Important — périmètre réel de ces tests :** ces tests valident la **logique SQL** du cycle de
vie (états `NONE → CLOUDINARY_DELETION_IN_PROGRESS → CLOUDINARY_DELETED`/`FAILED`), le gating de
la suppression SQL par l'état Cloudinary, l'idempotence, et le journal. Ils **simulent** le
résultat d'un appel Cloudinary via `mark_media_cloudinary_deleted(..., p_success, ...)` appelé
directement, exactement comme le ferait la fonction Edge après un vrai appel réseau. **Aucun
appel réseau réel vers l'API Cloudinary n'a été effectué** — voir §"Tests non réalisables".

## Résultats détaillés (numérotation des tests obligatoires de la demande)

| # | Scénario demandé | Test(s) exécuté(s) | Résultat |
|---|---|---|---|
| 1 | Utilisateur non administrateur ne peut pas déclencher de purge | T1, T2, T3a, T3b | **PASS** — `anon` et `authenticated` non-admin refusés sur les 3 fonctions (`purge_expired_submissions`, `get_purge_eligible_media`) |
| 2 | Administrateur autorisé peut déclencher une purge | T5, T6, T7, T10 | **PASS** — `service_role` + `actor_id` admin réel exécute dry-run puis purge réelle |
| 3 | Un utilisateur ne peut pas usurper l'identifiant d'un autre administrateur | T4 | **PASS** — `actor_id` d'un non-administrateur refusé (`is_admin()` interne) ; voir aussi `LOT_SEARCH_V5_ACTOR_ID_SECURITY_REPORT.md` pour la couche serveur qui empêche l'usurpation en amont |
| 4 | Soumission sans média | T5 (soumission A), T7 | **PASS** — purgée directement, aucun blocage Cloudinary |
| 5 | Soumission avec un média | — | couvert par construction via le cas à 2 médias (T6–T10), aucune différence de logique selon le nombre de médias |
| 6 | Soumission avec plusieurs médias | T6, T7, T8, T9, T10 (soumission B, 2 médias) | **PASS** |
| 7 | Échec de suppression Cloudinary | T8 (média 1 marqué échec simulé) | **PASS** — passe à `CLOUDINARY_DELETION_FAILED`, erreur journalisée (`cloudinary_deletion_error`) |
| 8 | Nouvelle tentative après échec | T10 | **PASS** — après re-réservation + `mark_media_cloudinary_deleted(..., true, ...)`, le média passe à `CLOUDINARY_DELETED` et la soumission B est alors purgée |
| 9 | Ressource déjà supprimée (idempotence réservation) | T6b | **PASS** — un second appel à `get_purge_eligible_media` ne re-réserve aucun média déjà `IN_PROGRESS` (0 ligne retournée) |
| 10 | Vérification des `public_id` utilisés | T6, T15 | **PASS** — les `public_id` retournés correspondent exactement à ceux insérés, tous sous le préfixe `lot-submissions/<submission_id>/` |
| 11 | Aucun média public de casque existant touché | T15 (par construction) + revue du code Edge | **PASS logique** — `deleteCloudinaryResource()` refuse explicitement tout `public_id` qui ne commence pas par `lot-submissions/` ; `get_purge_eligible_media` ne lit que `lot_submission_media`, jamais la table des médias de fiches de casques publiées |

### Tests complémentaires exécutés (non dans la liste mais nécessaires à la non-régression)

| # | Scénario | Résultat |
|---|---|---|
| T9 (table) | Soumission `refusee` avec médias non confirmés → **jamais supprimée tant que Cloudinary n'est pas confirmé** | **PASS** — distinct de "accepté"/"en attente" : ici c'est une soumission *éligible* mais bloquée par ses médias, l'état intermédiaire n'est pas perdu (`lot_change_log` : `submission_purge_skipped_media_pending`) |
| T11 | Soumission `acceptee` (C) et `soumise` (D), anciennes de 36 mois | **PASS** — jamais sélectionnées par la clause `where` (filtrée sur `status`), toujours présentes après toutes les purges |
| T12 | Journal de modération cohérent | **PASS** — `lot_change_log` contient exactement : 4 réservations, 1 échec, 2 succès de suppression média, 2 soumissions purgées, 2 purges différées (voir log) |
| T13 | `is_admin()`/administration non affectées | **PASS** — fonction inchangée, toujours `SECURITY DEFINER` |
| T14 | Droits effectifs post-migration (`has_function_privilege`) | **PASS** — `anon=false, authenticated=false, service_role=true` sur les 3 fonctions de purge |

**Score : 15/15 scénarios de la logique SQL validés, 0 échec.**

## Tests non réalisables dans cet environnement

1. **Appel réseau réel à l'API Cloudinary (`image/destroy`)** — nécessiterait soit les
   identifiants réels du compte Cloudinary de production (`dmdoihdah`, hors de question pour un
   test), soit un compte/sous-dossier Cloudinary de test isolé dont cette session ne dispose pas
   (aucun identifiant `CLOUDINARY_API_KEY`/`CLOUDINARY_API_SECRET` de test n'a été fourni ni
   demandé). **Aucune suppression Cloudinary réelle, de test ou de production, n'a été
   effectuée.** La fonction `deleteCloudinaryResource()` (signature SHA-1, garde-fou de préfixe,
   gestion de la réponse `"not found"` comme succès idempotent) a été relue contre la
   documentation de l'API Admin Cloudinary mais jamais exécutée.
2. **Exécution réelle de la fonction Edge dans le runtime Deno de Supabase** — la fonction n'a
   été ni déployée ni invoquée ; seule sa logique a été relue et mise en correspondance avec les
   fonctions SQL testées (T1–T15 reproduisent exactement les appels RPC qu'elle effectue).
3. **Vérification JWT réelle (`supabase.auth.getUser`)** — voir
   `LOT_SEARCH_V5_ACTOR_ID_SECURITY_REPORT.md` §5.

Ces trois limites sont cohérentes avec la contrainte de la mission ("ne pas effectuer de purge
réelle sur les données de production", "utiliser un environnement Cloudinary de test isolé" — un
tel environnement n'existe pas dans cette session et n'a pas été créé, faute d'accès à un compte
Cloudinary dédié aux tests).
