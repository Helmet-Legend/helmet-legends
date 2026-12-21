import './style.css';
import './guest.css';
import { Upload } from 'tus-js-client';
import monogram from './monogram.svg?raw';
import { SUPABASE_KEY, BUCKET, FOLDER, MAX_FILE_MB, TUS_ENDPOINT } from './config.js';

document.querySelectorAll('[data-monogram]').forEach((el) => (el.innerHTML = monogram));

const $ = (id) => document.getElementById(id);
const champPrenom = $('prenom');
const inputFichiers = $('fichiers');
const sections = { choix: $('choix'), envoi: $('envoi'), merci: $('merci') };

const SIMULTANES = 3; // nombre de fichiers envoyés en même temps
const TAILLE_MORCEAU = 6 * 1024 * 1024; // imposé par Supabase pour les envois reprenables
const MAX_OCTETS = MAX_FILE_MB * 1024 * 1024;
// On réessaie pendant près d'une heure avant d'abandonner un fichier.
const DELAIS = [0, 1000, 3000, 5000, 10000, ...Array(220).fill(15000)];

const ICONE_VIDEO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="14" height="14" rx="3"/><path d="M16.5 10l5-3v10l-5-3z"/></svg>';
const ICONE_PHOTO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/></svg>';
const ICONE_COCHE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

/** @type {Array<{file: File, el: HTMLElement, etat: string, envoye: number, upload?: Upload, enAttenteReseau?: boolean}>} */
let fichiers = [];
let actifs = 0;
let verrouEcran = null;

// ---------- Prénom mémorisé ----------
try {
  champPrenom.value = localStorage.getItem('prenom') || '';
} catch {}
champPrenom.addEventListener('change', () => {
  try {
    localStorage.setItem('prenom', champPrenom.value.trim());
  } catch {}
});

// ---------- Choix des fichiers ----------
$('ajouter').addEventListener('click', () => inputFichiers.click());
$('encore').addEventListener('click', () => {
  fichiers = [];
  $('liste').innerHTML = '';
  afficher('choix');
  inputFichiers.click();
});

inputFichiers.addEventListener('change', () => {
  const choisis = Array.from(inputFichiers.files || []);
  inputFichiers.value = '';
  if (!choisis.length) return;
  try {
    localStorage.setItem('prenom', champPrenom.value.trim());
  } catch {}
  afficher('envoi');
  for (const file of choisis) ajouterFichier(file);
  majResume();
  lancer();
});

