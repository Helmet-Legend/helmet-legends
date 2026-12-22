import React, { useState, useMemo } from "react";
import threePieceImg from "../assets/expert-fr-3piece-seam.png";
import monoblocImg from "../assets/expert-fr-monobloc.png";
import spacerSystemImg from "../assets/ch2-spacer-system-fr-generated.png";
import m15VsM26Img from "../assets/ch1-m15-vs-m26-fr-generated.png";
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

// Équivalent France d'Expert.jsx/ExpertUS.jsx : arbre de décision
// construction de coque (3 pièces serties / monobloc) → système de
// cales (aluminium / lames-ressorts) → Adrian M15/M26.
const SOURCE_REFERENCE =
  "Encyclopédie des casques Adrian français — Version Finale, chapitres 1 et 2 (anatomie, jonction, systèmes de cales)";

const RESULT_RULES = {
  "3pieces|alu": { model: "Adrian M15 (1915–1930)", confidence: "typical" },
  "3pieces|lames": { model: "Anomalie (3 pièces + lames-ressorts)", confidence: "atypical" },
  "monobloc|alu": { model: "Anomalie (monobloc + bandes aluminium)", confidence: "atypical" },
  "monobloc|lames": { model: "Adrian M26 (1926–1940)", confidence: "typical" },
};

const MODEL_NOTES = {
  "Adrian M15 (1915–1930)":
    "Bombe en 3 pièces serties (jonction latérale visible) et bandes aluminium ondulé pour le maintien de la coiffe : configuration d'origine du modèle 1915, produite jusqu'à la fin des années 1920.",
  "Adrian M26 (1926–1940)":
    "Bombe emboutie monobloc (sans jonction visible) et lames-ressorts acier pour le maintien de la coiffe : évolution industrielle introduite à partir de 1926, en service jusqu'à la débâcle de 1940.",
  "Anomalie (3 pièces + lames-ressorts)":
    "Combinaison incohérente documentée (Ch. 2 & 7) : les lames-ressorts acier appartiennent au système M26, incompatible avec une bombe 3 pièces du M15. Suspecter un remontage à partir de pièces dépareillées.",
  "Anomalie (monobloc + bandes aluminium)":
    "Combinaison incohérente documentée (Ch. 2 & 7) : les bandes aluminium ondulé appartiennent au système M15, incompatible avec une bombe monobloc du M26. Suspecter un remontage à partir de pièces dépareillées.",
};

function getFRAlerts({ manufacturer = "", branch = "", model = "", peinture = "" } = {}) {
  const alerts = [];
  const mdl = String(model || "");

  if (branch === "Chars" && mdl === "Adrian M15 (1915–1930)") {
    alerts.push({
      severity: "warning",
      ref: "Ch. 4",
      title: "Attribut Chars : rareté et risque de faux",
      text: "Le heaume sur canons croisés (Chars d'assaut) est un attribut rare et très recherché — les reproductions et remontages d'après-guerre sont fréquents. Examinez la fixation et la patine avec une attention particulière.",
    });
  }
  if (["Japy Frères", "Dupeyron", "Reflex", "Luchaire", "Franck"].includes(manufacturer) === false && manufacturer) {
    alerts.push({
      severity: "error",
      ref: "Ch. 3",
      title: `${manufacturer} : fabricant non référencé`,
      text: `${manufacturer} ne figure pas parmi les cinq fabricants de coques identifiés pour les casques Adrian (Japy Frères, Dupeyron, Reflex, Luchaire, Franck). Vérifiez le marquage à la loupe.`,
    });
  }
  if (peinture === "ecaillee") {
    alerts.push({
      severity: "info",
      ref: "Ch. 5",
      title: "Peinture écaillée : vérifier la stratigraphie",
      text: "Une peinture écaillée peut révéler une sous-couche antérieure (kaki-vert sur brun d'origine, ou inversement) — un indicateur utile de la chronologie des repeints, mais jamais une preuve isolée d'authenticité.",
    });
  }
  return alerts;
}

