import React from "react";
import { Search } from "lucide-react";
import { colors } from "../styles/tokens";

// --- BARRE DE RECHERCHE (Refonte "Musée Sombre") ---
export default function SearchBar({ value, onChange, placeholder, onFocus, onBlur }) {
  return (
    <div
      className="transition-all duration-200"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        background: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: "12px",
        height: "44px",
        padding: "0 14px",
      }}
    >
      <Search size={16} strokeWidth={1.75} color={colors.inactive} />
      <input
        type="text"
        value={value}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholder={placeholder}
        className="hl-focus-visible"
        style={{
          flex: 1,
          background: "transparent",
          border: "none",
          outline: "none",
          color: colors.textPrimary,
          fontSize: "14px",
        }}
      />
    </div>
  );
}
