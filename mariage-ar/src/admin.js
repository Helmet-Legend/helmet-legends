import './style.css';
import './admin.css';
import { createClient } from '@supabase/supabase-js';
import monogram from './monogram.svg?raw';
import { SUPABASE_URL, SUPABASE_KEY, BUCKET, FOLDER } from './config.js';

document.querySelectorAll('[data-monogram]').forEach((el) => (el.innerHTML = monogram));

const $ = (id) => document.getElementById(id);
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const stockage = supabase.storage.from(BUCKET);

const PAR_PAGE = 60;
const EXT_VIDEO = /\.(mp4|mov|m4v|3gp|webm|avi|mkv)$/i;
const ICONE_VIDEO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="14" height="14" rx="3"/><path d="M16.5 10l5-3v10l-5-3z"/></svg>';
const ICONE_PHOTO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/></svg>';

let tous = []; // { nom, chemin, taille, date, invite, video }
let filtre = 'tout';
let filtreInvite = '';
let affiches = 0;
const liensSignes = new Map();

// ---------- Connexion ----------
$('form-connexion').addEventListener('submit', async (e) => {
  e.preventDefault();
  const bouton = e.submitter;
  bouton.disabled = true;
  $('erreur-connexion').classList.add('cache');
  const { error } = await supabase.auth.signInWithPassword({
    email: $('email').value.trim(),
    password: $('mdp').value,
  });
  bouton.disabled = false;
  if (error) {
    $('erreur-connexion').textContent = 'E-mail ou mot de passe incorrect.';
    $('erreur-connexion').classList.remove('cache');
    return;
  }
  ouvrirGalerie();
});

$('deconnexion').addEventListener('click', async () => {
  await supabase.auth.signOut();
  location.reload();
});

supabase.auth.getSession().then(({ data }) => {
  if (data.session) ouvrirGalerie();
});

function ouvrirGalerie() {
  $('ecran-connexion').classList.add('cache');
  $('ecran-galerie').classList.remove('cache');
  charger();
}

// ---------- Chargement ----------
$('actualiser').addEventListener('click', charger);

async function listerTout() {
  const resultat = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await stockage.list(FOLDER, {
      limit: 1000,
      offset,
      sortBy: { column: 'created_at', order: 'desc' },
    });
    if (error) throw error;
    resultat.push(...data.filter((o) => o.id)); // ignore les dossiers
    if (data.length < 1000) break;
  }
  return resultat;
}

async function charger() {
  $('stats').textContent = 'Chargement…';
  try {
    const objets = await listerTout();
    tous = objets.map((o) => {
      // nom : AAAA-MM-JJ_HH-MM-SS_prenom_alea.ext
      const morceaux = o.name.split('_');
      return {
        nom: o.name,
        chemin: `${FOLDER}/${o.name}`,
        taille: o.metadata?.size || 0,
        date: new Date(o.created_at),
        invite: nomInvite(morceaux),
        video: EXT_VIDEO.test(o.name) || (o.metadata?.mimetype || '').startsWith('video/'),
      };
    });
  } catch (err) {
    $('stats').textContent = 'Impossible de charger les photos. Vérifiez votre connexion puis « Actualiser ».';
    console.error(err);
    return;
  }
  majStats();
  majListeInvites();
  rendre(true);
}

function majStats() {
  const photos = tous.filter((f) => !f.video).length;
  const videos = tous.length - photos;
  const go = tous.reduce((s, f) => s + f.taille, 0) / 1024 ** 3;
  const invites = new Set(tous.map((f) => f.invite)).size;
  $('stats').textContent =
    `${photos} photo${photos > 1 ? 's' : ''} · ${videos} vidéo${videos > 1 ? 's' : ''} · ` +
    `${invites} invité${invites > 1 ? 's' : ''} · ${go < 1 ? Math.round(go * 1024) + ' Mo' : go.toFixed(1) + ' Go'}`;
}

function majListeInvites() {
  const select = $('filtre-invite');
  const noms = [...new Set(tous.map((f) => f.invite))].sort((a, b) => a.localeCompare(b, 'fr'));
  select.innerHTML =
    '<option value="">Tous les invités</option>' + noms.map((n) => `<option value="${echapper(n)}">${echapper(n)}</option>`).join('');
  select.value = noms.includes(filtreInvite) ? filtreInvite : '';
}

// ---------- Filtres ----------
$('filtres').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-filtre]');
  if (!b) return;
  filtre = b.dataset.filtre;
  $('filtres').querySelectorAll('button').forEach((x) => x.classList.toggle('actif', x === b));
  rendre(true);
});
$('filtre-invite').addEventListener('change', (e) => {
  filtreInvite = e.target.value;
  rendre(true);
});
$('plus').addEventListener('click', () => rendre(false));

function filtres() {
  return tous.filter(
    (f) =>
      (filtre === 'tout' || (filtre === 'video') === f.video) && (!filtreInvite || f.invite === filtreInvite),
  );
}

// ---------- Affichage ----------
async function rendre(depuisDebut) {
  const liste = filtres();
  const grille = $('grille');
  if (depuisDebut) {
    grille.innerHTML = '';
    affiches = 0;
  }
  $('vide').classList.toggle('cache', liste.length > 0);
  const page = liste.slice(affiches, affiches + PAR_PAGE);
  affiches += page.length;
  $('plus').classList.toggle('cache', affiches >= liste.length);
  if (!page.length) return;

  await signer(page.map((f) => f.chemin));
  for (const f of page) grille.append(carte(f));
}

