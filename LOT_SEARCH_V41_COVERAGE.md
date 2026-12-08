# LOT SEARCH V4.1 — Couverture documentaire : les 163 entrées à fabricant non standard

Date : 2026-12-08
Méthode : analyse statique du fichier réel `public/DATABASE_ULTIME_NORMALISEE.json`, aucune modification des données, aucune fusion automatique.

---

## 1. Classification

| Code brut | Entrées | Source(s) | Classification | Décision |
|---|---|---|---|---|
| `QVL` | 36 | Brian Ice Rev. 11 (V4) | **Fabricant non identifié** (code distinct, documenté, cohérent sur 36 entrées — modèle M42 uniquement, plage de lots homogène ~5000-5500) | Ajouté au sélecteur comme code brut, identité non décodée |
| `FS` | 14 | Brian Ice Rev. 11 (V4) | **Fabricant non identifié** (modèles M35/M40/M42 mélangés, branches variées — code récurrent et cohérent) | Ajouté au sélecteur comme code brut |
| `VL` | 11 | Brian Ice Rev. 11 (V4) | **Fabricant non identifié** (M42 uniquement, plage ~5500-5700, proche de `QVL`/`BVL` sans preuve de lien) | Ajouté au sélecteur comme code brut |
| `BVL` | 10 | Brian Ice Rev. 11 (V4) | **Fabricant non identifié** (M42, plage ~5600-5700) | Ajouté au sélecteur comme code brut |
| `SN` | 9 | Brian Ice Rev. 11 (V4) | **Fabricant non identifié** (M40/M42, plusieurs branches) | Ajouté au sélecteur comme code brut |
| `SF` | 8 | Brian Ice Rev. 11 (V4) | **Fabricant non identifié** (M35/M40, Heer/Luftwaffe/Polizei) | Ajouté au sélecteur comme code brut |
| `LKC` | 6 | Brian Ice Rev. 11 (V4) | **Fabricant non identifié** — *observation non appliquée* : `LKC` est une permutation littérale des lettres de `CKL` (fabricant standard "Eisenhüttenwerke Thale (Late)"). Aucune preuve documentaire d'un lien ou d'une erreur de saisie n'a été trouvée dans les données elles-mêmes. **Non fusionné avec CKL**, signalé pour vérification humaine future uniquement. | Ajouté au sélecteur comme code brut, distinct de CKL |
| `CLK` | 6 | Brian Ice Rev. 11 (V4) | **Fabricant non identifié** — même observation que `LKC` (permutation de `CKL`), même décision : **non fusionné**. | Ajouté au sélecteur comme code brut, distinct de CKL |
| `KL` | 2 | Brian Ice Rev. 11 (V4) | **Fabricant non identifié** (2 entrées seulement, Waffen-SS, M42) | Ajouté au sélecteur comme code brut (fréquence faible, mais source nommée et cohérente) |
| `HKQ` | 1 | Brian Ice Rev. 11 (V4) | **Données insuffisantes** (occurrence unique, impossible de distinguer un code réel d'une erreur de transcription isolée) | Non ajouté au sélecteur — reste recherchable en texte libre si l'utilisateur connaît le code exact (l'API ne restreint pas la saisie) |
| `FF` | 1 | Brian Ice Rev. 11 (V4) | **Données insuffisantes** (occurrence unique) | Non ajouté au sélecteur |
| `HKP64` | 1 | GHV Research | **Variante orthographique confirmée** — concaténation manifeste d'un code fabricant standard (`HKP`) et d'une taille de coque documentée ailleurs dans la base (`64`), sans séparateur. Motif de contamination déjà identifié dans l'audit V4 pour d'autres champs. | **Non fusionné automatiquement** avec HKP (contrainte explicite de cette passe) — signalé, non intégré au sélecteur sous ce nom |
| `Q68` | 1 | GHV Research | **Variante orthographique confirmée** — même motif (`Q` + taille `68`) | **Non fusionné automatiquement** — signalé, non intégré |
| `CK` | 1 | GHV Research | **Données insuffisantes** (occurrence unique ; pourrait être une troncature de `CKL` ou un code distinct — aucun élément ne permet de trancher) | Non ajouté au sélecteur |
| *(vide)* | 28 | GHV Research | **Données insuffisantes** — le champ `manufacturer` est une chaîne vide. Sous-observation notable : sur ces 28 entrées, certaines ont leur `lot_raw` qui contient littéralement `"EF"` ou `"Q"` (des codes fabricants standards) au lieu d'un numéro de lot — signe probable d'un décalage de colonnes lors de la saisie historique, mais **non corrigé automatiquement** (ce serait une supposition, pas une vérification) | Non ajouté au sélecteur, non recherchable (champ vide) |

## 2. Résumé chiffré

- **9 codes intégrés** au sélecteur (QVL, FS, VL, BVL, SN, SF, LKC, CLK, KL) — **102 entrées** nouvellement accessibles à la recherche, soit 0,31 % de la base totale.
- **61 entrées restent non accessibles** par le sélecteur (HKQ, FF, HKP64, Q68, CK, vide) — toutes classées "Données insuffisantes" ou "Variante orthographique confirmée mais non fusionnée", par choix assumé de ne jamais deviner.
- **Aucun alias confirmé** n'a été trouvé : aucune source ne documente explicitement qu'un code est le synonyme reconnu d'un autre. Les ressemblances textuelles observées (`LKC`/`CLK` vs `CKL`, `HKP64` vs `HKP`+taille) sont des **observations non appliquées**, pas des alias confirmés.

## 3. Intégration réalisée

Les 9 codes identifiés comme "Fabricant non identifié" mais documentés et cohérents ont été ajoutés au sélecteur de `LotSearch.jsx`, dans un groupe distinct intitulé **"Autres fabricants documentés (identité non confirmée)"**, afin de ne jamais laisser croire qu'il s'agit de fabricants aussi bien établis que les 7 fabricants historiques (ET, EF, SE, NS, CKL, Q, HKP). Aucune règle de compatibilité fabricant/branche n'a été créée pour ces 9 codes (ils resteront `undocumented` dans `branchCompatibility.js`, conformément à la contrainte de ne jamais inventer une règle).

Aucune modification du moteur de recherche (normalisation, extraction de clé, niveaux de correspondance) n'a été nécessaire pour cette intégration — il s'agit uniquement d'un ajout d'options dans le sélecteur de l'interface, le moteur traitant déjà n'importe quelle valeur de fabricant de façon identique.

## 4. Ce qui n'a pas été fait (et pourquoi)

- Aucune fusion de `LKC`/`CLK` avec `CKL` malgré la ressemblance textuelle frappante — manque de preuve documentaire.
- Aucune fusion de `HKP64`/`Q68` avec `HKP`/`Q` malgré un motif de contamination très probable — la consigne interdit toute fusion automatique, même quand l'hypothèse est forte.
- Aucune tentative de déduire un fabricant pour les 28 entrées à champ vide, même quand `lot_raw` contient un indice textuel (`"EF"`, `"Q"`).
