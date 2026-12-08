// --- SYSTÈME DE DESIGN HELMET LEGENDS — "Musée Sombre / Archive Historique de Luxe" ---
// Valeurs identiques à celles de src/styles.css (variables CSS
// --hl-*), exposées ici en JS pour les écrans qui utilisent des objets
// `style={{...}}` bruts plutôt que des classes Tailwind (ex.
// LotSearch.jsx). Toute nouvelle couleur/espacement doit venir d'ici,
// pas être redéfini localement dans un écran.
export const colors = {
  background: "#171714",
  backgroundSecondary: "#201f1b",
  surface: "#292824",
  surfaceSecondary: "#23221f",
  surfaceElevated: "#34312c",
  border: "#44413a",
  accent: "#b98a50",
  accentLight: "#d2a66b",
  accentGradientFrom: "#d2a66b",
  accentGradientTo: "#b98a50",
  textPrimary: "#f2eee5",
  textSecondary: "#a6a198",
  textTertiary: "#6e6c68",
  success: "#65a77b",
  successBg: "rgba(101, 167, 123, 0.16)",
  successBorder: "rgba(101, 167, 123, 0.35)",
  warning: "#d6a34e",
  warningBg: "rgba(214, 163, 78, 0.14)",
  warningBorder: "rgba(214, 163, 78, 0.35)",
  error: "#c96c68",
  errorBg: "rgba(201, 108, 104, 0.16)",
  errorBorder: "rgba(201, 108, 104, 0.35)",
  inactive: "#8e8c87",
  // Alias conservés pour compatibilité avec l'ancien système (Phase 8) :
  // des écrans non encore migrés peuvent encore les référencer.
  charcoal: "#171714",
  graphite: "#292824",
  graphiteLight: "#34312c",
  bronze: "#a6a198",
  copper: "#b98a50",
  copperLight: "#d2a66b",
  ivory: "#f2eee5",
  warmGray: "#a6a198",
  // Alias pratiques pour les écrans qui importent seulement `colors`.
  fontSerif: "'Cormorant Garamond', Georgia, serif",
  fontSans: "'Inter', system-ui, -apple-system, sans-serif",
  radiiPill: "9999px",
};

export const fonts = {
  serif: "'Cormorant Garamond', Georgia, serif",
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
