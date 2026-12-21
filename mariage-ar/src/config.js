// Réglages du site. Les valeurs viennent des variables d'environnement VITE_*
// (fichier .env en local, réglages du projet sur Vercel).
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const BUCKET = 'souvenirs';
export const FOLDER = 'invites';

// Taille maximale d'un fichier, en Mo. Elle doit correspondre à la limite du
// bucket Supabase (50 Mo en offre gratuite, jusqu'à plusieurs Go en offre Pro).
export const MAX_FILE_MB = Number(import.meta.env.VITE_MAX_FILE_MB || 50);

// Adresse d'envoi « reprenable » (protocole TUS). On utilise l'hôte de stockage
// direct de Supabase, recommandé pour les gros fichiers.
export const TUS_ENDPOINT =
  import.meta.env.VITE_TUS_ENDPOINT ||
  (SUPABASE_URL
    ? SUPABASE_URL.replace('.supabase.co', '.storage.supabase.co') + '/storage/v1/upload/resumable'
    : '');
