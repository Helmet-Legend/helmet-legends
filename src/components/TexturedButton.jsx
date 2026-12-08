import React from "react";
import { colors } from "../styles/tokens";

export const TexturedButton = ({ icon, label, onClick, variant = "gold" }) => (
  <button
    onClick={onClick}
    className="active:scale-[0.98] transition-all outline-none"
    style={{ width: "100%" }}
  >
    <div
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        overflow: "hidden",
        padding: "14px 16px",
        borderRadius: "12px",
        border: variant === "gold" ? `1px solid ${colors.accent}` : `1px solid ${colors.border}`,
        background: variant === "gold" ? "#2a2010" : colors.surface,
        color: variant === "gold" ? colors.accent : colors.textPrimary,
      }}
    >
      {icon}
      <span style={{ fontWeight: 600, fontSize: "13px" }}>{label}</span>
    </div>
  </button>
);
