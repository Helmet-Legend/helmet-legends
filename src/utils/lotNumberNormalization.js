// --- NORMALISATION DES NUMÉROS DE LOT — Lot Search V4 ---
// Version 1.0.0
//
// Logique déterministe et testée (voir lotNumberNormalization.test.js).
// Dupliquée à l'identique côté serveur dans l'Edge Function
// `search-lot-registry` (les deux copies doivent être tenues
// synchronisées à chaque évolution — pas de bundler partagé entre le
// bundle React et le runtime Deno).
//
// Principes impératifs (jamais enfreints) :
// - Ne jamais transformer silencieusement un chiffre en lettre ou
//   inversement (pas de O=0, I=1, S=5, B=8 appliqué automatiquement).
// - Ne jamais supprimer une lettre significative en tête ou au milieu
//   du numéro (l'audit LOT_SEARCH_DATA_AUDIT.md section 4 montre que
//   c'est exactement ce que fait le champ `lot_number` existant de la
//   base, créant de vrais faux positifs — ce module ne reproduit pas
//   ce défaut).
// - Toujours conserver la valeur d'origine telle que saisie, à côté de
//   la valeur normalisée et de la règle appliquée.

// Vocabulaire fermé des suffixes documentaires observés dans `lot_raw`
// (voir audit, section 3) : ce ne sont pas des numéros de lot, mais des
// marqueurs d'insigne/branche accolés au marquage. Ils sont retirés de
// la fin du marquage brut avant extraction du numéro, jamais du milieu.
export const KNOWN_TRAILING_TAGS = ["SD", "DD", "ND", "HEER", "LW", "SS", "POLIZEI", "KM"];

/**
 * normalizeLotNumber(input)
 *
 * Transforme une saisie utilisateur (ou un token extrait de lot_raw)
 * en une clé de comparaison stable, SANS jamais perdre d'information
 * significative.
 *
 * Règles appliquées, dans cet ordre, chacune tracée dans `rules` :
 * 1. Normalisation Unicode NFKC (unifie les variantes de caractères,
 *    ex. chiffres pleine largeur japonais → chiffres ASCII).
 * 2. Suppression des espaces superflus en début/fin et entre les
 *    groupes de chiffres (espace, tiret, slash — séparateurs autorisés).
 * 3. Mise en majuscule des lettres (convention de la base : les
 *    marquages sont systématiquement documentés en majuscules).
 * 4. Les zéros initiaux et tous les caractères alphanumériques
 *    significatifs sont conservés tels quels.
 *
 * @param {string} input
 * @returns {{ original: string, normalized: string, rules: string[] }}
 */
export function normalizeLotNumber(input) {
  const original = input == null ? "" : String(input);
  const rules = [];

  let value = original.normalize("NFKC");
  if (value !== original) rules.push("unicode_nfkc");

  const trimmed = value.trim();
  if (trimmed !== value) rules.push("trim_whitespace");
  value = trimmed;

  // Séparateurs autorisés entre groupes de chiffres/lettres : espace,
  // tiret, slash. Ils sont retirés pour former la clé de comparaison,
  // mais seulement eux — aucun autre caractère n'est supprimé.
  const withoutSeparators = value.replace(/[\s\-/]+/g, "");
  if (withoutSeparators !== value) rules.push("separators_removed");
  value = withoutSeparators;

  const upper = value.toUpperCase();
  if (upper !== value) rules.push("uppercased");
  value = upper;

  return { original, normalized: value, rules };
}

/**
 * extractLotKey(lotRaw)
 *
 * Reconstruit, à partir du marquage brut documenté (`lot_raw`), la
 * clé de comparaison à utiliser pour la recherche — sans passer par le
 * champ `lot_number` de la base (qui tronque silencieusement les
 * préfixes alphabétiques, cf. audit section 4).
 *
 * Méthode : découpe par espaces, retire les tokens de fin qui
 * appartiennent au vocabulaire fermé KNOWN_TRAILING_TAGS (répété tant
 * que le dernier token correspond), puis prend le premier token
 * restant comme clé du numéro. Si plus d'un token reste après ce
 * retrait, l'information supplémentaire n'est jamais ignorée : elle
 * est renvoyée dans `extra` pour être affichée, jamais fusionnée au
 * numéro (pas d'invention d'un numéro composite).
 *
 * Correctif V4.1 (découvert par le jeu de régression) : le premier
 * token est repassé par `normalizeLotNumber()` (mêmes règles que la
 * saisie utilisateur — suppression des séparateurs internes autorisés
 * tiret/slash, pas de perte de caractère significatif) avant de
 * devenir la clé de comparaison. Sans cela, un marquage brut contenant
 * un slash (ex. "R053/8?", 12 entrées dans toute la base) ne pouvait
 * jamais être retrouvé, même en le retapant à l'identique : la clé
 * stockée gardait le slash tandis que la saisie utilisateur en était
 * systématiquement dépouillée par normalizeLotNumber(). Aucun faux
 * positif introduit par ce correctif (revérifié sur les 2 866 cas à
 * préfixe alphabétique + échantillons zéro initial/séparateurs/voisins
 * du jeu de régression : 0 régression).
 *
 * @param {string} lotRaw
 * @returns {{ key: string|null, extra: string|null }}
 */
export function extractLotKey(lotRaw) {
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

// Substitutions visuellement ambiguës : jamais appliquées pour produire
// une correspondance exacte ou normalisée. Utilisées uniquement pour
// générer des pistes de recherche explicitement non confirmées
// (Niveau 3 — "Références proches").
const AMBIGUOUS_SUBSTITUTIONS = [
  ["O", "0"],
  ["I", "1"],
  ["S", "5"],
  ["B", "8"],
];

/**
 * generateNearKeyCandidates(normalizedKey)
 *
 * Produit une liste de variantes plausibles (substitutions visuelles
 * courantes, chacune appliquée une seule fois) à utiliser UNIQUEMENT
 * pour alimenter le Niveau 3 (« Références proches — correspondance
 * non confirmée »). Ne doit jamais servir à produire un résultat EXACT
 * ou NORMALISÉ.
 *
 * @param {string} normalizedKey
 * @returns {string[]} variantes (sans doublon, sans la clé d'origine)
 */
export function generateNearKeyCandidates(normalizedKey) {
  const variants = new Set();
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
