import React from "react";
import { colors } from "../styles/tokens";
import PrimaryButton from "./PrimaryButton";

// --- ÉTAT VIDE (Refonte "Musée Sombre") ---
// Jamais un simple "Aucun résultat" : icône, titre, explication, et
// une action pour sortir de l'état vide quand c'est pertinent.
export default function EmptyState({ icon: Icon, title, description, actionLabel, onAction, actionIcon }) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "48px 24px",
        border: `1px dashed ${colors.border}`,
        borderRadius: "16px",
      }}
    >
      {Icon && (
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: colors.surfaceSecondary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px",
          }}
        >
          <Icon size={24} color={colors.accent} strokeWidth={1.5} />
        </div>
      )}
      <p style={{ fontSize: "16px", fontWeight: 600, color: colors.textPrimary, marginBottom: "6px" }}>{title}</p>
      {description && (
        <p style={{ fontSize: "13px", color: colors.textSecondary, lineHeight: 1.6, marginBottom: actionLabel ? "20px" : 0 }}>
          {description}
        </p>
      )}
      {actionLabel && (
        <div style={{ maxWidth: 280, margin: "0 auto" }}>
          <PrimaryButton icon={actionIcon} onClick={onAction}>
            {actionLabel}
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}
