import React from "react";
import { Home, Search, Layers, Users, User } from "lucide-react";
import { colors } from "../styles/tokens";

const TABS = [
  { key: "home", label: "Accueil", icon: Home },
  { key: "lotsearch", label: "Recherche", icon: Search },
  { key: "registry", label: "Collection", icon: Layers },
  { key: "listings", label: "Communauté", icon: Users },
  { key: "account", label: "Profil", icon: User },
];

// --- NAVIGATION PRINCIPALE (Refonte "Musée Sombre") ---
// Barre fixe à 5 onglets, montée sur les écrans de premier niveau
// (Accueil, Recherche, Collection, Communauté, Profil). `active` est la
// clé d'écran courante (voir App.js) ; `onNavigate` reçoit la clé
// cible et doit appeler `setScreen`.
export default function BottomNav({ active, onNavigate }) {
  return (
    <nav
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-around",
        height: "64px",
        paddingBottom: "env(safe-area-inset-bottom)",
        background: colors.background,
        borderTop: `1px solid ${colors.border}`,
        fontFamily: colors.fontSans,
        zIndex: 40,
      }}
    >
      {TABS.map(({ key, label, icon: Icon }) => {
        const isActive = active === key;
        const tint = isActive ? colors.accent : colors.inactive;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onNavigate(key)}
            className="transition-all duration-200 active:scale-[0.96]"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px",
              color: tint,
              minWidth: "44px",
              minHeight: "44px",
            }}
            aria-current={isActive ? "page" : undefined}
          >
            <Icon size={20} strokeWidth={1.75} />
            <span style={{ fontSize: "10px", fontWeight: isActive ? 600 : 500 }}>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
