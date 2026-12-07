# Helmet Legends — Problèmes connus (Phase 0)

Consolidation des constats de cette passe d'audit et des audits de sécurité/UX menés précédemment dans le même projet (tous corrigés et déployés sauf mention contraire).

## Déjà corrigés (pour mémoire, ne pas re-traiter)

| # | Problème | Statut |
|---|---|---|
| 1 | `is_blocked_pair()` (fonction Postgres) sans contrôle d'autorisation — n'importe qui pouvait interroger la relation de blocage entre deux utilisateurs arbitraires | Corrigé et vérifié (exige désormais que l'appelant soit l'une des deux parties) |
| 2 | Service Worker mettant en cache toutes les requêtes GET, y compris les appels Supabase privés (jeton d'authentification inclus) | Corrigé (restreint au same-origin) |
| 3 | Secret webhook en clair dans le code source d'une fonction Postgres et d'une Edge Function | Corrigé (déplacé vers Supabase Vault + secrets d'Edge Function), secret ayant fuité dans l'historique de conversation régénéré |
| 4 | Échec réseau silencieux sur la Recherche par Lot | Corrigé (message d'erreur + bouton Réessayer) |
| 5 | `catch` vide lors de la génération du QR code du certificat PDF | Corrigé (log d'avertissement ajouté) |
| 6 | Code mort : projet Firebase abandonné (`firebaseConfig.js`), doublon de base de lots (`lotDatabase.js`, `config/lotDatabase.js`, `data/lotRanges.js`) | Supprimés |
| 7 | Trois lockfiles coexistants (npm, yarn, pnpm), Vercel utilisant silencieusement yarn | Corrigé, standardisé sur pnpm |
| 8 | Images lourdes en `.png`/`.jpg` dans `src/assets/` | Converties en WebP (5,68 Mo → 0,98 Mo) |
| 9 | "Leaked Password Protection" désactivée sur Supabase Auth | Signalé à l'utilisateur, action à faire dans le dashboard Supabase (hors code) — **statut actuel non revérifié dans cette passe** |

## Nouveaux constats de cette passe (Phase 0)

### Architecture / dette technique

1. **`src/hooks/useCollection.js` est du code mort** — logique dupliquée avec `App.js`, jamais importé. À supprimer ou à faire devenir la seule source de vérité (pas les deux), selon la règle du plan directeur de ne rien supprimer sans vérifier les références (fait ici : zéro référence active trouvée).
2. **Navigation par état `screen` sans URL réelle** — un seul lien profond existe (`/helmet/:id`). Bloque tout partage de lien vers un écran interne (ex. impossible d'envoyer un lien direct vers "Ma Collection"). Confirme la recommandation du plan directeur d'introduire un vrai routeur en Phase 1-2.
3. **Statistiques codées en dur dans `LotSearch.jsx`** (`BRANCH_CONFIG`, `MFR_STATS`) au lieu d'être calculées depuis `DATABASE_ULTIME_NORMALISEE.json` ou une vue SQL. Risque de désynchronisation avec les données réelles au fil du temps.
4. **Chaînes d'interface non centralisées** : seuls 4 écrans sur 16 (`Links`, `Details`, `AddHelmet`, `Home`) importent `src/data/translations.js`. Les 12 autres utilisent des ternaires `isFr ? "..." : "..."` dispersés dans le JSX (`Handbook.jsx` : 27 occurrences, `Dashboard.jsx` : 19, etc.). Fonctionnel aujourd'hui, mais contraire à la règle du plan directeur ("toute nouvelle chaîne doit passer par le système de traduction") et coûteux à maintenir en l'état.
5. **`typescript` installé en devDependency mais aucun fichier `.ts`/`.tsx` dans le projet** — dépendance inerte, aucun typage progressif commencé.
6. **Aucun script `lint` ou `typecheck` dédié**, aucun fichier de test (`*.test.*`/`*.spec.*` : 0 résultat). Le script `test` existe (`react-scripts test`) mais n'a rien à exécuter.

### Fonctionnel / conformité

7. ~~**Aucune suppression de compte depuis l'application**~~ — **Corrigé en Phase 4 V2** : bouton "Supprimer mon compte" dans `Account.jsx` (anonyme et sécurisé), RPC `public.delete_own_account()` (SECURITY DEFINER, supprime `helmets` puis la ligne `auth.users`, ce qui fait cascader la suppression de `profiles`/`conversations`/`messages`/`blocked_users`/`reports`/`push_subscriptions`/`app_events`). `public/privacy.html` mis à jour pour documenter la suppression immédiate depuis l'app, le contact Facebook restant un recours si l'app est inaccessible.
8. **Upload Cloudinary non signé** (`src/utils/cloudinary.js`) — confirmé dans le code, pas de contrôle visible côté client sur le type MIME réel ni la taille avant envoi au-delà de la compression. Conforme au constat déjà fait dans le plan directeur (§7.2), toujours non traité.
9. **`get_public_helmet_certificate` accepte n'importe quel UUID sans vérifier `is_public`** — modèle de partage "par lien" (UUID non devinable), documenté comme volontaire dans un commentaire du code (`PublicHelmet.jsx`). Pas un bug, mais un choix de sécurité par obscurité à confirmer explicitement avec le porteur du projet avant la V2, en particulier si le champ `description` (parfois une note personnelle) ne devrait pas être public pour toutes les pièces.

### Produit / adoption (données réelles Supabase, décembre 2026)

10. **Taux d'activation très faible** : 136 comptes créés, 2 comptes sécurisés (1,5 %), 5 casques enregistrés au total (4 utilisateurs distincts, soit 3 % des visiteurs), 0 pièce en Galerie, 0 annonce, 1 conversation. Dernier casque ajouté le 25 octobre malgré des inscriptions jusqu'au 6 décembre. **C'est le problème le plus urgent à traiter côté produit** — la quasi-totalité des fonctionnalités communautaires (Galerie, Annonces, Messagerie) sont à 0 usage non pas parce qu'elles sont défaillantes, mais parce que presque personne n'atteint le stade "j'ai une collection" qui les débloque. Diagnostic détaillé : le formulaire `AddHelmet.jsx` présente d'un coup une dizaine de champs sans hiérarchisation ni mode simplifié, ce qui est une friction plausible au tout premier ajout.

## Éléments explicitement signalés comme non vérifiables dans cette passe (Phase 0)

- État réel de l'option "Leaked Password Protection" côté dashboard Supabase Auth (changement hors code, non revérifié).
- Droits de redistribution complets des images de référence et de `DATABASE_ULTIME_NORMALISEE.json` (voir `AS_IS_AUDIT.md` §7).
- Comportement sur appareil réel (Android bas de gamme, iPhone, réseau lent, permission caméra refusée) — uniquement du code lu, aucun test matériel effectué dans cette passe.
- Conformité RGPD complète au-delà de ce qui est lisible dans le code et `public/privacy.html`.