# Phase 14 — Tests complets et préparation des stores (partielle)

## 14.1 — Tests unitaires : progrès réel, une vraie faille trouvée

En écrivant des tests directs pour `getExpertise` (`AddHelmet.jsx`, jamais testée
isolément jusqu'ici malgré sa centralité dans l'app), un **crash réel** a été détecté
et corrigé : `dec.includes("Double")` plantait (`TypeError`) dès qu'un modèle M40 ou M42
était sélectionné avec fabricant + lot renseignés mais **aucune décalcomanie choisie**
— un cas d'usage parfaitement normal (champ optionnel). Corrigé en `dec?.includes(...)`
aux deux endroits concernés. C'est exactement le genre de régression que ce chantier de
tests est censé attraper.

Ajouté :
- `src/screens/AddHelmet.expertise.test.js` (6 tests) : sélection de modèle manquante,
  données manquantes, alerte de lot élevé, anomalie de décret, **non-crash sans
  décalcomanie** (le cas qui plantait), incohérence fabricant × branche.
- `src/utils/cloudinary.test.js` (3 tests) : rejet d'un type de fichier non autorisé
  avant tout appel réseau, rejet d'un fichier trop volumineux, acceptation d'un fichier
  valide qui déclenche bien l'appel réseau.

Déjà couvert par les phases précédentes (pas réécrit ici) : validation des formulaires
d'ajout (Phase 2), visibilité des fiches publiques/privées (Phase 7), génération PDF
(disclaimer vérifié en Phase 7), analytics (Phase 3). "Droits Premium" : non applicable,
aucun système Premium n'existe dans le code (Phase 13 non traitée, à la demande
explicite du propriétaire du projet, le plan lui-même déconseillant de s'y attaquer
avant validation de la valeur produit).

**Suite complète après ce lot : 36/36 tests passent** (12 suites).

## 14.2 — Tests d'intégration : état réel

La plupart des parcours listés sont déjà couverts par des tests de composants avec
mocks Supabase (pas de vraie base de test intégrée — aucune infrastructure de ce type
n'existe dans ce projet) :

| Parcours listé par le plan | Couverture actuelle |
|---|---|
| Ajout / modification / suppression d'un casque | Ajout : `AddHelmet.test.jsx`. Modification : partiellement (ouverture des champs). Suppression : non testée (confirmation `window.confirm` dans `Registry.jsx`, jamais testée). |
| Upload | `cloudinary.test.js` (validation), pas le flux complet d'intégration avec Supabase |
| Publication et retrait (Galerie/Annonces) | `Details.test.jsx` (bascule de statut + disclaimer) |
| Messagerie, blocage, signalement | Signalement en Galerie/Annonces testé (`ReportButton.test.jsx`) ; messagerie elle-même (`Messages.jsx`) non testée |
| Accès croisés (RLS) | Testés en SQL direct (Phases 7, 10, 11), pas depuis l'app |
| Suppression du compte | `Account.test.jsx` |
| Création de compte / connexion | Non testées (`Account.jsx` upgrade/signin) |
| Restauration d'achat | Non applicable (pas de Premium) |

**Gaps identifiés, non comblés dans ce lot** : suppression d'un casque, messagerie,
création de compte/connexion. Combler les trois demanderait un lot dédié avec ses
propres mocks — fait pour rester proportionné après avoir déjà trouvé et corrigé un vrai
bug dans ce lot plutôt que d'empiler des tests superficiels sur tout le reste.

## 14.3 — Tests E2E (14 parcours obligatoires) : non réalisés, et pourquoi

Le plan exige des tests de bout en bout (premier lancement → suppression de compte,
restauration Premium). Cette session **n'a pas** de moyen de les exécuter de façon
vérifiable :
- Playwright est disponible, mais l'egress réseau de ce sandbox bloque Supabase et le
  CDN Tailwind (déjà constaté en Phases 6, 8, 12) — une vraie page ne peut pas se
  charger stylée ni parler à la base ici.
- Écrire des specs Playwright sans jamais pouvoir les exécuter reviendrait à livrer du
  code non vérifié présenté comme testé — contraire à la règle du plan "ne jamais
  déclarer la conformité avant validation réelle".

**Action requise** : exécuter une suite E2E (Playwright, déjà installé dans ce projet)
depuis un environnement avec accès réseau complet (poste de développement, CI). Les 14
parcours listés par le plan peuvent servir de plan de test directement.

## 14.4 — Préparation Google Play et App Store : état réel

| Exigence | Statut |
|---|---|
| Suppression de compte | **Fait** (Phase 4) |
| Politique de confidentialité | **Fait** (`public/privacy.html`, FR/EN, mise à jour Phase 11) |
| Déclaration des données collectées | **Fait** — réalisée dans la Google Play Console lors de la soumission initiale (hors de ce dépôt de code) |
| Permissions caméra/photos | Upload via `<input type="file">` standard, aucune permission native demandée séparément (TWA) |
| Contexte historique et éducatif | **Partiel** — `Handbook.jsx` ne cite aucune source (Phase 9.4, signalé, non corrigé : nécessite les sources réelles du propriétaire) |
| Modération des contenus | **Partiel** — signalement ajouté (Phase 10), pas de file de modération avec décisions tracées |
| Signalement et blocage | **Fait** (messagerie : déjà présent ; Galerie/Annonces : Phase 10) |
| Compte de démonstration | **Non vérifié** — à confirmer si le store le demande encore |
| Captures d'écran, icône | Fournies lors de la soumission initiale — **à revérifier** si l'UI a changé depuis (Phases 2, 7, 8 ont modifié des écrans) |
| Âge cible | Mentionné dans `privacy.html` ("16 ans minimum") — à vérifier que la déclaration Play Console correspond |
| Achats intégrés | Non applicable, pas de Premium |
| Support | Page Facebook, mentionnée dans `privacy.html` |
| Fonctionnement hors ligne | Documenté Phase 12 (shell PWA hors ligne, données non disponibles) |
| Stabilité | Build et suite de tests passent ; **aucun outil de rapport de crash** (Sentry ou équivalent) n'est configuré — à considérer avant un lancement plus large |

**Ne pas déclarer la conformité avant validation réelle** (règle explicite du plan) :
ce tableau est un état des lieux, pas une attestation — plusieurs lignes nécessitent une
vérification humaine directe dans les consoles Google Play / App Store.
