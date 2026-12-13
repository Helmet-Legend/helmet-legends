import React, { useState, useMemo } from "react";
import rolledEdgeImg from "../assets/rolled-edge-small.webp";
import rawEdgeImg from "../assets/raw-edge-small.webp";
import bushingVentImg from "../assets/bushing-vent-small.webp";
import stampedVentImg from "../assets/stamped-vent-small.webp";
import m35HeroImg from "../assets/m35-hero.webp";
import m40HeroImg from "../assets/m40-hero.webp";
import m42HeroImg from "../assets/m42-hero.webp";
import {
  X,
  Microscope,
  ArrowLeft,
  ChevronRight,
  AlertTriangle,
  ShieldAlert,
  Info,
  CheckCircle2,
  BookOpen,
} from "lucide-react";
import { colors, fonts, radii } from "../styles/tokens";
import { getEncyclopediaAlerts } from "../data/encyclopediaData";

const SOURCE_REFERENCE =
  "Encyclopédie et Synthèse d'Expertise des Casques Allemands (1934-1945), chapitres 1-2 bis (bord de coque, évents, cerclage M31 et matrices usines)";

const RESULT_RULES = {
  "retournee|bushing": { model: "M35", confidence: "typical" },
  "retournee|stamped": { model: "M40", confidence: "typical" },
  "brute|bushing": { model: "M42 (V)", confidence: "atypical" },
  "brute|stamped": { model: "M42", confidence: "typical" },
};

const MODEL_NOTES = {
  M35: "Adopté le 25 juin 1935 : acier Ni-Cr-Mo (1,1–1,2 mm), bord roulé (~5 mm), évents rapportés sertis, peinture lisse cuite au four et double insigne d'usine (Zweiemblem).",
  M40: "Apparu en 1940 : bord roulé conservé, évent embouti directement dans la masse (« beignet »/« volcan »), peinture texturée à l'oxyde d'aluminium, insigne simple après mars 1940 (HM 40).",
  M42: "Apparu en 1942 : bords bruts non repliés (économie de guerre), évent embouti hérité du M40, cerclage acier zingué et coque neutre d'usine dès le 10 octobre 1943.",
  "M42 (V)":
    "Impossibilité industrielle documentée (Ch. 2 bis.3) : un évent rapporté de M35 sur une coque à bord brut (M42) n'a jamais coexisté en usine. Suspecter un reconditionnement ou une falsification.",
};

