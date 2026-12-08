// --- SYSTÈME DE DESIGN HELMET LEGENDS — "Musée Sombre / Archive Historique de Luxe" ---
// Valeurs identiques à celles de src/styles.css (variables CSS
// --hl-*), exposées ici en JS pour les écrans qui utilisent des objets
// `style={{...}}` bruts plutôt que des classes Tailwind (ex.
// LotSearch.jsx). Toute nouvelle couleur/espacement doit venir d'ici,
// pas être redéfini localement dans un écran.
export const colors = {
  background: "#0e0e0f",
  surface: "#1a1a1c",
  surfaceElevated: "#222225",
  border: "rgba(255, 255, 255, 0.08)",
  accent: "#c69255",
  accentGradientFrom: "#c9975b",
  accentGradientTo: "#9e6e3b",
  textPrimary: "#f4f1ea",
  textSecondary: "#9a9893",
  textTertiary: "#6e6c68",
  success: "#68b970",
  successBg: "rgba(46, 125, 50, 0.18)",
  successBorder: "rgba(104, 185, 112, 0.3)",
  warning: "#e2ae67",
  warningBg: "rgba(198, 146, 85, 0.14)",
  warningBorder: "rgba(226, 174, 103, 0.35)",
  inactive: "#8e8c87",
  // Alias conservés pour compatibilité avec l'ancien système (Phase 8) :
  // des écrans non encore migrés peuvent encore les référencer.
  charcoal: "#0e0e0f",
  graphite: "#1a1a1c",
  graphiteLight: "#222225",
  bronze: "#9a9893",
  copper: "#c69255",
  copperLight: "#c9975b",
  ivory: "#f4f1ea",
  warmGray: "#9a9893",
  error: "#f87171",
  // Alias pratiques pour les écrans qui importent seulement `colors`.
  fontSerif: "'Playfair Display', Georgia, serif",
  fontSans: "'Inter', system-ui, -apple-system, sans-serif",
  radiiPill: "9999px",
};

export const fonts = {
  serif: "'Playfair Display', Georgia, serif",
  sans: "'Inter', system-ui, -apple-system, sans-serif",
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
  sm: "6px",
  md: "12px",
  lg: "16px",
  pill: "9999px",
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
