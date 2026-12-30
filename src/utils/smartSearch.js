// Moteur de recherche intelligent pour Helmet Legends V2
// Tolérant aux accents, aux fautes de frappe simples (distance de Levenshtein <= 1)
// et classement par pertinence.

export function normalizeText(str = "") {
  return String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = new Array(b.length + 1);
  const curr = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

export function tokenMatchesText(token, normalizedText) {
  if (!token) return true;
  if (normalizedText.includes(token)) return true;
  if (token.length < 4) return false;
  // Tolérance proportionnelle à la longueur du mot : un mot long (ex.
  // "thermographie") peut comporter une faute de frappe nécessitant 2
  // modifications (ex. phonétique "f" pour "ph") sans que ce soit pour
  // autant une faute "grave" ; un mot court reste limité à 1 modification.
  const maxDist = token.length >= 8 ? 2 : 1;
  const words = normalizedText.split(/[^a-z0-9]+/);
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (Math.abs(w.length - token.length) > maxDist) continue;
    if (levenshtein(token, w) <= maxDist) return true;
  }
  return false;
}

export function scoreAndFilterChapters(chapters, query, category = "all") {
  const normQuery = normalizeText(query);
  const tokens = normQuery ? normQuery.split(/\s+/).filter(Boolean) : [];

  const scored = [];
  for (const ch of chapters) {
    if (category !== "all" && ch.category !== category) continue;
    if (tokens.length === 0) {
      scored.push({ chapter: ch, score: 1 });
      continue;
    }

    const titleNorm = normalizeText(`${ch.number} ${ch.title} ${ch.titleEn || ""}`);
    const summaryNorm = normalizeText(`${ch.summary} ${(ch.tldr || []).join(" ")}`);
    const bodyNorm = normalizeText(
      [
        ...(ch.sections || []).flatMap((s) => [
          s.heading,
          ...(s.points || []),
          ...(s.table?.rows || []).flat(),
        ]),
        ch.callout?.title || "",
        ch.callout?.text || "",
      ].join(" ")
    );
    const fullNorm = `${titleNorm} ${summaryNorm} ${bodyNorm}`;

    let allMatch = true;
    let score = 0;
    for (const tok of tokens) {
      if (titleNorm.includes(tok)) {
        score += 10;
      } else if (summaryNorm.includes(tok)) {
        score += 5;
      } else if (bodyNorm.includes(tok)) {
        score += 2;
      } else if (tokenMatchesText(tok, fullNorm)) {
        score += 1;
      } else {
        allMatch = false;
        break;
      }
    }

    if (allMatch) {
      scored.push({ chapter: ch, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.chapter);
}

export function loadSearchHistory(key, max = 6) {
  try {
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.slice(0, max) : [];
  } catch {
    return [];
  }
}

export function saveSearchHistory(key, term, max = 6) {
  const cleaned = String(term || "").trim();
  if (!cleaned) return loadSearchHistory(key, max);
  const prev = loadSearchHistory(key, max).filter(
    (item) => normalizeText(item) !== normalizeText(cleaned)
  );
  const next = [cleaned, ...prev].slice(0, max);
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}
