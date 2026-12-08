# Helmet Legends — Inventaire des fonctionnalités (Phase 0)

16 écrans au total (15 routés via l'état `screen` d'`App.js`, 1 routé par URL dans `index.js`).

## Accueil — `src/screens/Home.jsx`
- Menu principal vers tous les autres écrans.
- Sélecteur de langue FR/EN (toggle visuel).
- Bannière/CTA "Commence ta collection" affichée uniquement si `collectionCount === 0`.
- Modale de bienvenue au premier lancement (gate `localStorage`, clé `hl_welcome_seen`), affichée seulement si la collection est vide.
- Lien visible vers le Tableau de bord admin, uniquement si `profile.is_admin`.

## Ma Collection — `src/screens/Registry.jsx`
- Liste des casques du compte courant (`collection` passé depuis `App.js`, déjà chargé en mémoire).
- Bouton "Ajouter une nouvelle pièce".
- Par casque : miniature, modèle, numéro de lot, badge fabricant, suppression, accès détail/édition.

## Ajout / édition d'un casque — `src/screens/AddHelmet.jsx` (667 lignes)
- Formulaire unique (pas d'étapes) : modèle (sélecteur hiérarchique Transition/Combat/Spécialisés), fabricant, branche, numéro de lot, description, taille coque, taille coiffe, état peinture, état coiffe, état jugulaire, décals, message d'expertise.
- 5 emplacements photo (principale, face, gauche, droite, intérieur) avec compression (`src/utils/imageCompressor.js`) avant upload Cloudinary.
- Aucun champ n'est techniquement `required` — mais aucune hiérarchisation visuelle entre champs essentiels et secondaires (tout est affiché à plat).
- Pas de sauvegarde brouillon ; une sortie avant la sauvegarde finale perd la saisie.
- Peut être pré-rempli depuis le module Expert (identification) via `setSelectedHelmet`.

## Détail d'un casque — `src/screens/Details.jsx`
- Affichage complet d'une fiche (photos en carrousel, caractéristiques, description).
- Génération et téléchargement du certificat PDF (`src/utils/pdfGenerator.js`), incluant un QR code pointant vers `/helmet/:id`.
- Actions de publication (vitrine galerie / vente / échange), réservées aux comptes sécurisés (appliqué aussi côté serveur, trigger `require_profile_for_public_helmet`).
- Accès à l'édition.

## Statistiques personnelles — `src/screens/Stats.jsx`
- Statistiques calculées côté client à partir de la collection déjà en mémoire (confirmé : aucun import Supabase dans ce fichier) : répartition par modèle/fabricant, etc.

## Expertise / identification — `src/screens/Expert.jsx`
- Arbre de décision pédagogique à règles explicites (pas de vision par IA) pour aider à identifier un casque : bords de coque, évents, décals comparés à des images de référence statiques (`src/assets/*-hero.webp`, `*-small.webp`).
- Mène vers `AddHelmet` avec les champs identifiés pré-remplis.
- **Point d'attention relevé par le plan directeur** : à ce stade, les conclusions ne sont pas systématiquement accompagnées d'un niveau de confiance ni d'un avertissement explicite d'incertitude sur chaque résultat (à vérifier précisément écran par écran en Phase 2).

## Comparateur d'insigne — `src/screens/Compare.jsx`
- Écran existant mais **désactivé** par `COMPARATOR_ENABLED = false` (`src/config/features.js`), pour cause de droits non clarifiés sur les images de décals de référence. Code conservé, non supprimé.

## Manuel de l'Expert — `src/screens/Handbook.jsx`
- Contenu documentaire statique (genèse/héraldique, métallurgie, expertise par arme : Heer, Luftwaffe, Kriegsmarine, Waffen-SS). Aucun appel serveur.
- 27 occurrences du motif `isFr ? "..." : "..."` — le fichier avec la plus forte densité de chaînes non centralisées dans `src/data/translations.js` (voir `KNOWN_ISSUES.md` §Internationalisation).

## Recherche par lot — `src/screens/LotSearch.jsx`
- Télécharge `public/DATABASE_ULTIME_NORMALISEE.json` (16 Mo) au premier lancement d'une recherche, puis filtre entièrement côté navigateur (fabricant + numéro de lot, normalisation des zéros de tête).
- Statistiques de production (répartition par arme/fabricant) **codées en dur** dans le composant (`BRANCH_CONFIG`, `MFR_STATS`), pas calculées depuis la base réelle — à corriger en Phase 3 selon le plan directeur, qui l'interdit explicitement ("Ne pas figer les statistiques fabricants dans le code").
- Gestion d'erreur réseau avec retry (ajoutée lors d'un audit antérieur).

