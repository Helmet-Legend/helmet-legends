const ASSETS = {
  "hero": "assets/hero.webp",
  "featured": "assets/featured.webp",
  "helmet3": "assets/helmet3.webp",
  "factories": "assets/factories.webp",
  "liners": "assets/liners.webp",
  "ch2bis": "assets/ch2bis.webp",
  "ch1": "assets/ch1.webp",
  "decal_heer_et": "assets/decal_heer_et.webp",
  "decal_km_et": "assets/decal_km_et.webp",
  "decal_heer_q": "assets/decal_heer_q.webp",
  "decal_police_q": "assets/decal_police_q.webp",
  "decal_ss": "assets/decal_ss.webp",
  "decal_lw": "assets/decal_lw.webp",
  "decal_km": "assets/decal_km.webp"
};

const chapters = window.HL_CHAPTERS || [];
const categories = window.HL_CATEGORIES || [];

let currentChapter = null;
let activeTab = 'synthesis';
let activeCat = 'all';
let activeDecalFilter = 'all';
let pickedPhotoData = '';

// LocalStorage State (compatible with existing hl_registry_v2)
let registry = JSON.parse(localStorage.getItem('hl_registry_v2') || '[]');
let favIds = JSON.parse(localStorage.getItem('hl_favs_v2') || '[]');
let readIds = JSON.parse(localStorage.getItem('hl_read_v2') || '[]');
let lastChapterId = localStorage.getItem('hl_last_ch_v2') || '';

const imgPool = [ASSETS.hero, ASSETS.featured, ASSETS.helmet3, ASSETS.factories, ASSETS.liners, ASSETS.ch2bis];

function imageFor(c) {
  if (c.id === 'ch1') return ASSETS.ch1;
  if (c.id === 'ch2bis') return ASSETS.ch2bis;
  if (/insign|décal|branche|heer|luftwaffe|kriegsmarine|ss|police/i.test(c.title)) return ASSETS.decal_heer_et;
  if (/intérieur|cuir|camo|jugulaire/i.test(c.title)) return ASSETS.liners;
  if (/vent|fabricant|usine/i.test(c.title)) return ASSETS.factories;
  return imgPool[chapters.indexOf(c) % imgPool.length];
}

function estimateReadTime(c) {
  const text = [c.summary, ...(c.tldr || []), ...(c.sections || []).flatMap(s => [s.heading, ...(s.points || [])])].join(' ');
  const words = text.trim().split(/\s+/).length;
  return Math.max(2, Math.round(words / 160)) + ' min';
}

function shortNum(num) {
  return String(num || '').replace(/Chapitre\s*/i, 'CH. ').toUpperCase();
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2300);
}

// Navigation
function go(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === page));
  const navKey = page === 'detail' ? 'encyclopedia' : page;
  document.querySelectorAll('[data-page]').forEach(b => b.classList.toggle('active', b.dataset.page === navKey));
  const names = {
    home: 'ACCUEIL',
    encyclopedia: 'ARCHIVES',
    detail: 'FICHE CHAPITRE',
    tools: 'OUTILS & COMPARATEUR',
    decals: 'INSIGNES & DÉCALCOMANIES',
    registry: 'MON REGISTRE'
  };
  document.getElementById('crumb').textContent = 'HELMET LEGENDS / ' + (names[page] || page.toUpperCase());
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (page === 'home') updateHomeStats();
  if (page === 'registry') renderRegistry();
  if (page === 'tools') { updateDiagnosis(); renderCompare(); }
}

document.querySelectorAll('[data-page]').forEach(b => b.addEventListener('click', () => go(b.dataset.page)));

function openTools(tab) {
  go('tools');
  switchTool(tab);
}

function switchTool(tab) {
  document.getElementById('segIdentify').classList.toggle('active', tab === 'identify');
  document.getElementById('segCompare').classList.toggle('active', tab === 'compare');
  document.getElementById('paneIdentify').classList.toggle('active', tab === 'identify');
  document.getElementById('paneCompare').classList.toggle('active', tab === 'compare');
}

