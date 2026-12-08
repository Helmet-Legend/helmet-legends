import { ArrowLeft, Link2, Facebook, Globe, ExternalLink } from "lucide-react";
import { translations } from "../data/translations";
import { colors, fonts } from "../styles/tokens";
import EmptyState from "../components/EmptyState";

// Ajoute une entrée ici pour chaque nouveau lien externe utile.
const USEFUL_LINKS = [
  {
    id: "facebook",
    icon: Facebook,
    url: "https://www.facebook.com/share/1ChPZkVCtP/",
    labelKey: "facebook",
    descKey: "facebookDesc",
  },
  {
    id: "germanHelmetVault",
    icon: Globe,
    url: "https://germanhelmetvault.com/",
    labelKey: "germanHelmetVault",
    descKey: "germanHelmetVaultDesc",
  },
  {
    id: "germanWW2Helmet",
    icon: Globe,
    url: "https://german-ww2-helmet.com/",
    labelKey: "germanWW2Helmet",
    descKey: "germanWW2HelmetDesc",
  },
  {
    id: "passionMilitaria",
    icon: Globe,
    url: "https://www.passionmilitaria.com/",
    labelKey: "passionMilitaria",
    descKey: "passionMilitariaDesc",
  },
  {
    id: "germanHelmetWalhalla",
    icon: Globe,
    url: "https://www.germanhelmetwalhalla.com/",
    labelKey: "germanHelmetWalhalla",
    descKey: "germanHelmetWalhallaDesc",
  },
  {
    id: "warHats",
    icon: Globe,
    url: "https://www.warhats.com/#/",
    labelKey: "warHats",
    descKey: "warHatsDesc",
  },
];

export default function Links({ setScreen, lang = "fr" }) {
  const t = (translations[lang] || translations["fr"]).links;

  return (
    <div
      style={{
        height: "100vh",
        overflowY: "auto",
        background: colors.background,
        color: colors.textPrimary,
        fontFamily: fonts.fontSans,
      }}
    >
      <div style={{ position: "relative", zIndex: 10, padding: 16, paddingBottom: 128, maxWidth: 640, margin: "0 auto" }}>
        <div
          style={{
            position: "sticky",
            top: 0,
            zIndex: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 32,
            borderBottom: `1px solid ${colors.border}`,
            paddingBottom: 16,
            background: `${colors.background}e6`,
            backdropFilter: "blur(16px)",
            padding: 16,
            borderRadius: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Link2 color={colors.accent} size={26} />
            <h2 style={{ fontFamily: fonts.fontSerif, fontSize: 22, fontWeight: 700, color: colors.textPrimary, margin: 0 }}>
              {t.title}
            </h2>
          </div>
          <button
            onClick={() => setScreen("home")}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 40,
              height: 40,
              background: colors.surfaceSecondary,
              borderRadius: "50%",
              border: `1px solid ${colors.border}`,
              color: colors.accent,
            }}
          >
            <ArrowLeft size={20} />
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {USEFUL_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  background: colors.surface,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 16,
                  padding: 20,
                  textDecoration: "none",
                  color: "inherit",
                }}
              >
                <div
                  style={{
                    padding: 12,
                    background: colors.surfaceSecondary,
                    borderRadius: 12,
                    border: `1px solid ${colors.border}`,
                    color: colors.accent,
                    flexShrink: 0,
                    display: "flex",
                  }}
                >
                  <Icon size={22} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 14, fontWeight: 700, color: colors.textPrimary, margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {t[link.labelKey]}
                  </p>
                  <p style={{ fontSize: 12, fontStyle: "italic", color: colors.textTertiary, margin: "4px 0 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {t[link.descKey]}
                  </p>
                </div>
                <ExternalLink size={16} color={colors.textTertiary} style={{ flexShrink: 0 }} />
              </a>
            );
          })}

          {USEFUL_LINKS.length === 0 && (
            <EmptyState
              icon={Link2}
              title={lang === "fr" ? "Aucun lien" : "No links"}
              description={lang === "fr" ? "Aucun lien pour le moment." : "No links yet."}
            />
          )}
        </div>
      </div>
    </div>
  );
}
