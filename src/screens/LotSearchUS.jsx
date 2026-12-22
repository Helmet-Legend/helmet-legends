import React, { useMemo, useState } from "react";
import { ArrowLeft, Search, AlertTriangle, ShieldAlert, Info } from "lucide-react";
import { colors, fonts, radii } from "../styles/tokens";
import { identifyInput, getHeatStampResult, searchCorpus } from "../data/lotSearchDataUS";

const CATEGORY_FILTERS = [
  { id: "all", labelFr: "Tous", labelEn: "All" },
  { id: "shell", labelFr: "Coques acier", labelEn: "Steel shells" },
  { id: "liner", labelFr: "Liners (sous-casques)", labelEn: "Liners" },
  { id: "model", labelFr: "Variantes & Autres modèles", labelEn: "Variants & other models" },
  { id: "euroclone", labelFr: "Euroclones (À éviter)", labelEn: "Euroclones (avoid)" },
];

const CATEGORY_BADGE = {
  shell: { labelFr: "Coque", labelEn: "Shell", color: colors.accentLight, bg: "rgba(185,138,80,0.16)" },
  model: { labelFr: "Modèle", labelEn: "Model", color: colors.warning, bg: colors.warningBg },
  "shell-manufacturer": { labelFr: "Fabricant Coque", labelEn: "Shell Maker", color: colors.accentLight, bg: "rgba(185,138,80,0.16)" },
  "liner-manufacturer": { labelFr: "Fabricant Liner", labelEn: "Liner Maker", color: colors.success, bg: colors.successBg },
  euroclone: { labelFr: "⚠ Euroclone", labelEn: "⚠ Euroclone", color: colors.error, bg: colors.errorBg },
};

