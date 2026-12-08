# LOT SEARCH V5 — Interface de contribution

Statut : **Phase 3. Développé, déployé en production, testé réellement.**
Date : 2026-12-08

## 1. Composant

`src/screens/SubmitLotMarking.jsx` — accessible depuis l'écran de recherche (`LotSearch.jsx`) via un lien discret « Signaler un marquage manquant », conformément au principe de non-surcharge de l'écran principal (`LOT_SEARCH_V5_UI_MOCKUPS.md` §9).

## 2. Champs du formulaire (conformes au cahier des charges §2)

- Marquage exact (obligatoire, texte libre, **aucune correction automatique**).
- Fabricant supposé (facultatif).
- Modèle de casque supposé (facultatif).
- Photographies du marquage (obligatoire, au moins une).
- Photographie générale du casque (facultative).
- Provenance déclarée (facultative).
- Commentaires.
- Références documentaires éventuelles.
- Confirmation et envoi.

## 3. Comportement

- À l'envoi : création d'une ligne `lot_submissions` (`status = 'soumise'`), puis upload de chaque photo vers Cloudinary sous le préfixe isolé `lot-submissions/<submission_id>/...` (fonction `uploadSubmissionMedia`, `src/utils/cloudinary.js`), puis création des lignes `lot_submission_media` correspondantes.
- Types de fichiers acceptés restreints à JPEG/PNG/WebP (alignés sur la contrainte SQL `lot_submission_media.mime_type`), taille max 15 Mo — vérifié côté client avant upload.
- Une contribution est **strictement indépendante du référentiel officiel** : aucune écriture n'a lieu ailleurs que dans `lot_submissions`/`lot_submission_media`.
- Écran de confirmation avec rappel explicite : « Elle sera examinée par un administrateur avant toute intégration. Elle n'est jamais ajoutée automatiquement. »

## 4. Suivi d'une contribution

`src/screens/MyLotSubmissions.jsx` — liste les soumissions de l'utilisateur courant (RLS : `submitted_by = auth.uid()`), avec statut coloré et historique des décisions obtenu via la fonction `get_my_submission_reviews(p_submission_id)` (jamais `internal_notes` ni `reviewer_id`, voir `LOT_SEARCH_V5_SECURITY_REPORT.md`).

## 5. Captures d'écran réelles (production, build réel, vrai Supabase)

- `docs/lot-search-v5-screenshots/v5_lotsearch_contribution_links.png` — liens discrets sur l'écran de recherche.
- `docs/lot-search-v5-screenshots/v5_submission_form.png` — formulaire de contribution.
- `docs/lot-search-v5-screenshots/v5_submission_confirmed.png` — confirmation après envoi réel (marquage de test, voir rapport de tests).
- `docs/lot-search-v5-screenshots/v5_my_submissions.png` — suivi affichant la contribution réelle avec son statut « SOUMISE ».

## 6. Ce qui n'a pas été fait

- Pas de détection automatique de doublon entre soumissions à la saisie (seulement en modération, via comparaison avec le moteur V4.1).
- Pas de limite de nombre de soumissions par utilisateur (hors périmètre explicite de cette phase).
