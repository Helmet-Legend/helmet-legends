# Phase 6 — Recherche de lot côté serveur

## Problème

`LotSearch.jsx` téléchargeait l'intégralité de `/DATABASE_ULTIME_NORMALISEE.json`
(16 Mo, 32 668 entrées) dans le navigateur dès la première recherche, puis filtrait en
JavaScript côté client. Les statistiques affichées (répartition par arme, par usine, par
modèle) étaient en plus codées en dur (`BRANCH_CONFIG`, `MFR_STATS`), figées à un instant
donné et risquant de se désynchroniser des vraies données (KNOWN_ISSUES #3).

## Solution retenue : Edge Function, pas de table dupliquée

Deux approches ont été évaluées :

1. **Copier les 32 668 lignes dans une table Postgres** (`public.lot_registry`), avec un
   RPC de recherche et un RPC de stats calculées en SQL. Commencé puis **abandonné** :
   migrer 32 668 lignes de données réelles ligne par ligne via les outils de cette
   session aurait nécessité de retaper l'intégralité du contenu du fichier dans les
   appels d'outils (plusieurs Mo de texte), ce qui n'était pas praticable ici — et aurait
   de plus introduit une deuxième copie de la donnée à maintenir en synchronisation avec
   le fichier JSON existant.
2. **Edge Function qui interroge directement le fichier existant** — retenue. Aucune
   donnée dupliquée, aucune resaisie manuelle : le fichier reste la seule source de
   vérité.

## Architecture

Edge Function `search-lot-registry`, déployée directement sur le projet Supabase (son
code n'est pas versionné dans ce dépôt, comme les autres Edge Functions du projet, par
exemple `notify-new-message`) :

- Récupère `https://app.helmetlegends.com/DATABASE_ULTIME_NORMALISEE.json` (le même
  fichier, déjà public aujourd'hui) et le garde en mémoire 10 minutes entre invocations
  d'une même instance, pour éviter de le re-télécharger à chaque appel.
- `{ action: "search", manufacturer, lotNumber }` → ne renvoie que les entrées
  correspondantes (quelques Ko, au lieu de 16 Mo).
- `{ action: "stats" }` → renvoie des compteurs par branche/fabricant/modèle, calculés en
  direct sur la vraie donnée (remplace `BRANCH_CONFIG`/`MFR_STATS` codés en dur).

Côté client (`src/screens/LotSearch.jsx`) : la logique de filtrage en JavaScript a été
supprimée et remplacée par deux appels `supabase.functions.invoke("search-lot-registry", …)`
(un au montage de l'écran pour les stats, un par recherche). `BRANCH_CONFIG` ne garde que
la mise en page (couleur, libellé, image par branche) ; les effectifs viennent désormais
de la réponse serveur.

## Limite connue / couplage

La fonction est codée en dur sur l'URL de production
(`https://app.helmetlegends.com/...`). Si ce domaine change un jour, l'Edge Function devra
être redéployée avec la nouvelle URL — à garder en tête, documenté ici explicitement
plutôt que caché dans un commentaire de code seul.

## Vérification effectuée

- Logique de filtrage et de calcul des stats testée en Node.js contre le vrai fichier
  JSON (32 668 entrées) : les compteurs obtenus (Heer 14560, Luftwaffe 7764, Waffen-SS
  2338, Kriegsmarine 879, Polizei 1336 ; ET 10797, EF 6334, SE 3769, NS 3600, CKL 3463, Q
  2426, HKP 2144 ; M35 12166, M40 9342, M42 11136) sont identiques aux anciennes valeurs
  codées en dur — confirme qu'aucune régression de données n'a été introduite.
- Edge Function déployée (`search-lot-registry`, version 1) sur le projet Supabase.
- Tests de fumée ajoutés (`src/screens/LotSearch.test.jsx`) avec un mock de
  `supabase.functions.invoke`, vérifiant que le composant appelle bien le serveur (stats
  au montage, recherche au clic) et affiche les résultats renvoyés.
- L'appel HTTP réel vers l'Edge Function n'a pas pu être testé depuis cette session
  (egress réseau restreint aux hôtes autorisés) — **à vérifier manuellement** sur l'app
  déployée avant de considérer cette phase pleinement validée en conditions réelles.