## Mon Compte — `src/screens/Account.jsx`
- Conversion d'un compte anonyme en compte sécurisé (email + mot de passe) via `supabase.auth.updateUser`.
- Connexion (`signInWithPassword`) / déconnexion (`signOut`, recrée automatiquement une session anonyme ensuite).
- Modification du profil (pseudo) — le pseudo est rendu définitif après la première définition (trigger serveur `prevent_username_change`).
- **Confirmé : aucune fonction de suppression de compte dans l'app** (recherche "suppr"/"delete" sur `Account.jsx` : 0 résultat). La suppression n'existe qu'en procédure manuelle hors-app (contact via la page Facebook, documentée dans `public/privacy.html`). Le plan directeur §7.3 exige une suppression "depuis l'application" — point à traiter en priorité, voir `KNOWN_ISSUES.md`.

## Galerie — `src/screens/Gallery.jsx`
- Vitrine publique des casques publiés volontairement (`is_public = true`), via `get_public_gallery` (RPC, réservé aux comptes sécurisés côté serveur).
- Action "Contacter" le propriétaire → `start_conversation_about_helmet`.
- Modération admin : `admin_hide_from_gallery`.
- **0 pièce publiée à ce jour** (donnée réelle Supabase, décembre 2026).

## Vente & Échange — `src/screens/Listings.jsx`
- Même mécanique que la Galerie, filtrée sur `listing_type is not null`, via `get_public_listings`.
- **0 annonce publiée à ce jour.**

## Messagerie — `src/screens/Messages.jsx`
- Liste des conversations (`get_my_conversations`), vue fil de discussion avec Supabase Realtime pour la réception en direct (`supabase.channel`).
- Compteur de messages non lus (`get_unread_message_count`), marquage lu (`mark_conversation_read`).
- Blocage (table `blocked_users`) et signalement (table `reports`).
- Notifications push via Service Worker + Edge Function `notify-new-message` (secret partagé stocké dans Supabase Vault, migré lors d'un audit sécurité antérieur).
- Navigation interne synchronisée avec l'historique navigateur (geste retour).
- **1 conversation, 10 messages au total à ce jour** (donnée réelle Supabase).

## Liens utiles — `src/screens/Links.jsx`
- Page statique de liens externes (page Facebook de l'app, sites de référence militaria). Utilise `translations.js`.

## Tableau de bord admin — `src/screens/Dashboard.jsx`
- Réservé aux comptes avec `profiles.is_admin = true` (vérifié aussi côté serveur par la fonction `get_admin_dashboard_stats`, SECURITY DEFINER).
- Statistiques : comptes (total/anonymes/sécurisés), casques, galerie, annonces, messages, signalements/blocages, graphiques 14 jours.

## Fiche publique (certificat) — `src/screens/PublicHelmet.jsx`
- Seule route basée sur une URL réelle : `/helmet/:id` (36 caractères hexadécimaux avec tirets, format UUID), interceptée dans `src/index.js` avant le montage de `App`.
- Lecture seule, sans authentification, via la fonction serveur `get_public_helmet_certificate` (accepte n'importe quel UUID existant, sans vérifier `is_public` — modèle de partage "par lien", documenté comme volontaire dans le code).

## Veille Militaria (ajout récent, non intégré à la navigation) — `src/utils/helmetFilter.js` + `src/components/WatchlistTable.jsx`
- Service de filtrage pur (M35/M40/M34 stricts, exclusion M42/repro/pièces détachées, authenticité des décals, budget 250-800 € avec dérogation SS/Polizei) + composant de tableau de résultats.
- **Ne récupère aucune annonce lui-même** : aucune source de données externe n'existe dans le projet (pas de scraper, pas d'API marketplace). Pas encore accessible depuis aucun écran de l'app.

## Code présent mais mort ou inactif
- `src/hooks/useCollection.js` : non importé nulle part (voir `AS_IS_AUDIT.md` §5).
- `src/screens/Compare.jsx` : accessible dans le code mais non atteignable tant que `COMPARATOR_ENABLED = false`.