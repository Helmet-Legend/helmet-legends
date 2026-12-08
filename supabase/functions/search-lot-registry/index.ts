import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// --- RECHERCHE DE LOT V4 — MOTEUR MULTI-NIVEAU ---
// Voir LOT_SEARCH_V4_SPEC.md et LOT_SEARCH_DATA_AUDIT.md dans le dépôt.
//
// IMPORTANT : la logique de normalisation/extraction ci-dessous est
// une copie synchronisée de src/utils/lotNumberNormalization.js (pas
// de bundler partagé entre le bundle React et ce runtime Deno). Toute
// évolution doit être répercutée des DEUX côtés et re-testée.

const DATABASE_URL = "https://app.helmetlegends.com/DATABASE_ULTIME_NORMALISEE.json";
const CACHE_TTL_MS = 10 * 60 * 1000;

type LotEntry = {
  lot_raw?: string;
  lot_number?: string | null;
  lot_tags?: string[];
  manufacturer?: string;
  model?: string;
  branch?: string | null;
  size?: string | null;
  insignia_type?: string | null;
  liner?: { material?: string | null; year?: string | null };
  decals?: { description_brute?: string | null; notes?: string | null };
  documented?: boolean;
  sources?: string[];
  [key: string]: unknown;
};

// --- Normalisation (copie synchronisée de lotNumberNormalization.js) ---

const KNOWN_TRAILING_TAGS = ["SD", "DD", "ND", "HEER", "LW", "SS", "POLIZEI", "KM"];

function normalizeLotNumber(input: string | undefined | null) {
  const original = input == null ? "" : String(input);
  const rules: string[] = [];
  let value = original.normalize("NFKC");
  if (value !== original) rules.push("unicode_nfkc");
  const trimmed = value.trim();
  if (trimmed !== value) rules.push("trim_whitespace");
  value = trimmed;
  const withoutSeparators = value.replace(/[\s\-/]+/g, "");
  if (withoutSeparators !== value) rules.push("separators_removed");
  value = withoutSeparators;
  const upper = value.toUpperCase();
  if (upper !== value) rules.push("uppercased");
  value = upper;
  return { original, normalized: value, rules };
}

// Correctif V4.1 (synchronisé avec src/utils/lotNumberNormalization.js) :
// le premier token est repassé par normalizeLotNumber() avant de
// devenir la clé, pour rester symétrique avec la saisie utilisateur
// (voir LOT_SEARCH_V41_REGRESSION.md — bug découvert sur les marquages
// contenant un slash, ex. "R053/8?").
function extractLotKey(lotRaw: string | undefined | null): { key: string | null; extra: string | null } {
  if (!lotRaw) return { key: null, extra: null };
  const tokens = lotRaw.normalize("NFKC").trim().toUpperCase().split(/\s+/).filter(Boolean);
  while (tokens.length > 0 && KNOWN_TRAILING_TAGS.includes(tokens[tokens.length - 1])) {
    tokens.pop();
  }
  if (tokens.length === 0) return { key: null, extra: null };
  const [rawKey, ...rest] = tokens;
  const key = normalizeLotNumber(rawKey).normalized;
  return { key, extra: rest.length > 0 ? rest.join(" ") : null };
}

const AMBIGUOUS_SUBSTITUTIONS: Array<[string, string]> = [
  ["O", "0"],
  ["I", "1"],
  ["S", "5"],
  ["B", "8"],
];

function generateNearKeyCandidates(normalizedKey: string): string[] {
  const variants = new Set<string>();
  for (let i = 0; i < normalizedKey.length; i++) {
    const ch = normalizedKey[i];
    for (const [a, b] of AMBIGUOUS_SUBSTITUTIONS) {
      if (ch === a) variants.add(normalizedKey.slice(0, i) + b + normalizedKey.slice(i + 1));
      if (ch === b) variants.add(normalizedKey.slice(0, i) + a + normalizedKey.slice(i + 1));
    }
  }
  variants.delete(normalizedKey);
  return Array.from(variants);
}

