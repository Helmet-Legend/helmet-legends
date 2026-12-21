# A & R — Partagez vos souvenirs

Site du mariage du 22 mai 2027 : les invités scannent le QR code posé sur les tables
et envoient leurs photos et vidéos. Seuls les mariés peuvent les voir et les télécharger.

| Page | Pour qui | Rôle |
|---|---|---|
| `/` | Invités | Envoi des photos et vidéos (sans compte, sans application) |
| `/admin.html` | Mariés | Galerie privée, téléchargement de tout, suppression |
| `/cartes.html` | Mariés | Cartes de table avec QR code, à imprimer ou en PDF |

## Technique

- Site statique (Vite), hébergé sur Vercel.
- Fichiers stockés dans Supabase Storage (bucket privé `souvenirs`).
- Envois « reprenables » (protocole TUS, morceaux de 6 Mo) : si le réseau coupe,
  l'envoi reprend là où il s'était arrêté.
- Règles d'accès : `supabase/schema.sql`.

## Variables d'environnement

```
VITE_SUPABASE_URL=https://<projet>.supabase.co
VITE_SUPABASE_ANON_KEY=<clé publique anon>
VITE_MAX_FILE_MB=50        # 50 en offre gratuite ; 2048 en offre Pro
```

## Avant le mariage

1. Passer l'organisation Supabase en offre Pro (stockage 100 Go, fichiers de plusieurs Go),
   puis augmenter la limite du bucket et `VITE_MAX_FILE_MB`.
2. Tester l'envoi depuis un iPhone et un Android, en 4G, sur place si possible.
3. Imprimer les cartes depuis `/cartes.html`.

## Développement

```
npm install
npm run dev
```