export default function ExpertFR({ setScreen, setSelectedHelmet, lang }) {
  const [step, setStep] = useState(1);
  const [choices, setChoices] = useState({ construction: "", cales: "" });
  const [result, setResult] = useState(null);

  const [extra, setExtra] = useState({
    manufacturer: "",
    branch: "",
    peinture: "",
  });

  const identifiedModel = result?.model || "";
  const isFr = lang === "fr";

  const crossAlerts = useMemo(() => {
    if (!identifiedModel) return [];
    return getFRAlerts({
      model: identifiedModel,
      manufacturer: extra.manufacturer,
      branch: extra.branch,
      peinture: extra.peinture,
    });
  }, [identifiedModel, extra]);

  const getHeroImage = (model) => {
    if (model === "Adrian M15 (1915–1930)") return m15VsM26Img;
    if (model === "Adrian M26 (1926–1940)") return m15VsM26Img;
    return spacerSystemImg;
  };

  const startArchiving = () => {
    setSelectedHelmet({
      id: null,
      model: identifiedModel,
      manufacturer: extra.manufacturer || "",
      branch: extra.branch || "",
      decals: "",
      lotNumber: "",
      provenance: "",
      description: "",
      images: {
        main: null, front: null, left: null, right: null, back: null, bottom: null, interior: null, chinstrap: null,
      },
    });
    setScreen("add");
  };

  const showResult = (cales) => {
    const rule = RESULT_RULES[`${choices.construction}|${cales}`];
    setChoices((prev) => ({ ...prev, cales }));
    setResult(rule);
    setStep(3);
  };

  const resetAll = () => {
    setStep(1);
    setChoices({ construction: "", cales: "" });
    setResult(null);
    setExtra({ manufacturer: "", branch: "", peinture: "" });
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
    <div style={{ minHeight: "100vh", background: colors.background, color: colors.textPrimary, fontFamily: fonts.sans, paddingBottom: 40 }}>
      {/* HEADER STICKY */}
      <div style={{ position: "sticky", top: 0, zIndex: 20, background: "rgba(23, 23, 20, 0.94)", backdropFilter: "blur(10px)", borderBottom: `1px solid ${colors.border}`, padding: "14px 16px" }}>
        <div style={{ maxWidth: 680, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, display: "flex", alignItems: "center", justifyContent: "center", color: colors.accentLight }}>
              <Microscope size={19} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontFamily: fonts.serif, fontSize: 22, fontWeight: 700, lineHeight: 1.1 }}>
                {isFr ? "Aide à l'identification — France" : "Identification Assistant — France"}
              </h1>
              <p style={{ margin: "2px 0 0", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: colors.accentLight }}>
                {isFr ? `Étape ${step} / 3 • Mode terrain` : `Step ${step} / 3 • Field mode`}
              </p>
            </div>
          </div>

          <button
            onClick={() => setScreen("homefr")}
            aria-label={isFr ? "Fermer" : "Close"}
            style={{ width: 38, height: 38, borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textSecondary, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "20px 16px" }}>
        {/* ÉTAPE 1 : CONSTRUCTION DE LA COQUE */}
        {step === 1 && (
          <div>
            <h2 style={{ margin: "0 0 6px", fontFamily: fonts.serif, fontSize: 24 }}>
              {isFr ? "1. Examinez la construction de la bombe" : "1. Inspect the shell construction"}
            </h2>
            <p style={{ margin: "0 0 18px", fontSize: 13, color: colors.textSecondary, lineHeight: 1.45 }}>
              {isFr
                ? "Observez la surface de la coque : une jonction sertie visible sur le côté, ou une surface lisse sans aucune jonction ?"
                : "Look at the shell's surface: a visible crimped seam on the side, or a smooth surface with no seam at all?"}
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <button
                onClick={() => { setChoices({ ...choices, construction: "3pieces" }); setStep(2); }}
                style={{ width: "100%", textAlign: "left", padding: 14, borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textPrimary, display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}
              >
                <img src={threePieceImg} alt="Construction 3 pièces" style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 10, border: `1px solid ${colors.border}`, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: fonts.serif }}>
                    {isFr ? "3 Pièces Serties" : "3-Piece Crimped"}
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.4 }}>
                    {isFr ? "Jonction latérale visible, bombe assemblée à partir de trois éléments sertis (1915–fin des années 1920)." : "Visible side seam, shell assembled from three crimped pieces (1915–late 1920s)."}
                  </p>
                </div>
                <ChevronRight size={18} color={colors.accentLight} />
              </button>

              <button
                onClick={() => { setChoices({ ...choices, construction: "monobloc" }); setStep(2); }}
                style={{ width: "100%", textAlign: "left", padding: 14, borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textPrimary, display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}
              >
                <img src={monoblocImg} alt="Construction monobloc" style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 10, border: `1px solid ${colors.border}`, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: fonts.serif }}>
                    {isFr ? "Monobloc" : "Monobloc"}
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.4 }}>
                    {isFr ? "Surface emboutie d'un seul tenant, sans jonction visible (à partir de 1926)." : "Single-piece stamped surface, no visible seam (from 1926 onward)."}
                  </p>
                </div>
                <ChevronRight size={18} color={colors.accentLight} />
              </button>
            </div>
          </div>
        )}

        {/* ÉTAPE 2 : SYSTÈME DE CALES */}
        {step === 2 && (
          <div>
            <button
              onClick={() => setStep(1)}
              style={{ background: "transparent", border: "none", color: colors.accentLight, fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 6, cursor: "pointer", padding: 0, marginBottom: 12 }}
            >
              <ArrowLeft size={14} /> {isFr ? "Changer la construction" : "Change construction"}
            </button>

            <h2 style={{ margin: "0 0 6px", fontFamily: fonts.serif, fontSize: 24 }}>
              {isFr ? "2. Observez le système de cales" : "2. Inspect the spacer system"}
            </h2>
            <p style={{ margin: "0 0 18px", fontSize: 13, color: colors.textSecondary, lineHeight: 1.45 }}>
              {isFr ? "À l'intérieur de la coque, le maintien de la coiffe utilise-t-il des bandes d'aluminium ondulé, ou des lames-ressorts en acier ?" : "Inside the shell, does the liner mount use corrugated aluminum bands, or steel leaf springs?"}
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <button
                onClick={() => showResult("alu")}
                style={{ width: "100%", textAlign: "left", padding: 14, borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textPrimary, display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}
              >
                <img src={spacerSystemImg} alt="Bandes aluminium" style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 10, border: `1px solid ${colors.border}`, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: fonts.serif }}>
                    {isFr ? "Bandes Aluminium Ondulé" : "Corrugated Aluminum Bands"}
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.4 }}>
                    {isFr ? "Quatre bandes ondulées rivetées, système d'origine du modèle 1915." : "Four riveted corrugated bands, original 1915 system."}
                  </p>
                </div>
                <ChevronRight size={18} color={colors.accentLight} />
              </button>

              <button
                onClick={() => showResult("lames")}
                style={{ width: "100%", textAlign: "left", padding: 14, borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textPrimary, display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}
              >
                <img src={spacerSystemImg} alt="Lames-ressorts" style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 10, border: `1px solid ${colors.border}`, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: fonts.serif }}>
                    {isFr ? "Lames-ressorts Acier" : "Steel Leaf Springs"}
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.4 }}>
                    {isFr ? "Quatre lames-ressorts rivetées, système introduit avec le modèle 1926." : "Four riveted leaf springs, system introduced with the 1926 model."}
                  </p>
                </div>
                <ChevronRight size={18} color={colors.accentLight} />
              </button>
            </div>
          </div>
        )}

        {/* ÉTAPE 3 : RÉSULTAT + VÉRIFICATION CROISÉE */}
        {step === 3 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ borderRadius: radii.lg, background: colors.surface, border: `1px solid ${result?.confidence === "atypical" ? colors.errorBorder : colors.accent}`, overflow: "hidden" }}>
              <div style={{ height: 200, background: colors.backgroundSecondary, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
                <img src={getHeroImage(identifiedModel)} alt={identifiedModel} style={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain" }} />
              </div>
              <div style={{ padding: 18, textAlign: "center", borderTop: `1px solid ${colors.border}` }}>
                <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: colors.accentLight }}>
                  {isFr ? "Hypothèse d'identification" : "Identification hypothesis"}
                </p>
                <h3 style={{ margin: 0, fontFamily: fonts.serif, fontSize: 32, fontWeight: 700, lineHeight: 1.15, color: colors.textPrimary }}>
                  {identifiedModel}
                </h3>
                {MODEL_NOTES[identifiedModel] && (
                  <p style={{ margin: "10px auto 0", maxWidth: 520, fontSize: 12.5, lineHeight: 1.45, color: colors.textSecondary }}>
                    {MODEL_NOTES[identifiedModel]}
                  </p>
                )}
              </div>
            </div>

            <div style={{ borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, padding: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: colors.accentLight, marginBottom: 4 }}>
                {isFr ? "Affiner avec l'Encyclopédie (optionnel)" : "Refine with Encyclopedia (optional)"}
              </div>
              <p style={{ margin: "0 0 12px", fontSize: 12, color: colors.textSecondary }}>
                {isFr ? "Croisez fabricant, arme/branche et état de la peinture pour détecter instantanément les anachronismes." : "Cross-check manufacturer, branch and paint condition to flag anachronisms immediately."}
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Fabricant</label>
                  <select value={extra.manufacturer} onChange={(e) => setExtra((x) => ({ ...x, manufacturer: e.target.value }))} style={selectStyle}>
                    <option value="">— Non précisé —</option>
                    <option value="Japy Frères">Japy Frères</option>
                    <option value="Dupeyron">Dupeyron</option>
                    <option value="Reflex">Reflex</option>
                    <option value="Luchaire">Luchaire</option>
                    <option value="Franck">Franck</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Arme / Branche</label>
                  <select value={extra.branch} onChange={(e) => setExtra((x) => ({ ...x, branch: e.target.value }))} style={selectStyle}>
                    <option value="">— Non précisé —</option>
                    <option value="Infanterie">Infanterie</option>
                    <option value="Chars">Chars d'assaut</option>
                    <option value="Genie">Génie</option>
                    <option value="Coloniales">Troupes coloniales</option>
                    <option value="Aviation">Aviation</option>
                  </select>
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>État de la peinture (Ch. 5)</label>
                  <select value={extra.peinture} onChange={(e) => setExtra((x) => ({ ...x, peinture: e.target.value }))} style={selectStyle}>
                    <option value="">— Non observé —</option>
                    <option value="uniforme">Peinture uniforme, sans écaillage visible</option>
                    <option value="ecaillee">Écaillée, sous-couche visible</option>
                  </select>
                </div>
              </div>

              {crossAlerts.length > 0 && (
                <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                  {crossAlerts.map((al, idx) => {
                    const isErr = al.severity === "error";
                    const isWarn = al.severity === "warning";
                    const Icon = isErr ? ShieldAlert : isWarn ? AlertTriangle : Info;
                    return (
                      <div key={idx} style={{ padding: 11, borderRadius: 10, background: isErr ? colors.errorBg : isWarn ? colors.warningBg : colors.surfaceElevated, border: `1px solid ${isErr ? colors.errorBorder : isWarn ? colors.warningBorder : colors.border}`, display: "flex", gap: 10, alignItems: "flex-start" }}>
                        <Icon size={16} color={isErr ? colors.error : isWarn ? colors.warning : colors.accentLight} style={{ flexShrink: 0, marginTop: 2 }} />
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 700, color: isErr ? colors.error : isWarn ? colors.warning : colors.accentLight }}>
                            {al.title} ({al.ref})
                          </div>
                          <p style={{ margin: "3px 0 0", fontSize: 12, color: colors.textPrimary, lineHeight: 1.4 }}>{al.text}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {(extra.manufacturer || extra.branch || extra.peinture) && crossAlerts.length === 0 && (
                <div style={{ marginTop: 12, padding: 10, borderRadius: 10, background: colors.successBg, border: `1px solid ${colors.successBorder}`, display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: colors.success }}>
                  <CheckCircle2 size={16} />
                  <span>{isFr ? "Aucune incohérence majeure détectée sur les critères renseignés." : "No major inconsistency detected for the selected criteria."}</span>
                </div>
              )}
            </div>

            <div style={{ borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, padding: 14 }}>
              <p style={{ margin: "0 0 6px", fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: colors.accentLight }}>
                {isFr ? "Indices observés" : "Observed indicators"}
              </p>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: colors.textSecondary }}>
                <li>{isFr ? "Construction : " : "Construction: "}<strong style={{ color: colors.textPrimary }}>{choices.construction === "3pieces" ? (isFr ? "3 pièces serties" : "3-piece crimped") : (isFr ? "monobloc" : "monobloc")}</strong></li>
                <li>{isFr ? "Cales : " : "Spacers: "}<strong style={{ color: colors.textPrimary }}>{choices.cales === "alu" ? (isFr ? "bandes aluminium" : "aluminum bands") : (isFr ? "lames-ressorts acier" : "steel leaf springs")}</strong></li>
              </ul>
            </div>

            <div style={{ borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, padding: 14 }}>
              <p style={{ margin: "0 0 4px", fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: colors.accentLight }}>
                {isFr ? "Informations manquantes" : "Missing information"}
              </p>
              <p style={{ margin: 0, fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.45 }}>
                {isFr ? "Marquage du fabricant sous la jugulaire, poinçon de la coiffe, test de l'aimant, examen de la stratigraphie de peinture à la loupe x10 doivent compléter cette première lecture." : "Manufacturer stamp under the chinstrap, liner punch mark, magnet test, and 10x paint stratigraphy examination must complete this first reading."}
              </p>
            </div>

            <div style={{ borderRadius: radii.md, background: result?.confidence === "atypical" ? colors.warningBg : colors.surface, border: `1px solid ${result?.confidence === "atypical" ? colors.warningBorder : colors.border}`, padding: 14 }}>
              <p style={{ margin: "0 0 4px", fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: result?.confidence === "atypical" ? colors.warning : colors.accentLight, display: "flex", alignItems: "center", gap: 6 }}>
                {result?.confidence === "atypical" && <AlertTriangle size={14} />}
                {isFr ? "Niveau de confiance" : "Confidence level"}
              </p>
              <p style={{ margin: 0, fontSize: 12.5, color: colors.textPrimary, lineHeight: 1.45 }}>
                {result?.confidence === "atypical"
                  ? isFr
                    ? "Faible : la combinaison construction/cales observée est une incohérence industrielle documentée. Vérifiez si la coque n'a pas été recomposée à partir de pièces dépareillées."
                    : "Low: the observed construction/spacer combination is a documented inconsistency."
                  : isFr
                  ? "Indicative : combinaison standard pour ces deux critères, mais basée sur seulement deux observations visuelles."
                  : "Indicative: a standard pairing for these two criteria, but based on only two visual observations."}
              </p>
            </div>

            <div style={{ borderRadius: radii.md, background: colors.surfaceSecondary, border: `1px solid ${colors.border}`, padding: 14 }}>
              <p style={{ margin: "0 0 4px", fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: colors.accentLight }}>
                {isFr ? "Source documentaire" : "Documentary source"}
              </p>
              <p style={{ margin: 0, fontSize: 12, color: colors.textSecondary, fontStyle: "italic" }}>{SOURCE_REFERENCE}</p>
            </div>

            <p style={{ margin: "2px 4px", fontSize: 11, fontStyle: "italic", color: colors.textTertiary, lineHeight: 1.45 }}>
              {isFr
                ? "Cet outil fournit une aide à l'analyse historique à partir de deux critères visuels. Il ne constitue en aucun cas une certification d'authenticité — ne jamais conclure à l'authenticité définitive d'un casque sur la base d'une seule photographie."
                : "This tool provides historical analysis assistance from two visual criteria. It does not constitute any certification of authenticity."}
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
              <button onClick={startArchiving} style={{ width: "100%", padding: "15px 18px", borderRadius: radii.md, background: colors.accent, border: "none", color: "#171714", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
                {isFr ? "Enregistrer ce casque" : "Save this helmet"}
              </button>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <button
                  onClick={() => { try { sessionStorage.setItem("hl_handbook_entry_nation", "fr"); } catch { /* ignore */ } setScreen("handbookus"); }}
                  style={{ padding: "12px 14px", borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 12.5, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
                >
                  <BookOpen size={15} color={colors.accentLight} />
                  {isFr ? "Ouvrir le Manuel" : "Open Handbook"}
                </button>

                <button
                  onClick={resetAll}
                  style={{ padding: "12px 14px", borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textSecondary, fontSize: 12.5, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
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
