# Phase 9 — Expertise, comparateur et documentation historique (partielle)

## 9.1 — Guide d'expertise : corrigé

`Expert.jsx` ("Laboratoire d'Expertise") présentait son résultat comme un **"Verdict
Expertise"** géant, sans aucune des garanties exigées par le plan (indices observés,
informations manquantes, source, niveau de confiance, limites) — la violation la plus
nette de 9.1 trouvée dans l'app, puisque l'outil tranchait un modèle sur la base de deux
choix binaires (bord de coque + type d'évent) sans aucune réserve.

Corrigé :
- "Verdict Expertise" → "Hypothèse d'identification" (résultat provisoire, pas une
  conclusion).
- **Indices observés** : les deux réponses données par l'utilisateur, affichées
  explicitement.
- **Informations manquantes** : rappel que fabricant, lot, décalcomanie, taille et
  mesures physiques ne sont pas pris en compte par ces deux seuls critères.
- **Niveau de confiance** justifié : "indicative" pour les combinaisons standard,
  "faible" (avec avertissement visuel distinct) pour la combinaison bord brut + évent
  riveté — un cas atypique et peu documenté, déjà pressenti dans le code d'origine par
  le suffixe "(V)" sur le résultat mais jamais expliqué à l'utilisateur.
- **Source documentaire** citée explicitement (9.4) : *Encyclopédie et Synthèse
  d'Expertise des Casques Allemands (1934-1945), chapitres 1-2*.
- **Mention des limites**, reprenant littéralement la règle du plan : "ne jamais
  conclure à l'authenticité définitive d'un casque sur la base d'une seule
  photographie."

## 9.2 — Identification assistée par IA : non traité (par design)

Le plan le décrit explicitly comme un "projet futur en plusieurs étapes" (droits
d'image, jeu de données annoté, séparation train/validation/test, etc.) — rien à
implémenter dans le code à ce stade. Aucune action prise, conformément au plan.

## 9.3 — Comparateur : déjà conforme

`src/config/features.js` désactive déjà le comparateur (`COMPARATOR_ENABLED = false`)
avec un commentaire expliquant la raison (droits d'image des décals de référence non
validés). Vérifié : toujours à `false`, aucune régression. Rien à changer tant que les
droits ne sont pas validés par le porteur du projet, exactement comme l'exige le plan.

## 9.4 — Références historiques : trouvaille signalée, non corrigée

`Handbook.jsx` (l'encyclopédie, 1158 lignes de contenu historique) ne cite **aucune
source** nulle part dans le fichier (recherche de "source"/"chapitre"/"Encyclopédie" :
zéro résultat). C'est une vraie violation de 9.4 ("chaque information documentaire
importante doit être reliée à une source vérifiable"), mais **je ne l'ai pas corrigée
dans ce lot** : lui attribuer des sources plausibles sans connaître les références
réellement utilisées par le porteur du projet pour rédiger ce contenu reviendrait à
fabriquer une provenance documentaire — exactement ce que le plan interdit
explicitement ("ne jamais fabriquer de données historiques"). **Action requise du
porteur du projet** : fournir les sources réelles de chaque section de l'encyclopédie
pour qu'elles puissent être ajoutées correctement.

## Vérification effectuée

- 3 tests de fumée ajoutés (`Expert.test.jsx`) : résultat présenté comme hypothèse (pas
  "Verdict"), présence des 4 éléments obligatoires (indices/manquant/confiance/source)
  et de la mention de limite exacte, et détection correcte du cas atypique avec son
  avertissement. Suite complète : 22/22 passent.
- `pnpm run lint` : 0 erreur, mêmes 9 warnings pré-existants.
- `pnpm run build` : succès.
