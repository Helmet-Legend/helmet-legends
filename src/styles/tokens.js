// --- SYSTÈME DE DESIGN HELMET LEGENDS (Phase 8.1 / 8.2) ---
// Valeurs identiques à celles de src/styles.css (variables CSS
// --hl-*), exposées ici en JS pour les écrans qui utilisent des objets
// `style={{...}}` bruts plutôt que des classes Tailwind (ex.
// LotSearch.jsx). Toute nouvelle couleur/espacement doit venir d'ici,
// pas être redéfini localement dans un écran.
export const colors = {
  charcoal: "#1a1812",
  graphite: "#2a2822",
  graphiteLight: "#3a3832",
  bronze: "#8a7f5d",
  copper: "#d97706",
  copperLight: "#f59e0b",
  ivory: "#f0ede0",
  warmGray: "#d0c7a8",
  success: "#22c55e",
  error: "#f87171",
};

export const spacing = {
  1: "4px",
  2: "8px",
  3: "12px",
  4: "16px",
  6: "24px",
  8: "32px",
};

export const radii = {
  sm: "4px",
  md: "8px",
  lg: "12px",
  xl: "16px",
};

export const shadows = {
  sm: "0 4px 10px rgba(0, 0, 0, 0.3)",
  lg: "0 20px 40px rgba(0, 0, 0, 0.5)",
};

export const breakpoints = {
  sm: 390,
  md: 768,
  lg: 1366,
};
