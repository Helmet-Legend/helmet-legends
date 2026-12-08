import React from "react";
import { Check, AlertTriangle } from "lucide-react";
import { colors } from "../styles/tokens";

// --- BADGE DE STATUT DOCUMENTAIRE (Refonte "Musée Sombre") ---
// `status` : "success" (Documenté / Bon état) ou "warning"
// (À compléter / À confirmer). `label` est le texte affiché.
export default function StatusBadge({ status = "success", label }) {
  const isSuccess = status === "success";
  const Icon = isSuccess ? Check : AlertTriangle;
  return (
    <span
      className="inline-flex items-center gap-1"
      style={{
        padding: "4px 8px",
        fontSize: "11px",
        fontWeight: 600,
        borderRadius: "6px",
        background: isSuccess ? colors.successBg : colors.warningBg,
        border: `1px solid ${isSuccess ? colors.successBorder : colors.warningBorder}`,
        color: isSuccess ? colors.success : colors.warning,
      }}
    >
      <Icon size={12} strokeWidth={2} />
      {label}
    </span>
  );
}