// Home
function initHomeVisuals() {
  document.getElementById('heroCard').style.backgroundImage = `url('${ASSETS.hero}')`;
  document.getElementById('featuredImg').src = ASSETS.featured;
  document.getElementById('heroChCount').textContent = chapters.length;
  updateHomeStats();
}

function updateHomeStats() {
  document.getElementById('statItems').textContent = registry.length;
  document.getElementById('statRead').textContent = readIds.length;
  document.getElementById('statFavs').textContent = favIds.length;
  const rc = document.getElementById('resumeCard');
  const last = chapters.find(c => c.id === lastChapterId);
  if (last) {
    document.getElementById('resumeTitle').textContent = `${last.number} — ${last.title}`;
    rc.classList.add('show');
  } else {
    rc.classList.remove('show');
  }
}

function resumeLastChapter() {
  if (lastChapterId) openChapterById(lastChapterId);
}

function runGlobalSearch() {
  const q = document.getElementById('globalSearch').value.trim();
  document.getElementById('catalogSearch').value = q;
  activeCat = 'all';
  renderCategoryChips();
  renderCatalog();
  go('encyclopedia');
}

// Encyclopedia & Deep Search
function renderCategoryChips() {
  const items = [
    ...categories.map(c => ({ id: c.id, label: c.id === 'all' ? 'Tous' : c.labelFr })),
    { id: 'favs', label: `★ Favoris (${favIds.length})` }
  ];
  document.getElementById('categoryChips').innerHTML = items.map(it =>
    `<button class="chip ${activeCat === it.id ? 'active' : ''}" onclick="selectCategory('${it.id}')">${escapeHtml(it.label)}</button>`
  ).join('');
}

function selectCategory(id) {
  activeCat = id;
  renderCategoryChips();
  renderCatalog();
}

function resetFilters() {
  document.getElementById('catalogSearch').value = '';
  activeCat = 'all';
  renderCategoryChips();
  renderCatalog();
}

function chapterSearchBlob(c) {
  const secText = (c.sections || []).map(s => {
    const tbl = s.table ? [...(s.table.headers || []), ...(s.table.rows || []).flat()].join(' ') : '';
    return [s.heading, ...(s.points || []), tbl].join(' ');
  }).join(' ');
  const call = c.callout ? `${c.callout.title} ${c.callout.text}` : '';
  return [c.number, c.title, c.titleEn, c.summary, ...(c.tldr || []), secText, call].join(' ').toLowerCase();
}

function renderCatalog() {
  const q = (document.getElementById('catalogSearch').value || '').trim().toLowerCase();
  document.getElementById('catalogClear').classList.toggle('show', q.length > 0);
  const list = chapters.filter(c => {
    if (activeCat === 'favs' && !favIds.includes(c.id)) return false;
    if (activeCat !== 'all' && activeCat !== 'favs' && c.category !== activeCat) return false;
    if (q && !chapterSearchBlob(c).includes(q)) return false;
    return true;
  });
  document.getElementById('catalogCount').textContent = `${list.length} chapitre${list.length > 1 ? 's' : ''}`;
  document.getElementById('catalogGrid').innerHTML = list.length ? list.map(c => {
    const isFav = favIds.includes(c.id);
    const isRead = readIds.includes(c.id);
    return `
      <article class="ch-card" onclick="openChapterById('${escapeHtml(c.id)}')">
        <div>
          <div class="ch-meta">
            <span class="pill">${escapeHtml(shortNum(c.number))}</span>
            <span class="ch-time">${estimateReadTime(c)}</span>
            ${isRead ? '<span class="pill sage">Lu</span>' : ''}
            ${isFav ? '<span class="pill">★</span>' : ''}
          </div>
          <h3>${escapeHtml(c.title)}</h3>
          <p>${escapeHtml(c.summary)}</p>
        </div>
        <img class="ch-thumb" src="${imageFor(c)}" alt="${escapeHtml(c.title)}" loading="lazy">
      </article>
    `;
  }).join('') : '<div class="empty-state"><b>Aucun résultat</b>Essayez un autre mot-clé ou réinitialisez les filtres.</div>';
}