function editDistance1(a: string, b: string): boolean {
  if (a === b) return false;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  if (la === lb) {
    let diffs = 0;
    for (let i = 0; i < la; i++) if (a[i] !== b[i]) diffs++;
    return diffs === 1;
  }
  const [shorter, longer] = la < lb ? [a, b] : [b, a];
  let i = 0, j = 0, diffFound = false;
  while (i < shorter.length && j < longer.length) {
    if (shorter[i] === longer[j]) { i++; j++; continue; }
    if (diffFound) return false;
    diffFound = true;
    j++;
  }
  return true;
}

// --- Compatibilité fabricant/branche (copie synchronisée de src/data/branchCompatibility.js) ---

const BRANCH_COMPATIBILITY: Record<string, Record<string, "ok" | "rare" | "never">> = {
  ET: { Heer: "ok", Luftwaffe: "ok", Kriegsmarine: "ok", "Waffen-SS": "ok", Polizei: "ok" },
  Q: { Heer: "ok", Luftwaffe: "ok", Kriegsmarine: "rare", "Waffen-SS": "ok", Polizei: "ok" },
  SE: { Heer: "ok", Luftwaffe: "ok", Kriegsmarine: "rare", "Waffen-SS": "never", Polizei: "ok" },
  HKP: { Heer: "ok", Luftwaffe: "ok", Kriegsmarine: "rare", "Waffen-SS": "never", Polizei: "ok" },
  NS: { Heer: "ok", Luftwaffe: "ok", Kriegsmarine: "never", "Waffen-SS": "never", Polizei: "ok" },
  EF: { Heer: "ok", Luftwaffe: "ok", Kriegsmarine: "ok", "Waffen-SS": "ok", Polizei: "ok" },
};

function checkBranchCompatibility(manufacturer: string | undefined, branch: string | undefined) {
  if (!manufacturer || !branch) return "undocumented";
  const row = BRANCH_COMPATIBILITY[manufacturer];
  if (!row) return "undocumented";
  return row[branch] || "undocumented";
}

// --- Cache en mémoire (données brutes + clés précalculées) ---

type IndexedEntry = { entry: LotEntry; index: number; key: string | null; extra: string | null };

let cachedData: LotEntry[] | null = null;
let cachedIndex: IndexedEntry[] | null = null;
let cachedAt = 0;

async function loadDatabase(): Promise<{ data: LotEntry[]; index: IndexedEntry[] }> {
  const now = Date.now();
  if (cachedData && cachedIndex && now - cachedAt < CACHE_TTL_MS) {
    return { data: cachedData, index: cachedIndex };
  }
  const res = await fetch(DATABASE_URL);
  if (!res.ok) {
    throw new Error(`Impossible de charger la base de reference (HTTP ${res.status})`);
  }
  const data = (await res.json()) as LotEntry[];
  const index: IndexedEntry[] = data.map((entry, i) => {
    const { key, extra } = extractLotKey(entry.lot_raw);
    return { entry, index: i, key, extra };
  });
  cachedData = data;
  cachedIndex = index;
  cachedAt = now;
  return { data, index };
}

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Content-Type": "application/json",
  };
}

function computeStats(data: LotEntry[]) {
  const branchCounts: Record<string, number> = {};
  const manufacturerCounts: Record<string, number> = {};
  const modelCounts: Record<string, number> = {};
  for (const item of data) {
    const branch = item.branch || "default";
    branchCounts[branch] = (branchCounts[branch] || 0) + 1;
    if (item.manufacturer) manufacturerCounts[item.manufacturer] = (manufacturerCounts[item.manufacturer] || 0) + 1;
    if (item.model) modelCounts[item.model] = (modelCounts[item.model] || 0) + 1;
  }
  return { total: data.length, branchCounts, manufacturerCounts, modelCounts };
}