function afficher(nom) {
  for (const [cle, el] of Object.entries(sections)) el.classList.toggle('cache', cle !== nom);
  if (nom !== 'choix') sections[nom].scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function ajouterFichier(file) {
  const type = typeDe(file);
  const estVideo = type.startsWith('video/');
  const li = document.createElement('li');
  li.className = 'vignette';
  li.innerHTML = `<div class="icone">${estVideo ? ICONE_VIDEO : ICONE_PHOTO}</div>
    <div class="etat"></div><div class="mini-barre"><span></span></div><div class="coche">${ICONE_COCHE}</div>`;
  if (!estVideo) {
    const img = new Image();
    img.decoding = 'async';
    img.loading = 'lazy';
    img.alt = '';
    img.onload = () => li.querySelector('.icone')?.remove();
    img.onerror = () => img.remove(); // ex. HEIC non affichable : on garde l'icône
    img.src = URL.createObjectURL(file);
    li.prepend(img);
  }
  $('liste').append(li);

  const item = { file, el: li, etat: 'attente', envoye: 0, type };
  if (file.size === 0) erreur(item, 'Fichier vide');
  else if (file.size > MAX_OCTETS) erreur(item, `Trop lourd (max ${MAX_FILE_MB} Mo)`);
  fichiers.push(item);
}

// ---------- Envoi ----------
function lancer() {
  activerVerrouEcran();
  while (actifs < SIMULTANES) {
    const suivant = fichiers.find((f) => f.etat === 'attente');
    if (!suivant) break;
    envoyer(suivant);
  }
  majResume();
}

function envoyer(item) {
  actifs++;
  item.etat = 'envoi';
  item.el.classList.remove('erreur');
  item.el.querySelector('.etat').textContent = '';

  const upload = new Upload(item.file, {
    endpoint: TUS_ENDPOINT,
    retryDelays: DELAIS,
    chunkSize: TAILLE_MORCEAU,
    uploadDataDuringCreation: true,
    removeFingerprintOnSuccess: true,
    headers: {
      authorization: `Bearer ${SUPABASE_KEY}`,
      apikey: SUPABASE_KEY,
      'x-upsert': 'false',
    },
    metadata: {
      bucketName: BUCKET,
      objectName: item.nom || (item.nom = nomFichier(item)),
      contentType: item.type,
      cacheControl: '3600',
    },
    onProgress(envoye) {
      item.envoye = envoye;
      if (item.enAttenteReseau) {
        item.enAttenteReseau = false;
        majAlerteReseau();
      }
      const pct = Math.round((envoye / item.file.size) * 100);
      item.el.querySelector('.mini-barre span').style.width = pct + '%';
      majResume();
    },
    onShouldRetry(err) {
      const statut = err?.originalResponse?.getStatus?.() || 0;
      if (estDefinitif(statut)) return false;
      item.enAttenteReseau = true;
      majAlerteReseau();
      return true;
    },
    onSuccess() {
      termine(item);
    },
    onError(err) {
      const statut = err?.originalResponse?.getStatus?.() || 0;
      // 409 : le fichier existe déjà sous ce nom unique, donc il est bien arrivé
      // (cas d'une réponse perdue sur un réseau instable).
      if (statut === 409) return termine(item);
      actifs--;
      erreur(item, messageErreur(statut));
      lancer();
      finSiFini();
    },
  });
  item.upload = upload;

  // Reprend un envoi interrompu du même fichier si possible.
  upload
    .findPreviousUploads()
    .then((precedents) => {
      if (precedents.length) upload.resumeFromPreviousUpload(precedents[0]);
      upload.start();
    })
    .catch(() => upload.start());
}

function termine(item) {
  actifs--;
  item.etat = 'ok';
  item.envoye = item.file.size;
  item.enAttenteReseau = false;
  item.el.classList.add('ok');
  majAlerteReseau();
  majResume();
  lancer();
  finSiFini();
}

function erreur(item, message) {
  item.etat = 'erreur';
  item.el.classList.add('erreur');
  const etat = item.el.querySelector('.etat');
  etat.innerHTML = `<div>${message}${peutReessayer(message) ? '<br><button type="button">Réessayer</button>' : ''}</div>`;
  etat.querySelector('button')?.addEventListener('click', () => {
    item.etat = 'attente';
    item.envoye = 0;
    item.el.classList.remove('erreur');
    etat.textContent = '';
    afficher('envoi');
    lancer();
  });
  majResume();
}

const peutReessayer = (m) => !m.startsWith('Trop lourd') && !m.startsWith('Fichier vide') && !m.startsWith('Format');

function estDefinitif(statut) {
  return [400, 401, 403, 404, 409, 413, 415].includes(statut);
}

function messageErreur(statut) {
  if (statut === 413) return `Trop lourd (max ${MAX_FILE_MB} Mo)`;
  if (statut === 415) return 'Format non accepté';
  return 'Échec de l’envoi';
}

function finSiFini() {
  const enCours = fichiers.some((f) => f.etat === 'attente' || f.etat === 'envoi');
  if (enCours) return;
  libererVerrouEcran();
  const reussis = fichiers.filter((f) => f.etat === 'ok').length;
  const rates = fichiers.length - reussis;
  if (rates === 0 && reussis > 0) {
    const prenom = champPrenom.value.trim().split(/\s+/)[0];
    $('merci-titre').textContent = prenom ? `Merci ${prenom} !` : 'Merci !';
    $('merci-texte').textContent =
      reussis > 1
        ? `Vos ${reussis} souvenirs sont bien arrivés chez les mariés.`
        : 'Votre souvenir est bien arrivé chez les mariés.';
    setTimeout(() => afficher('merci'), 700);
  } else {
    $('envoi-titre').textContent = reussis ? 'Presque terminé' : 'Envoi impossible';
    $('conseil').textContent =
      `${rates} fichier${rates > 1 ? 's n’ont' : ' n’a'} pas pu être envoyé${rates > 1 ? 's' : ''}. ` +
      'Touchez « Réessayer » sur la vignette, ou réessayez plus tard en Wi-Fi.';
  }
}

function majResume() {
  const total = fichiers.length;
  const ok = fichiers.filter((f) => f.etat === 'ok').length;
  const valides = fichiers.filter((f) => f.etat !== 'erreur' || f.envoye > 0);
  const octetsTotal = valides.reduce((s, f) => s + f.file.size, 0) || 1;
  const octetsEnvoyes = valides.reduce((s, f) => s + f.envoye, 0);
  $('envoi-compte').textContent = `${ok} / ${total}`;
  $('barre-totale').style.width = Math.min(100, (octetsEnvoyes / octetsTotal) * 100) + '%';
  if (fichiers.some((f) => f.etat === 'attente' || f.etat === 'envoi')) {
    $('envoi-titre').textContent = 'Envoi en cours…';
    $('conseil').textContent = 'Gardez cette page ouverte jusqu’à la fin de l’envoi.';
  }
}

function majAlerteReseau() {
  const attente = fichiers.some((f) => f.etat === 'envoi' && f.enAttenteReseau);
  $('alerte-reseau').classList.toggle('cache', !attente && navigator.onLine);
}
window.addEventListener('offline', majAlerteReseau);
window.addEventListener('online', majAlerteReseau);

// Prévenir avant de quitter la page pendant un envoi.
window.addEventListener('beforeunload', (e) => {
  if (fichiers.some((f) => f.etat === 'envoi' || f.etat === 'attente')) {
    e.preventDefault();
    e.returnValue = '';
  }
});

// Empêche l'écran de se mettre en veille pendant l'envoi (sinon le téléphone met l'envoi en pause).
async function activerVerrouEcran() {
  try {
    if ('wakeLock' in navigator && !verrouEcran && document.visibilityState === 'visible') {
      verrouEcran = await navigator.wakeLock.request('screen');
      verrouEcran.addEventListener('release', () => (verrouEcran = null));
    }
  } catch {}
}
function libererVerrouEcran() {
  verrouEcran?.release().catch(() => {});
  verrouEcran = null;
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && fichiers.some((f) => f.etat === 'envoi')) activerVerrouEcran();
});

// ---------- Utilitaires ----------
const TYPES = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp',
  heic: 'image/heic', heif: 'image/heif', avif: 'image/avif', dng: 'image/x-adobe-dng',
  mp4: 'video/mp4', mov: 'video/quicktime', m4v: 'video/x-m4v', '3gp': 'video/3gpp',
  webm: 'video/webm', avi: 'video/x-msvideo', mkv: 'video/x-matroska',
};

function extension(file) {
  const m = /\.([a-z0-9]{1,5})$/i.exec(file.name || '');
  if (m) return m[1].toLowerCase();
  const t = (file.type || '').split('/')[1] || 'bin';
  return t === 'quicktime' ? 'mov' : t.replace('jpeg', 'jpg').slice(0, 5);
}

function typeDe(file) {
  if (file.type && /^(image|video)\//.test(file.type)) return file.type;
  return TYPES[extension(file)] || 'image/jpeg';
}

function nettoyer(texte) {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30);
}

function nomFichier(item) {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  const horodatage = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}`;
  const alea = Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 8);
  const prenom = nettoyer(champPrenom.value.trim()) || 'invite';
  return `${FOLDER}/${horodatage}_${prenom}_${alea}.${extension(item.file)}`;
}
