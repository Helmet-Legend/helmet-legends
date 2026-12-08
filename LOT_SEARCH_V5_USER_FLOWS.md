# LOT SEARCH V5 — Parcours utilisateurs

Statut : **Phase 1 — Conception.**
Date : 2026-12-08

## 1. Parcours de contribution (collectionneur)

```
1. Résultat de recherche (EXACT / NORMALISÉ / PROCHE / NON TROUVÉ / INCOHÉRENT)
        │
        ▼
2. Bouton « Signaler un marquage manquant » (bloc « Contribuer », fiche détaillée)
        │
        ▼
3. Formulaire de soumission (lot_submissions, statut initial "soumise")
   - Marquage exact (texte libre, AUCUNE correction automatique appliquée)
   - Fabricant supposé (facultatif)
   - Modèle de casque supposé (facultatif)
   - Photographies du marquage (obligatoire au moins une — media_type "marking_photo")
   - Photographie générale du casque (facultative — "helmet_photo")
   - Provenance déclarée (facultative)
   - Commentaires
   - Références documentaires éventuelles (texte libre, pas un sélecteur de source
     structuré à ce stade — un administrateur formalisera la source en
     historical_sources s'il la juge recevable)
        │
        ▼
4. Confirmation + redirection vers « Suivi d'une contribution » (lecture de
   lot_submissions + lot_submission_reviews_public, filtrées sur l'utilisateur)
        │
        ▼
5. Statut visible par l'utilisateur, au fil des décisions administratives :
   soumise → en_cours_examen → (infos_complementaires_demandees ⇄ en_cours_examen)
                              → acceptee | refusee | archivee
```

**Règle stricte** : à aucun moment une contribution n'alimente automatiquement le référentiel officiel. Le passage à `acceptee` déclenche une action administrative manuelle distincte (§3), jamais une conséquence automatique du changement de statut lui-même.

**Modification par l'utilisateur** : possible uniquement tant que `status in ('soumise', 'infos_complementaires_demandees')` (cohérent avec la politique RLS `update` décrite dans `LOT_SEARCH_V5_RLS_DESIGN.md`). Dès que `status = 'en_cours_examen'`, la soumission est gelée du point de vue de l'utilisateur — s'il souhaite ajouter une information, il le fait via un nouveau commentaire visible seulement après que l'administrateur l'a explicitement remise en `infos_complementaires_demandees` (pour éviter qu'un utilisateur modifie sa soumission pendant qu'un administrateur est en train de l'examiner).

## 2. Parcours de modération (administrateur)

```
1. Liste des contributions (filtrable par statut, recherche par marquage)
        │
        ▼
2. Ouverture d'une contribution :
   - Visualisation des photographies
   - Comparaison avec les entrées existantes (recherche croisée automatique
     sur le marquage déclaré, via le moteur V4.1 lui-même — en lecture
     seule, aucune modification du moteur)
   - Consultation des références documentaires proposées par l'utilisateur
   - Historique des décisions déjà prises sur cette contribution
        │
        ▼
3. Décision (lot_submission_reviews, une ligne par décision, jamais réécrite) :
   a. "mise_en_attente" (status → en_cours_examen)
   b. "infos_demandees" (status → infos_complementaires_demandees, public_comment
      visible par l'utilisateur expliquant ce qui manque)
   c. "acceptee" (status → acceptee, déclenche le processus d'intégration
      contrôlée, §3 ci-dessous)
   d. "refusee" (status → refusee, public_comment motivant le refus)
   e. "archivee" (status → archivee, contribution close sans suite)
```

Chaque décision est une nouvelle ligne de `lot_submission_reviews` — l'historique complet reste visible à l'administrateur même après une décision ultérieure (ex. un refus suivi d'un archivage garde les deux lignes).

## 3. Intégration contrôlée (à l'acceptation)

Reprise exacte des 7 étapes du cahier des charges §7 :

1. **Vérifier l'absence de doublon** — l'administrateur consulte les résultats EXACT/NORMALISÉ/PROCHE que le moteur V4.1 renvoie pour le marquage déclaré. S'il juge qu'il s'agit d'un doublon d'une référence existante, il renseigne `lot_submissions.duplicate_of_reference_id` plutôt que de créer un nouveau fait — la contribution enrichit alors la référence existante (ex. ajout d'un `historical_fact` sur cette référence) plutôt que d'en créer une nouvelle.
2. **Vérifier le fabricant et le marquage** — comparaison manuelle avec `manufacturer_aliases` si le fabricant supposé est un code non standard déjà audité.
3. **Vérifier les sources** — toute référence documentaire fournie par l'utilisateur qui serait retenue doit être transformée en une ligne `historical_sources` en bonne forme (titre, auteur si connu, etc.) — jamais copiée telle quelle sans vérification de sa consultabilité.
4. **Créer ou enrichir l'entrée officielle** — **« entrée officielle » signifie ici le référentiel JSON de recherche, qui n'est jamais modifié par ce parcours.** Ce que la Phase 1 propose à la place : la contribution acceptée produit un ou plusieurs `historical_facts` (liés soit à `duplicate_of_reference_id` si doublon reconnu, soit à une entrée nouvellement ajoutée au référentiel JSON par un **processus éditorial séparé, humain, hors de cette application** — l'ajout d'une ligne au fichier `DATABASE_ULTIME_NORMALISEE.json` reste un acte éditorial distinct, non automatisé par l'acceptation d'une contribution, cohérent avec l'interdiction absolue de modifier le référentiel depuis l'application). `lot_submissions.integrated_fact_id` trace ce lien.
5. **Conserver l'identifiant de la contribution d'origine** — `lot_submissions.id` reste la clé de traçabilité, référencée depuis `historical_facts` (via une note ou, si nécessaire en Phase 2, une colonne `origin_submission_id` sur `historical_facts` — à ajouter si l'usage réel le justifie, actuellement couvert par `lot_submissions.integrated_fact_id` dans l'autre sens, suffisant pour la traçabilité descendante ; la traçabilité montante — retrouver la soumission depuis un fait — se fait par une requête inverse, pas une colonne dupliquée).
6. **Enregistrer l'administrateur ayant validé** — `historical_facts.validated_by` + `lot_submission_reviews.reviewer_id` + `lot_change_log.actor_id`, trois traces complémentaires et cohérentes entre elles.
7. **Enregistrer la date et la version de la base** — `lot_change_log.after_state` inclut la référence à la ligne `lot_data_versions` active au moment de l'intégration.

## 4. Journalisation systématique

Toute décision de modération (§2 et §3) produit une entrée dans `lot_change_log` avec `justification` obligatoirement renseignée. Une décision « refusée » sans justification écrite n'est pas permise par le modèle (contrainte `check (length(trim(justification)) > 0)`).

## 5. Cas limites prévus (tests Phase 4)

- **Soumission en doublon** : deux utilisateurs soumettent indépendamment un marquage très proche. Aucune détection automatique de doublon entre soumissions n'est proposée en V5 (seulement entre une soumission et le référentiel existant, via le moteur V4.1 en lecture) — un administrateur traite les deux séparément et peut les rapprocher manuellement dans ses notes.
- **Modification par un autre utilisateur** : bloquée par RLS (`submitted_by = auth.uid()` sur `update`), testée explicitement en Phase 4.
- **Vérification de l'absence d'intégration automatique** : test consistant à accepter une contribution et vérifier que `DATABASE_ULTIME_NORMALISEE.json` et le compte total de références restent strictement inchangés — seule une ligne `historical_facts`/`lot_change_log` apparaît.
