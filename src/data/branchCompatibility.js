// --- RÈGLES DE COMPATIBILITÉ FABRICANT × BRANCHE (versionnées) ---
// Version 1.0.0 — extraites telles quelles de la logique déjà en
// production dans AddHelmet.jsx (aucune règle inventée ou modifiée ici,
// uniquement centralisée pour être réutilisée par le moteur de
// recherche par lot — Passe "Lot Search V4").
//
// Source documentaire : Encyclopédie et Synthèse d'Expertise des
// Casques Allemands (1934-1945), chapitres 2, 4-8 et annexes A-D.
// "ok"    = contrat d'usine documenté pour cette branche.
// "rare"  = production limitée/tardive, documentée de façon partielle.
// "never" = aucun contrat d'usine documenté (faux quasi certain).
//
// IMPORTANT : seuls les 6 fabricants ci-dessous ont une règle
// documentée. Tout fabricant absent de cette table (y compris CKL,
// présent dans le sélecteur de recherche par lot mais sans règle
// connue) doit être traité comme "non documenté" — jamais comme "ok"
// ni comme "never" par défaut. Ne jamais inventer une règle manquante.

export const BRANCH_COMPATIBILITY_VERSION = "1.0.0";

export const BRANCH_COMPATIBILITY = {
  ET: { Heer: "ok", Luftwaffe: "ok", Kriegsmarine: "ok", "Waffen-SS": "ok", Polizei: "ok" },
  Q: { Heer: "ok", Luftwaffe: "ok", Kriegsmarine: "rare", "Waffen-SS": "ok", Polizei: "ok" },
  SE: { Heer: "ok", Luftwaffe: "ok", Kriegsmarine: "rare", "Waffen-SS": "never", Polizei: "ok" },
  HKP: { Heer: "ok", Luftwaffe: "ok", Kriegsmarine: "rare", "Waffen-SS": "never", Polizei: "ok" },
  NS: { Heer: "ok", Luftwaffe: "ok", Kriegsmarine: "never", "Waffen-SS": "never", Polizei: "ok" },
  EF: { Heer: "ok", Luftwaffe: "ok", Kriegsmarine: "ok", "Waffen-SS": "ok", Polizei: "ok" },
};

export const BRANCH_MESSAGES = {
  never: {
    fr: (mkr, br) =>
      `INCOHÉRENCE MAJEURE — la combinaison fabricant/branche ne correspond pas aux règles de compatibilité documentées dans notre base (${mkr} n'a jamais reçu de contrat d'usine pour la branche ${br}).`,
    en: (mkr, br) =>
      `MAJOR INCONSISTENCY — this manufacturer/branch combination does not match the compatibility rules documented in our database (${mkr} never held a factory contract for ${br}).`,
  },
  rare: {
    fr: (mkr, br) =>
      `VIGILANCE — la production ${mkr} pour la branche ${br} est rare/tardive et documentée de façon limitée. Vérifiez la cohérence d'ensemble (style d'insigne, modèle de coque, lot).`,
    en: (mkr, br) =>
      `CAUTION — ${mkr} production for ${br} is rare/late and only loosely documented. Check overall consistency (decal style, shell model, lot).`,
  },
};

// Retourne "ok" | "rare" | "never" | "undocumented" (jamais une règle
// inventée pour un fabricant absent de BRANCH_COMPATIBILITY).
export function checkBranchCompatibility(manufacturer, branch) {
  if (!manufacturer || !branch) return "undocumented";
  const row = BRANCH_COMPATIBILITY[manufacturer];
  if (!row) return "undocumented";
  return row[branch] || "undocumented";
}