export default function LotSearchUS({ setScreen, lang }) {
  const isFr = lang === "fr";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const parsed = useMemo(() => identifyInput(query), [query]);

  const heatStampResult = useMemo(() => {
    if (!parsed || parsed.type !== "heatstamp") return null;
    return getHeatStampResult(parsed.manufacturerId, parsed.lot);
  }, [parsed]);

  const textResults = useMemo(() => {
    if (!parsed) return [];
    if (parsed.type === "text") return searchCorpus(parsed.query, { category });
    return [];
  }, [parsed, category]);

  return (
    <div style={{ minHeight: "100vh", background: colors.background, color: colors.textPrimary, fontFamily: fonts.sans, paddingBottom: 40 }}>
      <div style={{ position: "sticky", top: 0, zIndex: 20, background: "rgba(23, 23, 20, 0.94)", backdropFilter: "blur(10px)", borderBottom: `1px solid ${colors.border}`, padding: "14px 16px" }}>
        <div style={{ maxWidth: 680, margin: "0 auto", display: "flex", alignItems: "center", gap: 12 }}>
          <button
            onClick={() => setScreen("homeus")}
            aria-label={isFr ? "Retour" : "Back"}
            style={{ width: 40, height: 40, borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textPrimary, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 style={{ margin: 0, fontFamily: fonts.serif, fontSize: 22, fontWeight: 700, lineHeight: 1.1 }}>
              {isFr ? "Recherche par Lot — US" : "Lot Search — US"}
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: colors.accentLight }}>
              {isFr ? "Heat Stamp, modèles, fabricants • Hors-ligne" : "Heat Stamp, models, makers • Offline"}
            </p>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "20px 16px" }}>
        <div style={{ position: "relative", marginBottom: 12 }}>
          <Search size={16} color={colors.textSecondary} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isFr ? "Ex : 452A, S240, M-4821, fixed bail, Westinghouse..." : "E.g.: 452A, S240, M-4821, fixed bail, Westinghouse..."}
            style={{ width: "100%", boxSizing: "border-box", padding: "13px 14px 13px 40px", borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 14, outline: "none" }}
          />
        </div>

        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 8, marginBottom: 16 }}>
          {CATEGORY_FILTERS.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                style={{ padding: "7px 14px", borderRadius: radii.pill, border: `1px solid ${active ? colors.accent : colors.border}`, background: active ? colors.accent : colors.surface, color: active ? "#171714" : colors.textSecondary, fontSize: 12, fontWeight: active ? 700 : 500, whiteSpace: "nowrap", cursor: "pointer" }}
              >
                {isFr ? cat.labelFr : cat.labelEn}
              </button>
            );
          })}
        </div>

        {!query.trim() && (
          <div style={{ padding: 24, textAlign: "center", borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textSecondary, fontSize: 13 }}>
            {isFr
              ? "Entrez un numéro de lot (Heat Stamp), un Laundry Number ou un mot-clé (modèle, fabricant, critère technique)."
              : "Enter a lot number (Heat Stamp), a Laundry Number, or a keyword (model, maker, technical criterion)."}
          </div>
        )}

        {/* ===== RÉSULTAT : LAUNDRY NUMBER ===== */}
        {parsed?.type === "laundry" && (
          <div style={{ borderRadius: radii.md, background: colors.surfaceElevated, border: `1px solid ${colors.border}`, padding: 16 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <Info size={18} color={colors.accentLight} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: colors.accentLight, marginBottom: 6 }}>
                  {isFr ? "Numéro de blanchisserie (Laundry Number)" : "Laundry Number"}
                </div>
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: colors.textPrimary }}>
                  {isFr
                    ? `« ${parsed.letter}${parsed.digits} » correspond au format d'un marquage individuel de soldat (Laundry Mark), pas à un numéro de lot de fabrication : initiale du nom de famille suivie des 4 derniers chiffres du matricule militaire.`
                    : `"${parsed.letter}${parsed.digits}" matches the format of an individual soldier's Laundry Mark, not a manufacturing lot number: surname initial followed by the last 4 digits of the service number.`}
                </p>
                <p style={{ margin: "10px 0 0", fontSize: 12, color: colors.textSecondary, lineHeight: 1.5 }}>
                  {isFr
                    ? "Pour remonter au soldat, il faut consulter les archives d'enrôlement de l'US Army WWII (hors-ligne ici, non consultables depuis l'app)."
                    : "Tracing the soldier requires consulting the WWII US Army enlistment archives (offline here, not accessible from the app)."}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ===== RÉSULTAT : HEAT STAMP ===== */}
        {parsed?.type === "heatstamp" && heatStampResult && (
          <div style={{ borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.accent}`, padding: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: colors.accentLight, background: "rgba(185,138,80,0.16)", padding: "3px 9px", borderRadius: radii.pill }}>
                Heat Stamp
              </span>
              <h3 style={{ margin: 0, fontFamily: fonts.serif, fontSize: 19, fontWeight: 700 }}>{heatStampResult.manufacturer.name}</h3>
            </div>
            <p style={{ margin: "0 0 10px", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.5 }}>
              {isFr ? "Marquage : " : "Marking: "}{heatStampResult.manufacturer.markings}
            </p>
            <p style={{ margin: "0 0 12px", fontSize: 12, color: colors.textTertiary }}>
              {heatStampResult.manufacturer.volume}
            </p>

            {heatStampResult.range ? (
              <div style={{ padding: 12, borderRadius: 10, background: colors.surfaceElevated, border: `1px solid ${colors.border}`, marginBottom: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: colors.accentLight, marginBottom: 4 }}>{heatStampResult.range.period}</div>
                <p style={{ margin: 0, fontSize: 12.5, color: colors.textPrimary, lineHeight: 1.45 }}>
                  {isFr ? "Configuration attendue : " : "Expected configuration: "}{heatStampResult.range.config}
                </p>
              </div>
            ) : (
              <div style={{ padding: 12, borderRadius: 10, background: colors.warningBg, border: `1px solid ${colors.warningBorder}`, marginBottom: 12 }}>
                <p style={{ margin: 0, fontSize: 12.5, color: colors.textPrimary, lineHeight: 1.45 }}>
                  {isFr ? `Le numéro ${heatStampResult.lot} sort des plages connues pour ce fabricant — vérifiez la lecture du Heat Stamp.` : `Lot ${heatStampResult.lot} falls outside the known ranges for this maker — double-check the Heat Stamp reading.`}
                </p>
              </div>
            )}

            <div style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: 10, borderRadius: 10, background: colors.surfaceElevated }}>
              <AlertTriangle size={14} color={colors.warning} style={{ flexShrink: 0, marginTop: 2 }} />
              <p style={{ margin: 0, fontSize: 11.5, color: colors.textSecondary, lineHeight: 1.45, fontStyle: "italic" }}>
                {isFr
                  ? "Estimation empirique basée sur les lots d'acier — vérifier que le jonc et les pontets correspondent à la période indiquée."
                  : "Empirical estimate based on steel heats — verify the rim and bails match the indicated period."}
              </p>
            </div>
          </div>
        )}

        {/* ===== RÉSULTAT : TEXTE LIBRE ===== */}
        {parsed?.type === "text" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {textResults.length === 0 ? (
              <div style={{ padding: 24, textAlign: "center", borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textSecondary, fontSize: 13 }}>
                {isFr ? "Aucun résultat pour cette recherche." : "No result for this search."}
              </div>
            ) : (
              textResults.map(({ kind, ref }) => {
                const badge = CATEGORY_BADGE[kind] || CATEGORY_BADGE.model;
                return (
                  <div key={ref.id} style={{ borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, borderLeft: `4px solid ${badge.color}`, padding: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                      <span style={{ fontSize: 9.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: badge.color, background: badge.bg, padding: "3px 8px", borderRadius: radii.pill }}>
                        {isFr ? badge.labelFr : badge.labelEn}
                      </span>
                      {(ref.era || []).map((e) => (
                        <span key={e} style={{ fontSize: 10.5, color: colors.textTertiary }}>{e}</span>
                      ))}
                    </div>
                    <h3 style={{ margin: "0 0 4px", fontFamily: fonts.serif, fontSize: 17, fontWeight: 700 }}>{ref.name}</h3>
                    {ref.production_period && (
                      <p style={{ margin: "0 0 6px", fontSize: 11.5, color: colors.accentLight, fontWeight: 600 }}>{ref.production_period}</p>
                    )}
                    {ref.description && (
                      <p style={{ margin: "0 0 8px", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.45 }}>{ref.description}</p>
                    )}
                    {ref.features && ref.features.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: ref.authenticity_tips ? 10 : 0 }}>
                        {ref.features.map((f, i) => (
                          <span key={i} style={{ fontSize: 11, color: colors.textPrimary, background: colors.surfaceElevated, border: `1px solid ${colors.border}`, padding: "3px 9px", borderRadius: radii.pill }}>
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
                    {ref.authenticity_tips && (
                      <div style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: 10, borderRadius: 10, background: kind === "euroclone" ? colors.errorBg : colors.surfaceElevated, border: `1px solid ${kind === "euroclone" ? colors.errorBorder : colors.border}` }}>
                        <ShieldAlert size={14} color={kind === "euroclone" ? colors.error : colors.accentLight} style={{ flexShrink: 0, marginTop: 2 }} />
                        <div>
                          <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: kind === "euroclone" ? colors.error : colors.accentLight, marginBottom: 3 }}>
                            {isFr ? "Points de vigilance / Authenticité" : "Vigilance / Authenticity"}
                          </div>
                          <p style={{ margin: 0, fontSize: 12, color: colors.textPrimary, lineHeight: 1.45 }}>{ref.authenticity_tips}</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