// Chapter Detail
function openChapterById(id) {
  const idx = chapters.findIndex(x => x.id === id);
  if (idx < 0) return;
  const c = chapters[idx];
  currentChapter = c;

  lastChapterId = c.id;
  localStorage.setItem('hl_last_ch_v2', c.id);
  if (!readIds.includes(c.id)) {
    readIds.push(c.id);
    localStorage.setItem('hl_read_v2', JSON.stringify(readIds));
  }

  const catLabel = (categories.find(x => x.id === c.category)?.labelFr || c.category).toUpperCase();
  document.getElementById('stickyChapterNum').textContent = `${shortNum(c.number)} · ${catLabel}`;
  document.getElementById('detailNumber').textContent = `${c.number} · ${catLabel} · ${estimateReadTime(c)}`;
  document.getElementById('detailTitle').textContent = c.title;
  document.getElementById('detailSummary').textContent = c.summary;
  document.getElementById('detailImage').src = imageFor(c);

  const tablesCount = (c.sections || []).filter(s => s.table).length;
  const tblBtn = document.getElementById('tabTablesBtn');
  if (tablesCount > 0) {
    tblBtn.style.display = '';
    tblBtn.textContent = `Tableaux (${tablesCount})`;
  } else {
    tblBtn.style.display = 'none';
  }

  activeTab = 'synthesis';
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === activeTab));

  document.getElementById('favBtn').classList.toggle('active', favIds.includes(c.id));
  document.getElementById('pagerCounter').textContent = `${idx + 1} / ${chapters.length}`;
  document.getElementById('prevChBtn').disabled = idx === 0;
  document.getElementById('nextChBtn').disabled = idx === chapters.length - 1;
  document.getElementById('prevChBtn').style.opacity = idx === 0 ? '.4' : '1';
  document.getElementById('nextChBtn').style.opacity = idx === chapters.length - 1 ? '.4' : '1';

  renderDetail();
  renderRelated(c);
  renderCatalog();
  go('detail');
}

// Liens croisés pédagogiques : chaque fiche-chapitre renvoie vers d'autres
// fiches (chapitres liés + insignes/décalcomanies illustrant ce chapitre),
// et chaque décalcomanie renvoie déjà vers son chapitre (voir openLightbox).
// Objectif : navigation en toile, pas en cul-de-sac, pour apprendre en
// rebondissant d'une fiche à l'autre plutôt qu'en revenant systématiquement
// à la liste.
function renderRelated(c) {
  const wrap = document.getElementById('relatedSection');
  if (!wrap) return;

  const relatedIds = c.relatedChapters || [];
  const relatedChapters = relatedIds
    .map(id => chapters.find(x => x.id === id))
    .filter(Boolean);

  const relatedDecals = DECAL_ITEMS.filter(d => d.chId === c.id);

  if (relatedChapters.length === 0 && relatedDecals.length === 0) {
    wrap.innerHTML = '';
    return;
  }

  let html = '<div class="related-section">';

  if (relatedDecals.length > 0) {
    html += `
      <div class="related-block">
        <div class="related-title">Insignes de cette branche</div>
        <p class="related-hint">Touchez une décalcomanie pour l'inspecter en plein écran.</p>
        <div class="related-decal-strip">
          ${relatedDecals.map(d => `
            <button class="related-decal-thumb" onclick="openLightbox('${escapeHtml(d.name)}','${d.chId}','${d.branch}')">
              <img src="${d.img}" alt="${escapeHtml(d.name)}">
              <span>${escapeHtml(d.name)}</span>
            </button>
          `).join('')}
        </div>
      </div>`;
  }

  if (relatedChapters.length > 0) {
    html += `
      <div class="related-block">
        <div class="related-title">Pour poursuivre la lecture</div>
        <div class="related-grid">
          ${relatedChapters.map(rc => `
            <button class="related-card" onclick="openChapterById('${rc.id}')">
              <span class="related-card-num">${shortNum(rc.number)}</span>
              <b>${escapeHtml(rc.title)}</b>
            </button>
          `).join('')}
        </div>
      </div>`;
  }

  html += '</div>';
  wrap.innerHTML = html;
}

function navChapter(dir) {
  if (!currentChapter) return;
  const idx = chapters.findIndex(x => x.id === currentChapter.id);
  const next = chapters[idx + dir];
  if (next) openChapterById(next.id);
}

