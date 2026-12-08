import {
  PieChart,
  ArrowLeft,
  Shield,
  TrendingUp,
  Factory,
  Layers,
} from "lucide-react";
import { colors, fonts } from "../styles/tokens";

export default function Stats({ setScreen, helmets = [], lang }) {
  const isFr = lang === "fr";

  // --- LOGIQUE DE CALCUL DES DONNÉES ---
  const total = helmets.length;

  const countByModel = helmets.reduce((acc, h) => {
    acc[h.model] = (acc[h.model] || 0) + 1;
    return acc;
  }, {});

  const countByMfr = helmets.reduce((acc, h) => {
    acc[h.manufacturer] = (acc[h.manufacturer] || 0) + 1;
    return acc;
  }, {});

  // Fonction pour calculer le pourcentage
  const getPercent = (value) => (total > 0 ? (value / total) * 100 : 0);

  return (
    <div style={{ minHeight: "100vh", background: colors.background, color: colors.textPrimary, fontFamily: fonts.fontSans }}>
      <div style={{ padding: 24, maxWidth: 640, margin: "0 auto", height: "100vh", overflowY: "auto", paddingBottom: 80 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 32,
            borderBottom: `1px solid ${colors.border}`,
            paddingBottom: 16,
            background: colors.surfaceSecondary,
            padding: 16,
            borderRadius: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <PieChart color={colors.accent} size={26} />
            <h2 style={{ fontFamily: fonts.fontSerif, fontSize: 22, fontWeight: 700, margin: 0 }}>
              {isFr ? "Analyse Collection" : "Collection Analysis"}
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
              background: colors.surface,
              borderRadius: "50%",
              border: `1px solid ${colors.border}`,
              color: colors.accent,
            }}
          >
            <ArrowLeft size={20} />
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* CARTE : TOTAL */}
          <div
            style={{
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: 24,
              padding: 32,
              textAlign: "center",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div style={{ position: "absolute", top: 0, right: 0, padding: 16, opacity: 0.1, color: colors.accent }}>
              <Shield size={80} />
            </div>
            <p style={{ fontSize: 10, textTransform: "uppercase", fontWeight: 800, color: colors.accent, marginBottom: 8, letterSpacing: 4 }}>
              {isFr ? "Total Archives" : "Total Records"}
            </p>
            <h3 style={{ fontFamily: fonts.fontSerif, fontSize: 56, fontWeight: 700, color: colors.textPrimary, margin: 0 }}>
              {total.toString().padStart(2, "0")}
            </h3>
            <p style={{ fontSize: 12, fontStyle: "italic", color: colors.textTertiary, marginTop: 8 }}>
              {isFr
                ? "Pièces expertisées et enregistrées"
                : "Expertly cataloged pieces"}
            </p>
          </div>

          {/* SECTION : RÉPARTITION PAR MODÈLE */}
          <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 24, padding: 24, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, borderBottom: `1px solid ${colors.border}`, paddingBottom: 12 }}>
              <Layers color={colors.accent} size={18} />
              <h4 style={{ fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: 1.5, margin: 0 }}>
                {isFr ? "Répartition Modèles" : "Model Breakdown"}
              </h4>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {["M35", "M40", "M42"].map((model) => {
                const count = countByModel[model] || 0;
                const percent = getPercent(count);
                return (
                  <div key={model}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 8 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: colors.textPrimary }}>
                        {model}
                      </span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: colors.accent }}>
                        {count} {isFr ? "UNITÉ(S)" : "UNIT(S)"}
                      </span>
                    </div>
                    <div style={{ height: 8, width: "100%", background: colors.surfaceSecondary, borderRadius: 999, overflow: "hidden", border: `1px solid ${colors.border}` }}>
                      <div
                        style={{
                          height: "100%",
                          background: `linear-gradient(to right, ${colors.accentGradientFrom}, ${colors.accentGradientTo})`,
                          width: `${percent}%`,
                          transition: "width 1s",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION : FABRICANTS PRINCIPAUX */}
          <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 24, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, borderBottom: `1px solid ${colors.border}`, paddingBottom: 12, marginBottom: 16 }}>
              <Factory color={colors.accent} size={18} />
              <h4 style={{ fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: 1.5, margin: 0 }}>
                {isFr ? "Top Fabricants" : "Top Manufacturers"}
              </h4>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
              {Object.entries(countByMfr).length > 0 ? (
                Object.entries(countByMfr)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 4)
                  .map(([mfr, count]) => (
                    <div
                      key={mfr}
                      style={{
                        background: colors.surfaceSecondary,
                        padding: 12,
                        borderRadius: 12,
                        border: `1px solid ${colors.border}`,
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      <span style={{ fontSize: 10, fontWeight: 800, color: colors.accent, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {mfr}
                      </span>
                      <span style={{ fontFamily: fonts.fontSerif, fontSize: 22, fontWeight: 700, color: colors.textPrimary }}>
                        {count}
                      </span>
                    </div>
                  ))
              ) : (
                <p style={{ fontSize: 10, fontStyle: "italic", color: colors.textTertiary, gridColumn: "span 2", textAlign: "center", padding: "16px 0", margin: 0 }}>
                  {isFr ? "Données insuffisantes" : "Not enough data"}
                </p>
              )}
            </div>
          </div>

          {/* PETIT MESSAGE DE MOTIVATION */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: 0.4, padding: "16px 0" }}>
            <TrendingUp size={14} />
            <p style={{ fontSize: 10, textTransform: "uppercase", fontWeight: 700, letterSpacing: 2, margin: 0 }}>
              {isFr ? "Votre archive grandit" : "Your archive is growing"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
