import React from "react";
import { colors } from "../styles/tokens";

// --- CARTE KPI (Refonte "Musée Sombre") ---
// Utilisée en grille 3 colonnes sur l'Accueil. `tint` optionnel
// (ex. colors.warning) colore l'icône, le chiffre et le label pour la
// carte "à documenter".
export default function StatCard({ icon: Icon, value, label, tint }) {
  const color = tint || colors.textPrimary;
  return (
    <div
      className="transition-all duration-200 active:scale-[0.98]"
      style={{
        background: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: "14px",
        padding: "14px 8px",
        textAlign: "center",
      }}
    >
      <Icon size={18} strokeWidth={1.75} color={tint || colors.textPrimary} style={{ margin: "0 auto 6px" }} />
      <div style={{ fontSize: "24px", fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: "11px", color: tint || colors.textSecondary, marginTop: "2px" }}>{label}</div>
    </div>
  );
}
