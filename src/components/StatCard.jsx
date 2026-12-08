import React from "react";
import { colors } from "../styles/tokens";

// --- CARTE KPI (Refonte "Musée Sombre") ---
// Utilisée en grille 3 colonnes sur l'Accueil. `tint` optionnel
// (ex. colors.warning) colore le chiffre, le label et la bordure pour
// la carte "à documenter".
export default function StatCard({ value, label, tint }) {
  const color = tint || colors.textPrimary;
  return (
    <div
      className="transition-all duration-200 active:scale-[0.98]"
      style={{
        background: colors.surface,
        border: tint ? `1px solid ${tint}` : `1px solid ${colors.border}`,
        borderRadius: "14px",
        padding: "16px 8px",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: "23px", fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: "11px", color: tint || colors.textSecondary, marginTop: "3px" }}>{label}</div>
    </div>
  );
}
