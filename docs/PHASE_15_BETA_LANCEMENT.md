# Phase 15 — Lancement progressif et amélioration continue (partielle)

Sous-ensemble implémenté : **15.2 (indicateurs hebdomadaires)**. **15.1 (bêta fermée)**
et **15.3 (décisions guidées par les résultats)** sont des démarches humaines/produit,
pas du code — voir "Hors périmètre" ci-dessous.

## 15.2 — Indicateurs hebdomadaires

`Dashboard.jsx` (réservé aux admins) calculait déjà : comptes (total/nouveaux 7j-30j/
sécurisés), casques enregistrés, pièces en galerie/annonces, messages, signalements/
blocages, séries quotidiennes sur 14 jours. Manquaient, par rapport à la liste du plan :
taux d'activation explicite, délai médian avant premier ajout, rétention J7/J30,
recherches par lot, erreurs.

Ajouté — `get_admin_dashboard_stats()` étendue (migration
`add_phase15_weekly_indicators`, puis correction `fix_median_days_to_first_helmet` :
`percentile_cont` est un agrégat à ensemble ordonné, `WITHIN GROUP (ORDER BY ...)`, pas
une fonction de fenêtre `OVER()` — la première version était syntaxiquement
invalide) :

| Indicateur | Calcul |
|---|---|
| `activation_rate_pct` | % de comptes avec au moins un casque |
| `median_days_to_first_helmet` | Délai médian entre l'inscription et le premier casque ajouté, par utilisateur ayant au moins un casque |
| `retention_d7_pct` / `retention_d30_pct` | % d'utilisateurs inscrits depuis ≥7/30 jours ayant au moins un événement `app_events` plus de 7/30 jours après leur inscription |
| `lot_searches_7d` | Compte des événements `lot_search_performed` des 7 derniers jours |
| `errors_7d` | Compte des événements se terminant par `_error` des 7 derniers jours |

Ces deux derniers nécessitaient une instrumentation côté client qui n'existait pas :
- `LotSearch.jsx` loggue désormais `lot_search_performed` (avec le fabricant et le
  nombre de résultats) sur une recherche réussie, et `lot_search_error` en cas d'échec.
- `App.js` loggue `helmet_save_error` quand la sauvegarde d'un casque échoue côté
  Supabase.

`Dashboard.jsx` affiche ces 5 nouveaux indicateurs dans une rangée de cartes dédiée.

## Vérification effectuée

- RPC appelée en lecture réelle (pas de rollback nécessaire, aucune écriture) avec un
  vrai compte admin existant : retourne des valeurs cohérentes avec les données réelles
  (`activation_rate_pct: 2.9` = 4/136, conforme aux chiffres déjà connus depuis la Phase
  0 ; `retention_d7_pct`/`retention_d30_pct` à 0 — cohérent, `app_events` n'existe que
  depuis la Phase 3, trop récent pour qu'aucun utilisateur n'ait encore un événement
  daté de plus de 7 jours après son inscription).
- 2 tests ajoutés (`LotSearch.test.jsx`) : `lot_search_performed` loggué avec le bon
  payload sur succès, `lot_search_error` loggué en cas d'échec. Suite complète : 38/38
  passent.
- `pnpm run lint` (0 erreur), `pnpm run build`, `get_advisors` (sécurité) : aucune
  nouvelle classe de risque, `get_admin_dashboard_stats` vérifie toujours `is_admin` en
  interne avant de renvoyer quoi que ce soit.

## Hors périmètre de ce lot (démarche humaine, pas du code)

- **15.1 — Bêta fermée** : constituer un groupe de collectionneurs et faire tester
  l'app est une démarche produit/communauté, pas une tâche de développement.
- **15.3 — Décisions guidées par les résultats** : le tableau du plan ("formulaire peu
  rempli → simplifier", "communauté peu utilisée → ne pas investir sans preuve"...) est
  une grille de lecture pour le porteur du projet une fois des données réelles
  accumulées sur les indicateurs ci-dessus — rien à implémenter avant d'avoir ces
  données en volume suffisant.
