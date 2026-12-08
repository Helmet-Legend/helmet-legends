import React from "react";
import { colors } from "../styles/tokens";

// --- BOUTON D'ACTION PRINCIPAL (Refonte "Musée Sombre") ---
// Dégradé bronze/or, pleine largeur par défaut. `variant="secondary"`
// donne le style de bouton secondaire utilisé en pied de fiche casque.
export default function PrimaryButton({
  children,
  icon: Icon,
  onClick,
  variant = "primary",
  type = "button",
  fullWidth = true,
  style,
}) {
  const isPrimary = variant === "primary";
  return (
    <button
      type={type}
      onClick={onClick}
      className="transition-all duration-200 active:scale-[0.98]"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        width: fullWidth ? "100%" : undefined,
        height: "50px",
        borderRadius: "12px",
        fontSize: "15px",
        fontWeight: 600,
        border: isPrimary ? "none" : `1px solid #3a3a3d`,
        background: isPrimary
          ? `linear-gradient(135deg, ${colors.accentGradientFrom} 0%, ${colors.accentGradientTo} 100%)`
          : colors.surface,
        color: isPrimary ? colors.textPrimary : colors.textPrimary,
        cursor: "pointer",
        ...style,
      }}
    >
      {Icon && <Icon size={16} strokeWidth={2} />}
      {children}
    </button>
  );
}