async function signer(chemins) {
  const manquants = chemins.filter((c) => !liensSignes.has(c));
  for (let i = 0; i < manquants.length; i += 100) {
    const lot = manquants.slice(i, i + 100);
    const { data, error } = await stockage.createSignedUrls(lot, 60 * 60 * 6);
    if (error) throw error;
    data.forEach((d) => d.signedUrl && liensSignes.set(d.path, d.signedUrl));
  }
}

function carte(f) {
  const lien = liensSignes.get(f.chemin);
  const li = document.createElement('li');
  li.className = 'element';
  const heure = f.date.toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  li.innerHTML = `
    <a class="apercu" href="${lien}" target="_blank" rel="noopener">
      <div class="icone">${f.video ? ICONE_VIDEO : ICONE_PHOTO}</div>
      ${f.video ? '<span class="badge">Vidéo</span>' : ''}
    </a>
    <div class="infos">
      <strong>${echapper(f.invite)}</strong>
      <span>${heure} · ${tailleLisible(f.taille)}</span>
      <div class="outils">
        <a href="${lien}&download=${encodeURIComponent(f.nom)}">Télécharger</a>
        <button type="button" class="suppr" title="Supprimer" aria-label="Supprimer">✕</button>
      </div>
    </div>`;
  if (!f.video) {
    const img = new Image();
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = `Photo de ${f.invite}`;
    img.onload = () => li.querySelector('.icone')?.remove();
    img.onerror = () => img.remove();
    img.src = lien;
    li.querySelector('.apercu').prepend(img);
  }
  li.querySelector('.suppr').addEventListener('click', async () => {
    if (!confirm(`Supprimer définitivement ce fichier de ${f.invite} ?`)) return;
    const { error } = await stockage.remove([f.chemin]);
    if (error) return alert('Suppression impossible : ' + error.message);
    tous = tous.filter((x) => x !== f);
    li.remove();
    majStats();
  });
  return li;
}

// ---------- Tout télécharger ----------
$('tout-telecharger').addEventListener('click', async () => {
  if (!tous.length) return alert('Il n’y a encore rien à télécharger.');
  if (!('showDirectoryPicker' in window)) {
    alert(
      'Pour tout télécharger d’un coup, ouvrez cette page sur un ordinateur avec Google Chrome ou Microsoft Edge.\n\n' +
        'Sur ce navigateur, vous pouvez télécharger les fichiers un par un.',
    );
    return;
  }
  let dossier;
  try {
    dossier = await window.showDirectoryPicker({ mode: 'readwrite', id: 'souvenirs-mariage' });
  } catch {
    return; // annulé
  }

  const bloc = $('telechargement');
  const texte = $('telechargement-texte');
  const barre = $('telechargement-barre');
  bloc.classList.remove('cache');
  $('tout-telecharger').disabled = true;

  let faits = 0;
  let ignores = 0;
  let rates = 0;
  const liste = [...tous];
  try {
    await signer(liste.map((f) => f.chemin));
  } catch {
    texte.textContent = 'Impossible de préparer le téléchargement. Réessayez.';
    $('tout-telecharger').disabled = false;
    return;
  }

  const travailleur = async () => {
    while (liste.length) {
      const f = liste.shift();
      try {
        // Déjà présent dans le dossier avec la bonne taille : on passe.
        try {
          const existant = await (await dossier.getFileHandle(f.nom)).getFile();
          if (existant.size === f.taille && f.taille > 0) {
            ignores++;
            continue;
          }
        } catch {}
        const reponse = await fetch(liensSignes.get(f.chemin));
        if (!reponse.ok) throw new Error(reponse.status);
        const fichier = await dossier.getFileHandle(f.nom, { create: true });
        const flux = await fichier.createWritable();
        await reponse.body.pipeTo(flux);
        faits++;
      } catch (err) {
        console.error(f.nom, err);
        rates++;
      } finally {
        const total = tous.length;
        const fin = faits + ignores + rates;
        texte.textContent = `Téléchargement : ${fin} / ${total}` + (ignores ? ` (${ignores} déjà présents)` : '');
        barre.style.width = (fin / total) * 100 + '%';
      }
    }
  };
  await Promise.all([travailleur(), travailleur(), travailleur()]);

  texte.textContent = rates
    ? `Terminé, sauf ${rates} fichier${rates > 1 ? 's' : ''}. Relancez « Tout télécharger » sur le même dossier pour récupérer ceux qui manquent.`
    : `Terminé ! ${faits + ignores} fichiers sont dans le dossier « ${dossier.name} ».`;
  $('tout-telecharger').disabled = false;
});

// ---------- Utilitaires ----------
function nomInvite(morceaux) {
  const brut = morceaux.length >= 4 ? morceaux.slice(2, -1).join('_') : '';
  if (!brut || brut === 'invite') return 'Sans prénom';
  return brut
    .split('-')
    .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
    .join(' ');
}

function tailleLisible(octets) {
  if (!octets) return '';
  if (octets < 1024 ** 2) return Math.round(octets / 1024) + ' Ko';
  if (octets < 1024 ** 3) return (octets / 1024 ** 2).toFixed(1).replace('.', ',') + ' Mo';
  return (octets / 1024 ** 3).toFixed(2).replace('.', ',') + ' Go';
}

function echapper(t) {
  return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
