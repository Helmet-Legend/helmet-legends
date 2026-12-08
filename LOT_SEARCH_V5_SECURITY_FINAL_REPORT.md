# LOT SEARCH V5 — Rapport de sécurité final (Phase 4)

Date : 2026-12-08
Méthode : vérifications en **lecture seule** sur le projet Supabase réel (`mcp__Supabase__get_advisors`, `select` purs via `execute_sql`), consolidées avec les tests déjà exécutés en Phase 2 (PostgreSQL local) et Phase 3 (production réelle). **Aucune écriture effectuée dans cette phase.**

## 1. Audit automatisé Supabase (advisors) — relevé final

- **0 finding de niveau ERROR.**
- Les 2 findings introduits par la migration V5 et corrigés en Phase 3 (vue `SECURITY DEFINER` sur `lot_submission_reviews_public`, 3 fonctions à `search_path` mutable) **ne sont pas réapparus** — confirmé par un nouveau passage de l'advisor en Phase 4.
- 28 lints au total restent, tous **préexistants** à V5 et communs à l'ensemble des 23 tables de l'application (exposition GraphQL par défaut de certaines tables aux rôles `anon`/`authenticated`, extension `pg_net` dans le schéma `public`, protection contre les mots de passe compromis non activée) — hors du périmètre de cette migration, non traités ici pour ne pas élargir la Phase 4 au-delà de ce qui concerne Lot Search V5.

## 2. État réel des tables sensibles (lecture seule, production)

| Table | Lignes | Observation |
|---|---|---|
| `admin_users` | 0 | Aucun administrateur n'est actuellement attribué — confirme qu'aucune attribution test n'a été oubliée |
| `lot_submissions` | 0 | Aucune soumission résiduelle |
| `lot_submission_media` | 0 | Aucun média résiduel |
| `lot_submission_reviews` | 0 | Aucune décision résiduelle |
| `lot_change_log` | 0 | Journal vierge — cohérent avec l'absence d'activité réelle depuis la clôture des tests Phase 3 |
| `manufacturer_aliases` | 15 | Amorçage Phase 3 intact |
| `lot_data_versions` | 1 | Baseline `32668` intact |

## 3. Synthèse des garanties vérifiées (cumul Phases 2-4)

| Exigence | Statut | Méthode de vérification |
|---|---|---|
| RLS active sur les 12 tables | ✅ | `list_tables` (`rls_enabled: true` partout) |
| Isolation stricte entre utilisateurs | ✅ | Testé réellement (Bob ne voit/modifie jamais les soumissions d'Alice) |
| Seuls les administrateurs accèdent à la modération | ✅ | Testé réellement (écran de refus capturé en production) + RLS |
| Auto-attribution admin impossible | ✅ | Testé réellement : `INSERT` sur `admin_users` par un non-admin → `ERROR` RLS |
| Aucune clé `service_role` côté client | ✅ | Revue de code : aucune occurrence dans `src/` |
| Vérification type/taille des fichiers | ✅ | Testé réellement (contraintes SQL + contrôle client redondant) |
| Protection des journaux de modération | ✅ | Aucune politique `update`/`delete`, testé réellement (`UPDATE 0`/`DELETE 0`) ; journal découplé de la cascade de purge |
| Aucune modification directe du référentiel officiel possible | ✅ | Aucune route d'écriture sur `lot_reference_registry` pour `anon`/`authenticated` |

## 4. Ce que cette phase n'a pas re-testé en conditions réelles

Pour respecter la consigne « aucune nouvelle modification de production », les scénarios suivants n'ont pas été rejoués avec de nouvelles données réelles en Phase 4 — ils restent validés par les tests réels déjà effectués en Phase 3 (non répétés ici, pas remis en cause) :
- Création réelle d'une soumission avec photo Cloudinary.
- Décision de modération réelle avec journalisation automatique.
- Suppression ciblée d'un média (vérifiée par HTTP 404).

## 5. Conclusion

Aucune régression de sécurité détectée depuis la clôture de la Phase 3. Aucune nouvelle vulnérabilité introduite. Le projet reste dans un état propre (zéro donnée de test résiduelle, zéro administrateur attribué).