export default function Expert({ setScreen, setSelectedHelmet, lang }) {
  const [step, setStep] = useState(1);
  const [choices, setChoices] = useState({ border: "", vent: "" });
  const [result, setResult] = useState(null);

  // Contrôle croisé optionnel (Ch. 2 bis, 3, 6, 7, 8)
  const [extra, setExtra] = useState({
    manufacturer: "",
    branch: "",
    linerType: "",
    decals: "",
  });

  const identifiedModel = result?.model || "";
  const isFr = lang === "fr";

  const crossAlerts = useMemo(() => {
    if (!identifiedModel) return [];
    return getEncyclopediaAlerts({
      model: identifiedModel,
      manufacturer: extra.manufacturer,
      branch: extra.branch,
      linerType: extra.linerType,
      decals: extra.decals,
    });
  }, [identifiedModel, extra]);

  const getHeroImage = (model) => {
    if (model.includes("M35")) return m35HeroImg;
    if (model.includes("M40")) return m40HeroImg;
    if (model.includes("M42")) return m42HeroImg;
    return m40HeroImg;
  };

  const startArchiving = () => {
    setSelectedHelmet({
      id: null,
      model: identifiedModel,
      manufacturer: extra.manufacturer || "",
      branch: extra.branch || "",
      decals: extra.decals || "",
      lotNumber: "",
      provenance: "",
      description: "",
      images: {
        main: null,
        front: null,
        left: null,
        right: null,
        back: null,
        bottom: null,
        interior: null,
        chinstrap: null,
      },
    });
    setScreen("add");
  };

  const showResult = (vent) => {
    const rule = RESULT_RULES[`${choices.border}|${vent}`];
    setChoices((prev) => ({ ...prev, vent }));
    setResult(rule);
    setStep(3);
  };

  const resetAll = () => {
    setStep(1);
    setChoices({ border: "", vent: "" });
    setResult(null);
    setExtra({ manufacturer: "", branch: "", linerType: "", decals: "" });
  };

  const selectStyle = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 10,
    background: colors.backgroundSecondary,
    border: `1px solid ${colors.border}`,
    color: colors.textPrimary,
    fontSize: 13,
    outline: "none",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: colors.background,
        color: colors.textPrimary,
        fontFamily: fonts.sans,
        paddingBottom: 40,
      }}
    >
      {/* HEADER STICKY */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          background: "rgba(23, 23, 20, 0.94)",
          backdropFilter: "blur(10px)",
          borderBottom: `1px solid ${colors.border}`,
          padding: "14px 16px",
        }}
      >
        <div
          style={{
            maxWidth: 680,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: radii.md,
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: colors.accentLight,
              }}
            >
              <Microscope size={19} />
            </div>
            <div>
              <h1
                style={{
                  margin: 0,
                  fontFamily: fonts.serif,
                  fontSize: 22,
                  fontWeight: 700,
                  lineHeight: 1.1,
                }}
              >
                {isFr ? "Aide à l'identification" : "Identification Assistant"}
              </h1>
              <p
                style={{
                  margin: "2px 0 0",
                  fontSize: 11,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: colors.accentLight,
                }}
              >
                {isFr ? `Étape ${step} / 3 • Mode terrain` : `Step ${step} / 3 • Field mode`}
              </p>
            </div>
          </div>

          <button
            onClick={() => setScreen("home")}
            aria-label={isFr ? "Fermer" : "Close"}
            style={{
              width: 38,
              height: 38,
              borderRadius: radii.md,
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              color: colors.textSecondary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* CONTENU */}
      <div style={{ maxWidth: 680, margin: "0 auto", padding: "20px 16px" }}>
        {/* ÉTAPE 1 : BORDURE DE JUPE */}
        {step === 1 && (
          <div>
            <h2 style={{ margin: "0 0 6px", fontFamily: fonts.serif, fontSize: 24 }}>
              {isFr ? "1. Examinez la bordure de coque" : "1. Inspect the shell edge"}
            </h2>
            <p style={{ margin: "0 0 18px", fontSize: 13, color: colors.textSecondary, lineHeight: 1.45 }}>
              {isFr
                ? "Passez le doigt sous la jupe du casque : le bord est-il replié vers l'intérieur (~5 mm, Bördelung) ou laissé brut ?"
                : "Feel the lower rim of the shell: is the edge rolled inward (~5 mm) or left raw?"}
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <button
                onClick={() => {
                  setChoices({ ...choices, border: "retournee" });
                  setStep(2);
                }}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: 14,
                  borderRadius: radii.md,
                  background: colors.surface,
                  border: `1px solid ${colors.border}`,
                  color: colors.textPrimary,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  cursor: "pointer",
                }}
              >
                <img
                  src={rolledEdgeImg}
                  alt="Bord retourné"
                  style={{
                    width: 84,
                    height: 84,
                    objectFit: "cover",
                    borderRadius: 10,
                    border: `1px solid ${colors.border}`,
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: fonts.serif }}>
                    {isFr ? "Bord Retourné (Roulé)" : "Rolled Edge"}
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.4 }}>
                    {isFr
                      ? "Lèvre lisse et arrondie d'environ 5 mm repliée vers l'intérieur (M35 et M40)."
                      : "Smooth ~5 mm lip rolled inward (M35 and M40)."}
                  </p>
                </div>
                <ChevronRight size={18} color={colors.accentLight} />
              </button>

              <button
                onClick={() => {
                  setChoices({ ...choices, border: "brute" });
                  setStep(2);
                }}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: 14,
                  borderRadius: radii.md,
                  background: colors.surface,
                  border: `1px solid ${colors.border}`,
                  color: colors.textPrimary,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  cursor: "pointer",
                }}
              >
                <img
                  src={rawEdgeImg}
                  alt="Bord brut"
                  style={{
                    width: 84,
                    height: 84,
                    objectFit: "cover",
                    borderRadius: 10,
                    border: `1px solid ${colors.border}`,
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: fonts.serif }}>
                    {isFr ? "Bord Brut (Non replié)" : "Raw Edge"}
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.4 }}>
                    {isFr
                      ? "Rebord simplement évasé et tranchant, mesure d'économie de guerre (M42)."
                      : "Flared, unrolled raw steel rim introduced for wartime economy (M42)."}
                  </p>
                </div>
                <ChevronRight size={18} color={colors.accentLight} />
              </button>
            </div>
          </div>
        )}

        {/* ÉTAPE 2 : ÉVENT D'AÉRATION */}
        {step === 2 && (
          <div>
            <button
              onClick={() => setStep(1)}
              style={{
                background: "transparent",
                border: "none",
                color: colors.accentLight,
                fontSize: 12,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 6,
                cursor: "pointer",
                padding: 0,
                marginBottom: 12,
              }}
            >
              <ArrowLeft size={14} /> {isFr ? "Changer le bord de coque" : "Change shell edge"}
            </button>

            <h2 style={{ margin: "0 0 6px", fontFamily: fonts.serif, fontSize: 24 }}>
              {isFr ? "2. Observez l'évent d'aération" : "2. Inspect the air vent"}
            </h2>
            <p style={{ margin: "0 0 18px", fontSize: 13, color: colors.textSecondary, lineHeight: 1.45 }}>
              {isFr
                ? "Repère le plus fiable (Ch. 2 bis.3) : pièce rapportée avec jonction visible à la loupe x10, ou emboutie d'un bloc ?"
                : "Most reliable indicator (Ch. 2 bis.3): separate bushing with visible seam, or stamped directly into the shell?"}
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <button
                onClick={() => showResult("bushing")}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: 14,
                  borderRadius: radii.md,
                  background: colors.surface,
                  border: `1px solid ${colors.border}`,
                  color: colors.textPrimary,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  cursor: "pointer",
                }}
              >
                <img
                  src={bushingVentImg}
                  alt="Évent riveté"
                  style={{
                    width: 84,
                    height: 84,
                    objectFit: "cover",
                    borderRadius: 10,
                    border: `1px solid ${colors.border}`,
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: fonts.serif }}>
                    {isFr ? "Évent Riveté (Pièce rapportée)" : "Bushing Vent (Separate Piece)"}
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.4 }}>
                    {isFr
                      ? "Œillet creux rapporté de l'extérieur et serti par l'intérieur (ligne de séparation visible x10)."
                      : "Separate hollow eyelet crimped from the inside (visible separation seam at x10)."}
                  </p>
                </div>
                <ChevronRight size={18} color={colors.accentLight} />
              </button>

              <button
                onClick={() => showResult("stamped")}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: 14,
                  borderRadius: radii.md,
                  background: colors.surface,
                  border: `1px solid ${colors.border}`,
                  color: colors.textPrimary,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  cursor: "pointer",
                }}
              >
                <img
                  src={stampedVentImg}
                  alt="Évent frappé"
                  style={{
                    width: 84,
                    height: 84,
                    objectFit: "cover",
                    borderRadius: 10,
                    border: `1px solid ${colors.border}`,
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: fonts.serif }}>
                    {isFr ? "Évent Frappé (Embouti dans la masse)" : "Stamped Vent (Pressed)"}
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.4 }}>
                    {isFr
                      ? "Forme un « beignet » ou « volcan » continu avec l'acier, sans ligne de séparation."
                      : "Continuous 'donut' or 'volcano' pressed directly into the steel shell."}
                  </p>
                </div>
                <ChevronRight size={18} color={colors.accentLight} />
              </button>
            </div>
          </div>
        )}

        {/* ÉTAPE 3 : RÉSULTAT + VÉRIFICATION CROISÉE ENCYCLOPÉDIE */}
        {step === 3 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* CARTE HYPOTHÈSE */}
            <div
              style={{
                borderRadius: radii.lg,
                background: colors.surface,
                border: `1px solid ${
                  result?.confidence === "atypical" ? colors.errorBorder : colors.accent
                }`,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: 200,
                  background: colors.backgroundSecondary,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 16,
                }}
              >
                <img
                  src={getHeroImage(identifiedModel)}
                  alt={identifiedModel}
                  style={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain" }}
                />
              </div>
              <div style={{ padding: 18, textAlign: "center", borderTop: `1px solid ${colors.border}` }}>
                <p
                  style={{
                    margin: "0 0 4px",
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: colors.accentLight,
                  }}
                >
                  {isFr ? "Hypothèse d'identification" : "Identification hypothesis"}
                </p>
                <h3
                  style={{
                    margin: 0,
                    fontFamily: fonts.serif,
                    fontSize: 48,
                    fontWeight: 700,
                    lineHeight: 1.05,
                    color: colors.textPrimary,
                  }}
                >
                  {identifiedModel}
                </h3>
                {MODEL_NOTES[identifiedModel] && (
                  <p
                    style={{
                      margin: "10px auto 0",
                      maxWidth: 520,
                      fontSize: 12.5,
                      lineHeight: 1.45,
                      color: colors.textSecondary,
                    }}
                  >
                    {MODEL_NOTES[identifiedModel]}
                  </p>
                )}
              </div>
            </div>

            {/* CONTRÔLE CROISÉ OPTIONNEL (ENCYCLOPÉDIE) */}
            <div
              style={{
                borderRadius: radii.md,
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                padding: 16,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: colors.accentLight,
                  marginBottom: 4,
                }}
              >
                {isFr ? "Affiner avec l'Encyclopédie (optionnel)" : "Refine with Encyclopedia (optional)"}
              </div>
              <p style={{ margin: "0 0 12px", fontSize: 12, color: colors.textSecondary }}>
                {isFr
                  ? "Croisez usine, branche, cerclage M31 et insignes pour détecter instantanément les anachronismes."
                  : "Cross-check factory, branch, M31 liner and decals to flag anachronisms immediately."}
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>
                    Usine
                  </label>
                  <select
                    value={extra.manufacturer}
                    onChange={(e) => setExtra((x) => ({ ...x, manufacturer: e.target.value }))}
                    style={selectStyle}
                  >
                    <option value="">— Non précisé —</option>
                    <option value="ET">ET / ckl (Thale)</option>
                    <option value="Q">Q (Quist, Esslingen)</option>
                    <option value="SE">SE / hkp (Lauter)</option>
                    <option value="NS">NS (Schwerte)</option>
                    <option value="EF">EF (Fulda)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>
                    Branche
                  </label>
                  <select
                    value={extra.branch}
                    onChange={(e) => setExtra((x) => ({ ...x, branch: e.target.value }))}
                    style={selectStyle}
                  >
                    <option value="">— Non précisé —</option>
                    <option value="Heer">Heer</option>
                    <option value="Luftwaffe">Luftwaffe</option>
                    <option value="Kriegsmarine">Kriegsmarine</option>
                    <option value="Waffen-SS">Waffen-SS</option>
                    <option value="Polizei">Polizei</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>
                    Cerclage M31 (Ch. 3.1)
                  </label>
                  <select
                    value={extra.linerType}
                    onChange={(e) => setExtra((x) => ({ ...x, linerType: e.target.value }))}
                    style={selectStyle}
                  >
                    <option value="">— Non observé —</option>
                    <option value="alu_early">Alu non renforcé (1935–38)</option>
                    <option value="alu_reinforced">Alu renforcé (1938–40)</option>
                    <option value="steel_zinc">Acier zingué (1940+)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>
                    Configuration insignes
                  </label>
                  <select
                    value={extra.decals}
                    onChange={(e) => setExtra((x) => ({ ...x, decals: e.target.value }))}
                    style={selectStyle}
                  >
                    <option value="">— Non précisé —</option>
                    <option value="Double insignes">Double insigne (Zweiemblem)</option>
                    <option value="Mono-insigne">Insigne simple (SD)</option>
                    <option value="Aucun">Neutre (No Decal)</option>
                  </select>
                </div>
              </div>

              {/* Alertes générées */}
              {crossAlerts.length > 0 && (
                <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                  {crossAlerts.map((al, idx) => {
                    const isErr = al.severity === "error";
                    const isWarn = al.severity === "warning";
                    const Icon = isErr ? ShieldAlert : isWarn ? AlertTriangle : Info;
                    return (
                      <div
                        key={idx}
                        style={{
                          padding: 11,
                          borderRadius: 10,
                          background: isErr
                            ? colors.errorBg
                            : isWarn
                            ? colors.warningBg
                            : colors.surfaceElevated,
                          border: `1px solid ${
                            isErr
                              ? colors.errorBorder
                              : isWarn
                              ? colors.warningBorder
                              : colors.border
                          }`,
                          display: "flex",
                          gap: 10,
                          alignItems: "flex-start",
                        }}
                      >
                        <Icon
                          size={16}
                          color={
                            isErr ? colors.error : isWarn ? colors.warning : colors.accentLight
                          }
                          style={{ flexShrink: 0, marginTop: 2 }}
                        />
                        <div>
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 700,
                              color: isErr
                                ? colors.error
                                : isWarn
                                ? colors.warning
                                : colors.accentLight,
                            }}
                          >
                            {al.title} ({al.ref})
                          </div>
                          <p style={{ margin: "3px 0 0", fontSize: 12, color: colors.textPrimary, lineHeight: 1.4 }}>
                            {al.text}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {(extra.manufacturer || extra.branch || extra.linerType || extra.decals) &&
                crossAlerts.length === 0 && (
                  <div
                    style={{
                      marginTop: 12,
                      padding: 10,
                      borderRadius: 10,
                      background: colors.successBg,
                      border: `1px solid ${colors.successBorder}`,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontSize: 12.5,
                      color: colors.success,
                    }}
                  >
                    <CheckCircle2 size={16} />
                    <span>
                      {isFr
                        ? "Aucune incohérence majeure détectée sur les critères renseignés."
                        : "No major inconsistency detected for the selected criteria."}
                    </span>
                  </div>
                )}
            </div>

            {/* BLOCS RÉGLEMENTAIRES (Phase 9.1 — conservés pour les tests) */}
            <div
              style={{
                borderRadius: radii.md,
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                padding: 14,
              }}
            >
              <p
                style={{
                  margin: "0 0 6px",
                  fontSize: 10.5,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: colors.accentLight,
                }}
              >
                {isFr ? "Indices observés" : "Observed indicators"}
              </p>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: colors.textSecondary }}>
                <li>
                  {isFr ? "Bord de coque : " : "Shell edge: "}
                  <strong style={{ color: colors.textPrimary }}>
                    {choices.border === "retournee"
                      ? isFr ? "retourné" : "rolled"
                      : isFr ? "brut" : "raw"}
                  </strong>
                </li>
                <li>
                  {isFr ? "Évent : " : "Vent: "}
                  <strong style={{ color: colors.textPrimary }}>
                    {choices.vent === "bushing"
                      ? isFr ? "riveté" : "bushing"
                      : isFr ? "frappé" : "stamped"}
                  </strong>
                </li>
              </ul>
            </div>

            <div
              style={{
                borderRadius: radii.md,
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                padding: 14,
              }}
            >
              <p
                style={{
                  margin: "0 0 4px",
                  fontSize: 10.5,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: colors.accentLight,
                }}
              >
                {isFr ? "Informations manquantes" : "Missing information"}
              </p>
              <p style={{ margin: 0, fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.45 }}>
                {isFr
                  ? "Numéro de lot, Dome Stamp, inspection microscopique x10/x20, test UV et mesures physiques doivent compléter cette première lecture."
                  : "Lot number, Dome Stamp, x10/x20 microscopy, UV test and physical measurements must complete this first reading."}
              </p>
            </div>

            <div
              style={{
                borderRadius: radii.md,
                background:
                  result?.confidence === "atypical" ? colors.warningBg : colors.surface,
                border: `1px solid ${
                  result?.confidence === "atypical" ? colors.warningBorder : colors.border
                }`,
                padding: 14,
              }}
            >
              <p
                style={{
                  margin: "0 0 4px",
                  fontSize: 10.5,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: result?.confidence === "atypical" ? colors.warning : colors.accentLight,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                {result?.confidence === "atypical" && <AlertTriangle size={14} />}
                {isFr ? "Niveau de confiance" : "Confidence level"}
              </p>
              <p style={{ margin: 0, fontSize: 12.5, color: colors.textPrimary, lineHeight: 1.45 }}>
                {result?.confidence === "atypical"
                  ? isFr
                    ? "Faible : cette combinaison (bord brut + évent riveté) est atypique et peu documentée pour ces deux seuls critères. Vérifie les autres éléments de la pièce avant toute conclusion."
                    : "Low: this combination (raw edge + bushing vent) is atypical and only loosely documented for these two criteria alone."
                  : isFr
                  ? "Indicative : combinaison standard pour ces deux critères, mais basée sur seulement deux observations visuelles."
                  : "Indicative: a standard pairing for these two criteria, but based on only two visual observations."}
              </p>
            </div>

            <div
              style={{
                borderRadius: radii.md,
                background: colors.surfaceSecondary,
                border: `1px solid ${colors.border}`,
                padding: 14,
              }}
            >
              <p
                style={{
                  margin: "0 0 4px",
                  fontSize: 10.5,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: colors.accentLight,
                }}
              >
                {isFr ? "Source documentaire" : "Documentary source"}
              </p>
              <p style={{ margin: 0, fontSize: 12, color: colors.textSecondary, fontStyle: "italic" }}>
                {SOURCE_REFERENCE}
              </p>
            </div>

            <p style={{ margin: "2px 4px", fontSize: 11, fontStyle: "italic", color: colors.textTertiary, lineHeight: 1.45 }}>
              {isFr
                ? "Cet outil fournit une aide à l'analyse historique à partir de deux critères visuels. Il ne constitue en aucun cas une certification d'authenticité — ne jamais conclure à l'authenticité définitive d'un casque sur la base d'une seule photographie."
                : "This tool provides historical analysis assistance from two visual criteria. It does not constitute any certification of authenticity — never conclude a helmet's definitive authenticity from a single photograph."}
            </p>

            {/* ACTIONS */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
              <button
                onClick={startArchiving}
                style={{
                  width: "100%",
                  padding: "15px 18px",
                  borderRadius: radii.md,
                  background: colors.accent,
                  border: "none",
                  color: "#171714",
                  fontWeight: 700,
                  fontSize: 15,
                  cursor: "pointer",
                }}
              >
                {isFr ? "Enregistrer ce casque" : "Save this helmet"}
              </button>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <button
                  onClick={() => setScreen("handbook")}
                  style={{
                    padding: "12px 14px",
                    borderRadius: radii.md,
                    background: colors.surface,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary,
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <BookOpen size={15} color={colors.accentLight} />
                  {isFr ? "Ouvrir le Manuel" : "Open Handbook"}
                </button>

                <button
                  onClick={resetAll}
                  style={{
                    padding: "12px 14px",
                    borderRadius: radii.md,
                    background: colors.surface,
                    border: `1px solid ${colors.border}`,
                    color: colors.textSecondary,
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <ArrowLeft size={15} />
                  {isFr ? "Nouvelle identification" : "New identification"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
