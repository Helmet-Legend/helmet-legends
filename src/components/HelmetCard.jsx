import React from "react";
import { MoreHorizontal } from "lucide-react";
import { colors } from "../styles/tokens";
import StatusBadge from "./StatusBadge";

// --- CARTE CASQUE (grille Collection — Refonte "Musée Sombre") ---
export default function HelmetCard({ image, model, code, status, statusLabel, onClick, onMenuClick }) {
  return (
    <div
      onClick={onClick}
      className="transition-all duration-200 active:scale-[0.98] cursor-pointer"
      style={{
        background: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: "16px",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "relative", aspectRatio: "4 / 3" }}>
        {image ? (
          <img src={image} alt={model} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", background: colors.surfaceElevated }} />
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onMenuClick?.();
          }}
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "none",
          }}
          aria-label="Options"
        >
          <MoreHorizontal size={16} color={colors.textPrimary} />
        </button>
      </div>
      <div style={{ padding: "12px" }}>
        <div style={{ fontSize: "16px", fontWeight: 700, color: colors.textPrimary }}>{model}</div>
        <div style={{ fontSize: "12px", color: colors.textSecondary, marginBottom: "8px" }}>{code}</div>
        <StatusBadge status={status} label={statusLabel} />
      </div>
    </div>
  );
}