function toggleCurrentFav() {
  if (!currentChapter) return;
  const i = favIds.indexOf(currentChapter.id);
  if (i >= 0) {
    favIds.splice(i, 1);
    toast('Retiré des favoris');
  } else {
    favIds.push(currentChapter.id);
    toast('Ajouté aux favoris');
  }
  localStorage.setItem('hl_favs_v2', JSON.stringify(favIds));
  document.getElementById('favBtn').classList.toggle('active', favIds.includes(currentChapter.id));
  renderCategoryChips();
  renderCatalog();
}

function renderTable(t) {
  return `<div class="table-wrap"><table class="data-table"><thead><tr>${(t.headers || []).map(x => `<th>${escapeHtml(x)}</th>`).join('')}</tr></thead><tbody>${(t.rows || []).map(r => `<tr>${r.map(x => `<td>${escapeHtml(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function renderDetail() {
  if (!currentChapter) return;
  const c = currentChapter;
  let html = '';
  if (activeTab === 'synthesis') {
    html = `<div class="detail-card"><h3>Points clés</h3><ul>${(c.tldr || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>`;
    if (c.callout) {
      const isWarn = c.callout.type === 'warning';
      html += `<div class="callout ${isWarn ? 'warning' : ''}"><div class="callout-ico"><svg width="20" height="20"><use href="#${isWarn ? 'i-alert' : 'i-spark'}"/></svg></div><div><h4>${escapeHtml(c.callout.title)}</h4><p>${escapeHtml(c.callout.text)}</p></div></div>`;
    }
  } else if (activeTab === 'sections') {
    html = (c.sections || []).map(s =>
      `<div class="detail-card"><h3>${escapeHtml(s.heading)}</h3>${s.points ? `<ul>${s.points.map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ul>` : ''}${s.table ? renderTable(s.table) : ''}</div>`
    ).join('') || '<div class="empty-state">Aucune section détaillée disponible.</div>';
  } else if (activeTab === 'tables') {
    const tables = (c.sections || []).filter(s => s.table);
    html = tables.map(s => `<div class="detail-card"><h3>${escapeHtml(s.heading)}</h3>${renderTable(s.table)}</div>`).join('');
  }
  document.getElementById('detailContent').innerHTML = html;
}

document.querySelectorAll('.tab-btn').forEach(b => b.addEventListener('click', () => {
  activeTab = b.dataset.tab;
  document.querySelectorAll('.tab-btn').forEach(x => x.classList.toggle('active', x === b));
  renderDetail();
}));

// Tools: Identification Atelier (Live Decision Tree)
const idState = { rim: 'rolled', vent: 'separate', focus: 'shell' };

function pickId(btn) {
  const group = btn.parentElement.dataset.idGroup;
  btn.parentElement.querySelectorAll('.v-card').forEach(c => c.classList.remove('selected'));
  btn.classList.add('selected');
  idState[group] = btn.dataset.val;
  updateDiagnosis();
}

function resetIdentify() {
  idState.rim = 'rolled';
  idState.vent = 'separate';
  idState.focus = 'shell';
  document.querySelectorAll('[data-id-group]').forEach(g => {
    const grp = g.dataset.idGroup;
    g.querySelectorAll('.v-card').forEach(c => c.classList.toggle('selected', c.dataset.val === idState[grp]));
  });
  updateDiagnosis();
}

function updateDiagnosis() {
  const { rim, vent, focus } = idState;
  const box = document.getElementById('diagBox');
  box.classList.remove('alert');

  let title = '';
  let desc = '';
  let chIds = [];

  if (rim === 'rolled' && vent === 'separate') {
    title = 'Orientation : Modèle M35';
    desc = 'La combinaison bordure roulée + évent rapporté (en deux pièces) correspond aux spécifications du modèle M35 (1935–1940).';
    chIds = ['ch1', 'ch2bis', 'ch2'];
  } else if (rim === 'rolled' && vent === 'stamped') {
    title = 'Orientation : Modèle M40';
    desc = 'Une bordure roulée associée à un évent embouti directement dans la tôle caractérise le modèle M40 (à partir de mars 1940).';
    chIds = ['ch2bis', 'ch2', 'ch1'];
  } else if (rim === 'raw' && vent === 'stamped') {
    title = 'Orientation : Modèle M42';
    desc = 'La bordure brute évasée combinée à un évent embouti identifie le modèle M42 (simplification industrielle d’août 1942).';
    chIds = ['ch2bis', 'ch2', 'ch13'];
  } else if (rim === 'raw' && vent === 'separate') {
    box.classList.add('alert');
    title = 'Alerte incohérence : Bord brut + Évent rapporté';
    desc = 'Cette combinaison n’existe pas sur une production standard M35/M40/M42. Vérifiez un éventuel meulage, une copie ou un reconditionnement.';
    chIds = ['ch2bis', 'ch11', 'ch13'];
  } else {
    title = 'Orientation par domaine d’observation';
    desc = 'Les critères de coque ne sont pas tous renseignés. Consultez les chapitres ciblés selon votre zone d’analyse.';
    chIds = ['ch2bis', 'ch2'];
  }

  if (focus === 'decal') chIds.push('ch4', 'ch5', 'ch6', 'ch7', 'ch8');
  if (focus === 'liner') chIds.push('ch3', 'ch9');
  if (focus === 'camo') chIds.push('ch10', 'ch12', 'ch13', 'ch14');
  if (focus === 'shell') chIds.push('ch11');

  const uniqueCh = [...new Set(chIds)].map(id => chapters.find(c => c.id === id)).filter(Boolean).slice(0, 5);
  const progress = (rim !== 'unknown' ? 34 : 15) + (vent !== 'unknown' ? 33 : 15) + 33;
  document.getElementById('idProgress').style.width = Math.min(100, progress) + '%';

  document.getElementById('diagEyebrow').textContent = box.classList.contains('alert') ? 'Vigilance forensique' : 'Diagnostic en direct';
  document.getElementById('diagTitle').textContent = title;
  document.getElementById('diagDesc').textContent = desc;
  document.getElementById('diagLinks').innerHTML = uniqueCh.map(c =>
    `<button class="btn ${c === uniqueCh[0] ? 'small' : 'ghost small'}" onclick="openChapterById('${c.id}')">${escapeHtml(shortNum(c.number))} · ${escapeHtml(c.title.split(':')[0].trim())}</button>`
  ).join('');
}

// Tools: Compare
function renderCompare() {
  const c = chapters.find(x => x.id === 'ch2bis');
  const s = c && (c.sections || []).find(x => x.table);
  document.getElementById('compareResult').innerHTML = s
    ? renderTable(s.table)
    : '<div class="empty-state">Tableau comparatif indisponible.</div>';
}

// Decals Gallery + Lightbox
const DECAL_ITEMS = [
  { name: 'Heer · ET', branch: 'Heer', chId: 'ch4', img: ASSETS.decal_heer_et, note: 'Aigle de l’armée de terre, variante type Eisenhüttenwerke Thale.' },
  { name: 'Heer · Quist', branch: 'Heer', chId: 'ch4', img: ASSETS.decal_heer_q, note: 'Aigle Heer spécifique au fabricant F.W. Quist (Esslingen).' },
  { name: 'Luftwaffe', branch: 'Luftwaffe', chId: 'ch5', img: ASSETS.decal_lw, note: 'Aigle en vol de la Luftwaffe — vérifiez le plumage et les serres.' },
  { name: 'Kriegsmarine · ET', branch: 'Kriegsmarine', chId: 'ch6', img: ASSETS.decal_km_et, note: 'Décal doré multicouche (effet « step »), distinct d’un Heer jauni.' },
  { name: 'Kriegsmarine', branch: 'Kriegsmarine', chId: 'ch6', img: ASSETS.decal_km, note: 'Insigne naval doré — contrôle indispensable du vernis Zaponlack.' },
  { name: 'Insigne SS', branch: 'SS', chId: 'ch7', img: ASSETS.decal_ss, note: 'Runes sur écu — géométrie des pointes et proportion des bords.' },
  { name: 'Police · Quist', branch: 'Police', chId: 'ch8', img: ASSETS.decal_police_q, note: 'Aigle de la Polizei entouré de feuilles de chêne (M34 / combat).' }
];

function renderDecalChips() {
  const branches = ['all', 'Heer', 'Luftwaffe', 'Kriegsmarine', 'SS', 'Police'];
  document.getElementById('decalChips').innerHTML = branches.map(b =>
    `<button class="chip ${activeDecalFilter === b ? 'active' : ''}" onclick="filterDecals('${b}')">${b === 'all' ? 'Toutes les branches' : b}</button>`
  ).join('');
}

function filterDecals(b) {
  activeDecalFilter = b;
  renderDecalChips();
  renderDecals();
}

function renderDecals() {
  const list = DECAL_ITEMS.filter(d => activeDecalFilter === 'all' || d.branch === activeDecalFilter);
  document.getElementById('decalGrid').innerHTML = list.map((d, i) => `
    <article class="decal-card">
      <div class="decal-img-wrap" onclick="openLightbox('${escapeHtml(d.name)}','${d.chId}', '${d.branch}')">
        <img src="${d.img}" alt="${escapeHtml(d.name)}" loading="lazy">
        <div class="zoom-badge"><svg width="15" height="15"><use href="#i-zoom"/></svg></div>
      </div>
      <div class="decal-body">
        <span class="pill" style="align-self:flex-start">${escapeHtml(d.branch)}</span>
        <h4>${escapeHtml(d.name)}</h4>
        <p>${escapeHtml(d.note)}</p>
        <button class="btn ghost small" onclick="openChapterById('${d.chId}')">Lire l’analyse →</button>
      </div>
    </article>
  `).join('');
}

function openLightbox(name, chId, branch) {
  const item = DECAL_ITEMS.find(x => x.name === name);
  if (!item) return;
  const img = document.getElementById('lightboxImg');
  img.src = item.img;
  img.classList.remove('zoomed');
  document.getElementById('lightboxTitle').textContent = item.name;
  document.getElementById('lightboxChBtn').onclick = () => { closeLightbox(); openChapterById(chId); };
  document.getElementById('lightboxModal').classList.add('open');
}

function closeLightbox() {
  document.getElementById('lightboxModal').classList.remove('open');
}

// Registry CRUD + Photo Compression + JSON Export/Import
function openRegModal(index = -1, prefill = null) {
  document.getElementById('editIndex').value = index;
  pickedPhotoData = '';
  if (index >= 0 && registry[index]) {
    const it = registry[index];
    document.getElementById('regModalTitle').textContent = 'Modifier la pièce';
    document.getElementById('itemName').value = it.name || '';
    document.getElementById('itemModel').value = it.model || '';
    document.getElementById('itemCode').value = it.code || '';
    document.getElementById('itemNotes').value = it.notes || '';
    pickedPhotoData = it.photo || '';
  } else {
    document.getElementById('regModalTitle').textContent = 'Nouvelle pièce';
    document.getElementById('itemName').value = prefill?.name || '';
    document.getElementById('itemModel').value = prefill?.model || '';
    document.getElementById('itemCode').value = prefill?.code || '';
    document.getElementById('itemNotes').value = prefill?.notes || '';
  }
  syncPhotoPreview();
  document.getElementById('regModal').classList.add('open');
}

function closeRegModal() {
  document.getElementById('regModal').classList.remove('open');
}

function syncPhotoPreview() {
  const prev = document.getElementById('itemPhotoPreview');
  const clr = document.getElementById('clearPhotoBtn');
  if (pickedPhotoData) {
    prev.src = pickedPhotoData;
    prev.classList.add('show');
    clr.style.display = '';
  } else {
    prev.src = '';
    prev.classList.remove('show');
    clr.style.display = 'none';
  }
}

function clearPickedPhoto() {
  pickedPhotoData = '';
  document.getElementById('itemPhotoInput').value = '';
  syncPhotoPreview();
}

function handlePhotoPick(ev) {
  const file = ev.target.files && ev.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 480;
      let w = img.width, h = img.height;
      if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
      else if (h >= w && h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      cv.getContext('2d').drawImage(img, 0, 0, w, h);
      pickedPhotoData = cv.toDataURL('image/jpeg', 0.72);
      syncPhotoPreview();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function saveRegistryItem() {
  const name = document.getElementById('itemName').value.trim();
  if (!name) { toast('Indiquez une désignation pour la pièce.'); return; }
  const idx = parseInt(document.getElementById('editIndex').value, 10);
  const entry = {
    name,
    model: document.getElementById('itemModel').value,
    code: document.getElementById('itemCode').value.trim(),
    notes: document.getElementById('itemNotes').value.trim(),
    photo: pickedPhotoData,
    date: idx >= 0 && registry[idx]?.date ? registry[idx].date : new Date().toLocaleDateString('fr-FR')
  };
  if (idx >= 0) {
    registry[idx] = entry;
    toast('Fiche mise à jour');
  } else {
    registry.unshift(entry);
    toast('Pièce ajoutée au registre');
  }
  persistRegistry();
  closeRegModal();
}

function addCurrentChapterToRegistry() {
  if (!currentChapter) return;
  go('registry');
  openRegModal(-1, {
    name: `Pièce à documenter — ${currentChapter.title.split(':')[0].trim()}`,
    notes: `Référence : ${currentChapter.number} (${currentChapter.title})\nPoints à vérifier : `
  });
}

function deleteRegistryItem(i) {
  if (!confirm(`Supprimer « ${registry[i]?.name || 'cette pièce'} » du registre ?`)) return;
  registry.splice(i, 1);
  persistRegistry();
  toast('Pièce retirée du registre');
}

function persistRegistry() {
  try {
    localStorage.setItem('hl_registry_v2', JSON.stringify(registry));
  } catch (e) {
    toast('Espace local saturé : pensez à exporter en JSON ou alléger les photos.');
  }
  renderRegistry();
  updateHomeStats();
}

function renderRegistry() {
  document.getElementById('regCount').textContent = registry.length;
  const el = document.getElementById('collectionList');
  if (!registry.length) {
    el.innerHTML = `<div class="empty-state"><b>Votre registre est vide</b>Ajoutez votre première pièce avec ses marquages, notes d’observation et photo locale.</div>`;
    return;
  }
  el.innerHTML = registry.map((x, i) => `
    <article class="reg-card">
      <div class="reg-thumb">${x.photo ? `<img src="${x.photo}" alt="${escapeHtml(x.name)}">` : 'H'}</div>
      <div class="reg-info">
        <h4>${escapeHtml(x.name)}</h4>
        <div class="reg-pills">
          ${x.model ? `<span class="pill">${escapeHtml(x.model)}</span>` : ''}
          ${x.code ? `<span class="pill muted">${escapeHtml(x.code)}</span>` : ''}
          ${x.date ? `<span class="pill muted">${escapeHtml(x.date)}</span>` : ''}
        </div>
        <p class="reg-notes">${escapeHtml(x.notes || 'Aucune note d’observation.')}</p>
      </div>
      <div class="reg-btns">
        <button class="icon-btn" onclick="openRegModal(${i})" aria-label="Modifier"><svg><use href="#i-edit"/></svg></button>
        <button class="icon-btn" onclick="deleteRegistryItem(${i})" aria-label="Supprimer" style="color:#E89589"><svg><use href="#i-trash"/></svg></button>
      </div>
    </article>
  `).join('');
}

function exportRegistry() {
  const payload = {
    app: 'Helmet Legends Heritage 2.0',
    exportedAt: new Date().toISOString(),
    items: registry
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `helmet-legends-registre-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Sauvegarde JSON téléchargée');
}

function importRegistry(ev) {
  const file = ev.target.files && ev.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const parsed = JSON.parse(e.target.result);
      const items = Array.isArray(parsed) ? parsed : parsed.items;
      if (!Array.isArray(items)) throw new Error('Format invalide');
      registry = items;
      persistRegistry();
      toast(`${items.length} pièce(s) importée(s)`);
    } catch (err) {
      toast('Fichier JSON invalide');
    }
    ev.target.value = '';
  };
  reader.readAsText(file);
}

// About Modal
function openAbout() { document.getElementById('aboutModal').classList.add('open'); }
function closeAbout() { document.getElementById('aboutModal').classList.remove('open'); }

// Init
initHomeVisuals();
renderCategoryChips();
renderCatalog();
renderDecalChips();
renderDecals();
updateDiagnosis();
renderCompare();
renderRegistry();