function toResultItem(ie: IndexedEntry, matchType: "exact" | "normalized" | "near", extraInfo: Record<string, unknown> = {}) {
  const { entry, index, key, extra } = ie;
  return {
    index,
    manufacturer: entry.manufacturer,
    model: entry.model,
    branch: entry.branch || null,
    size: entry.size || null,
    insignia_type: entry.insignia_type || null,
    decals: entry.decals || null,
    liner: entry.liner || null,
    lot_raw: entry.lot_raw,
    lot_key: key,
    extra: extra || null,
    sources: entry.sources || [],
    match_type: matchType,
    data_status: extra ? "donnees_insuffisantes" : "ok",
    ...extraInfo,
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders() });
  }

  const queriedAt = new Date().toISOString();

  try {
    const body = await req.json().catch(() => ({}));
    const { action, manufacturer, lotNumber, branch } = body ?? {};

    const { data, index } = await loadDatabase();

    if (action === "stats") {
      return new Response(JSON.stringify({ stats: computeStats(data) }), { headers: corsHeaders() });
    }

    if (action !== "search") {
      return new Response(JSON.stringify({ error: "Action inconnue. Utilisez 'stats' ou 'search'." }), {
        status: 400,
        headers: corsHeaders(),
      });
    }

    const mfrUpper = (manufacturer || "").toUpperCase();
    const normalizedInput = normalizeLotNumber(lotNumber);

    if (!manufacturer || !lotNumber || !normalizedInput.normalized) {
      return new Response(
        JSON.stringify({
          status: "NON_TROUVE",
          query: { manufacturer: manufacturer || null, lotNumberRaw: lotNumber || null, branch: branch || null },
          normalizedInput,
          exact: [],
          normalized: [],
          near: [],
          compatibility: null,
          databaseVersion: data.length,
          queriedAt,
          message: "Numéro de lot ou fabricant manquant.",
        }),
        { headers: corsHeaders() }
      );
    }

    const candidatesForManufacturer = index.filter((ie) => (ie.entry.manufacturer || "").toUpperCase() === mfrUpper);

    const exact: ReturnType<typeof toResultItem>[] = [];
    const normalizedResults: ReturnType<typeof toResultItem>[] = [];

    // Niveau 1 : la saisie BRUTE (avant toute normalisation) correspond
    // telle quelle (à la casse près) à la clé de l'entrée.
    const rawUpperInput = (lotNumber || "").trim().toUpperCase();

    for (const ie of candidatesForManufacturer) {
      if (!ie.key) continue;
      if (ie.key === rawUpperInput) {
        exact.push(toResultItem(ie, "exact"));
      } else if (ie.key === normalizedInput.normalized) {
        normalizedResults.push(
          toResultItem(ie, "normalized", {
            normalization_rules: normalizedInput.rules,
            input_normalized: normalizedInput.normalized,
          })
        );
      }
    }

    const near: Array<ReturnType<typeof toResultItem> & { near_reason: string }> = [];
    if (exact.length === 0 && normalizedResults.length === 0) {
      const nearKeyVariants = generateNearKeyCandidates(normalizedInput.normalized);
      for (const ie of candidatesForManufacturer) {
        if (!ie.key) continue;
        if (nearKeyVariants.includes(ie.key)) {
          near.push({
            ...toResultItem(ie, "near"),
            near_reason: "Lecture alternative possible (caractère visuellement ambigu : O/0, I/1, S/5 ou B/8).",
          });
          continue;
        }
        if (editDistance1(ie.key, normalizedInput.normalized)) {
          near.push({
            ...toResultItem(ie, "near"),
            near_reason: "Numéro voisin à un caractère près (insertion, suppression ou substitution).",
          });
        }
      }
    }

    let compatibility = null;
    if (branch) {
      const level = checkBranchCompatibility(mfrUpper, branch);
      compatibility = { manufacturer: mfrUpper, branch, level };
    }

    const status = exact.length > 0 ? "EXACT" : normalizedResults.length > 0 ? "NORMALISE" : near.length > 0 ? "PROCHE" : "NON_TROUVE";

    return new Response(
      JSON.stringify({
        status,
        query: { manufacturer: mfrUpper, lotNumberRaw: lotNumber, branch: branch || null },
        normalizedInput,
        exact,
        normalized: normalizedResults,
        near: near.slice(0, 20),
        compatibility,
        databaseVersion: data.length,
        queriedAt,
      }),
      { headers: corsHeaders() }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        status: "ERREUR_TECHNIQUE",
        error: error instanceof Error ? error.message : String(error),
        queriedAt,
      }),
      { status: 500, headers: corsHeaders() }
    );
  }
});
