import React from "react";
import { colors } from "../styles/tokens";

// --- PASTILLE DE FILTRE (Refonte "Musée Sombre") ---
// Utilisée pour les filtres par branche/modèle/fabricant/état. `active`
// bascule le style plein bronze vs contour.
export default function FilterChip({ label, active = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="transition-all duration-200 active:scale-[0.96]"
      style={{
        padding: "8px 16px",
        borderRadius: "9999px",
        fontSize: "12.5px",
        whiteSpace: "nowrap",
        fontWeight: active ? 700 : 500,
        background: active ? colors.accent : colors.surfaceSecondary,
        color: active ? "#201707" : colors.textSecondary,
        border: active ? "none" : `1px solid ${colors.border}`,
      }}
    >
      {label}
    </button>
  );
}
