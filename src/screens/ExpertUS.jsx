import React, { useState, useMemo } from "react";
import fixedBailImg from "../assets/expert-us-fixed-bail.png";
import swivelBailImg from "../assets/ch3-bail-rim-us-generated.png";
import frontSeamImg from "../assets/expert-us-front-seam.png";
import rearSeamImg from "../assets/expert-us-rear-seam.png";
import m1EarlyImg from "../assets/ch1-m1917-vs-m1-us-generated.png";
import m1MidImg from "../assets/ch3-bail-rim-us-generated.png";
import m1LateImg from "../assets/ch5-paint-cork-us-generated.png";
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

// Équivalent US d'Expert.jsx (arbre de décision allemand bord/évent → M35/
// M40/M42) : même structure, mêmes styles, critères adaptés aux casques
// US (pontets/jonc → période du M1). Aperçu interne, accessible depuis
// HomeUS.jsx uniquement.
const SOURCE_REFERENCE =
  "Encyclopédie et Synthèse d'Expertise des Casques Américains (1917-1975), chapitre 3 (pontets, jonc de bordure et table de datation par numéros de lot)";

const RESULT_RULES = {
  "fixed|front": { model: "M1 (1941–1943)", confidence: "typical" },
  "fixed|rear": { model: "Anomalie (Fixed + Rear)", confidence: "atypical" },
  "swivel|front": { model: "M1 (fin 1943–oct. 1944)", confidence: "typical" },
  "swivel|rear": { model: "M1 (nov. 1944–1945)", confidence: "typical" },
};

const MODEL_NOTES = {
  "M1 (1941–1943)":
    "Pontets fixes et jointure avant (acier inoxydable) : configuration de début de guerre, juin 1941 à octobre 1943. Jonc brillant — défaut tactique documenté (repérage au soleil).",
  "M1 (fin 1943–oct. 1944)":
    "Pontets mobiles (Swivel Bails) introduits fin 1943, jointure encore avant (Front Seam) jusqu'en octobre 1944. Transition de la jugulaire OD#3 vers OD#7.",
  "M1 (nov. 1944–1945)":
    "Pontets mobiles et jointure arrière (Rear Seam) en acier au manganèse : configuration de toute fin de guerre, novembre 1944 à août 1945.",
  "Anomalie (Fixed + Rear)":
    "Impossibilité industrielle documentée (Ch. 3.2) : les pontets fixes ont disparu un an avant l'introduction de la jointure arrière. Suspecter un remontage ou une coque recomposée à partir de pièces dépareillées.",
};

function getUSAlerts({ manufacturer = "", branch = "", model = "", texture = "", decals = "" } = {}) {
  const alerts = [];
  const mdl = String(model || "");

  if (manufacturer === "Schlueter" && mdl === "M1 (1941–1943)") {
    alerts.push({
      severity: "warning",
      ref: "Ch. 2",
      title: "Schlueter : fenêtre de production restreinte",
      text: "Schlueter Manufacturing Co. n'intègre l'effort de guerre qu'en janvier 1943. Une configuration « 1941–1943 » avec marquage Schlueter n'est plausible qu'à partir de cette date — vérifiez précisément le Heat Stamp.",
    });
  }
  if (["Ingersoll", "Parish", "R.J. Stampings"].includes(manufacturer)) {
    alerts.push({
      severity: "error",
      ref: "Ch. 10",
      title: `${manufacturer} : fabricant de l'ère Vietnam`,
      text: `${manufacturer} est un fabricant des années 1960-1970 (guerre du Vietnam). Une coque à pontets/jonc de configuration WWII ne peut pas porter ce marquage.`,
    });
  }
  if (texture === "sable") {
    alerts.push({
      severity: "error",
      ref: "Ch. 5 & 9",
      title: "Texture au sable : marqueur post-1945",
      text: "La texture au sable de silice remplace le liège à partir de la Corée (1951). Elle est incompatible avec une configuration de pontets/jonc de la Seconde Guerre mondiale.",
    });
  }
  if (branch === "Airborne") {
    alerts.push({
      severity: "info",
      ref: "Ch. 7",
      title: "Casque parachutiste : vérifier M2 / M1C",
      text: "Pour un casque parachutiste, recherchez les pontets en « D » (D-Bails) du M2 ou les boutons-pression du M1C — une coque standard McCord/Schlueter n'est pas un modèle parachutiste à elle seule.",
    });
  }
  return alerts;
}

export default function ExpertUS({ setScreen, setSelectedHelmet, lang }) {
  const [step, setStep] = useState(1);
  const [choices, setChoices] = useState({ bails: "", seam: "" });
  const [result, setResult] = useState(null);

  const [extra, setExtra] = useState({
    manufacturer: "",
    branch: "",
    texture: "",
    decals: "",
  });

  const identifiedModel = result?.model || "";
  const isFr = lang === "fr";

  const crossAlerts = useMemo(() => {
    if (!identifiedModel) return [];
    return getUSAlerts({
      model: identifiedModel,
      manufacturer: extra.manufacturer,
      branch: extra.branch,
      texture: extra.texture,
      decals: extra.decals,
    });
  }, [identifiedModel, extra]);

  const getHeroImage = (model) => {
    if (model === "M1 (1941–1943)") return m1EarlyImg;
    if (model === "M1 (fin 1943–oct. 1944)") return m1MidImg;
    if (model === "M1 (nov. 1944–1945)") return m1LateImg;
    return m1MidImg;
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
        main: null, front: null, left: null, right: null, back: null, bottom: null, interior: null, chinstrap: null,
      },
    });
    setScreen("add");
  };

  const showResult = (seam) => {
    const rule = RESULT_RULES[`${choices.bails}|${seam}`];
    setChoices((prev) => ({ ...prev, seam }));
    setResult(rule);
    setStep(3);
  };

  const resetAll = () => {
    setStep(1);
    setChoices({ bails: "", seam: "" });
    setResult(null);
    setExtra({ manufacturer: "", branch: "", texture: "", decals: "" });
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
      <div
        style={{
          padding: "6px 16px", textAlign: "center", fontSize: 10.5, fontWeight: 700, letterSpacing: "0.04em",
          textTransform: "uppercase", color: colors.accentLight, background: colors.surfaceElevated, borderBottom: `1px solid ${colors.border}`,
        }}
      >
        Aperçu interne — Aide à l'identification US
      </div>

      {/* HEADER STICKY */}
      <div style={{ position: "sticky", top: 0, zIndex: 20, background: "rgba(23, 23, 20, 0.94)", backdropFilter: "blur(10px)", borderBottom: `1px solid ${colors.border}`, padding: "14px 16px" }}>
        <div style={{ maxWidth: 680, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, display: "flex", alignItems: "center", justifyContent: "center", color: colors.accentLight }}>
              <Microscope size={19} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontFamily: fonts.serif, fontSize: 22, fontWeight: 700, lineHeight: 1.1 }}>
                {isFr ? "Aide à l'identification — US" : "Identification Assistant — US"}
              </h1>
              <p style={{ margin: "2px 0 0", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: colors.accentLight }}>
                {isFr ? `Étape ${step} / 3 • Mode terrain` : `Step ${step} / 3 • Field mode`}
              </p>
            </div>
          </div>

          <button
            onClick={() => setScreen("homeus")}
            aria-label={isFr ? "Fermer" : "Close"}
            style={{ width: 38, height: 38, borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textSecondary, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "20px 16px" }}>
        {/* ÉTAPE 1 : PONTETS */}
        {step === 1 && (
          <div>
            <h2 style={{ margin: "0 0 6px", fontFamily: fonts.serif, fontSize: 24 }}>
              {isFr ? "1. Examinez les pontets d'attache" : "1. Inspect the attachment bails"}
            </h2>
            <p style={{ margin: "0 0 18px", fontSize: 13, color: colors.textSecondary, lineHeight: 1.45 }}>
              {isFr
                ? "Observez le mécanisme fixant la jugulaire au rebord de la coque : deux arceaux soudés en dur, ou une charnière pivotante ?"
                : "Look at the mechanism holding the chinstrap to the shell's rim: two rigidly welded loops, or a pivoting hinge?"}
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <button
                onClick={() => { setChoices({ ...choices, bails: "fixed" }); setStep(2); }}
                style={{ width: "100%", textAlign: "left", padding: 14, borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textPrimary, display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}
              >
                <img src={fixedBailImg} alt="Pontets fixes" style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 10, border: `1px solid ${colors.border}`, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: fonts.serif }}>
                    {isFr ? "Pontets Fixes (Fixed Bails)" : "Fixed Bails"}
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.4 }}>
                    {isFr ? "Deux arceaux rectangulaires soudés directement, sans charnière (juin 1941 – octobre 1943)." : "Two rectangular loops welded directly, no hinge (June 1941 – October 1943)."}
                  </p>
                </div>
                <ChevronRight size={18} color={colors.accentLight} />
              </button>

              <button
                onClick={() => { setChoices({ ...choices, bails: "swivel" }); setStep(2); }}
                style={{ width: "100%", textAlign: "left", padding: 14, borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textPrimary, display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}
              >
                <img src={swivelBailImg} alt="Pontets mobiles" style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 10, border: `1px solid ${colors.border}`, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: fonts.serif }}>
                    {isFr ? "Pontets Mobiles (Swivel Bails)" : "Swivel Bails"}
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.4 }}>
                    {isFr ? "Charnière pivotante montée sur deux pattes soudées (novembre 1943 – 1945 et au-delà)." : "Pivoting hinge on two welded tabs (November 1943 – 1945 and beyond)."}
                  </p>
                </div>
                <ChevronRight size={18} color={colors.accentLight} />
              </button>
            </div>
          </div>
        )}

        {/* ÉTAPE 2 : JONC DE BORDURE */}
        {step === 2 && (
          <div>
            <button
              onClick={() => setStep(1)}
              style={{ background: "transparent", border: "none", color: colors.accentLight, fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 6, cursor: "pointer", padding: 0, marginBottom: 12 }}
            >
              <ArrowLeft size={14} /> {isFr ? "Changer les pontets" : "Change bails"}
            </button>

            <h2 style={{ margin: "0 0 6px", fontFamily: fonts.serif, fontSize: 24 }}>
              {isFr ? "2. Observez la jointure du jonc" : "2. Inspect the rim seam"}
            </h2>
            <p style={{ margin: "0 0 18px", fontSize: 13, color: colors.textSecondary, lineHeight: 1.45 }}>
              {isFr ? "La jointure du jonc de bordure se situe-t-elle au centre de la visière avant, ou sur la nuquière arrière ?" : "Is the rim's seam at the center of the front brim, or at the rear neck guard?"}
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <button
                onClick={() => showResult("front")}
                style={{ width: "100%", textAlign: "left", padding: 14, borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textPrimary, display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}
              >
                <img src={frontSeamImg} alt="Jointure avant" style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 10, border: `1px solid ${colors.border}`, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: fonts.serif }}>
                    {isFr ? "Jointure Avant (Front Seam)" : "Front Seam"}
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.4 }}>
                    {isFr ? "Jonc en acier inoxydable, jointure brillante au centre de la visière (1941 – octobre 1944)." : "Stainless steel rim, shiny seam at the center of the brim (1941 – October 1944)."}
                  </p>
                </div>
                <ChevronRight size={18} color={colors.accentLight} />
              </button>

              <button
                onClick={() => showResult("rear")}
                style={{ width: "100%", textAlign: "left", padding: 14, borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textPrimary, display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}
              >
                <img src={rearSeamImg} alt="Jointure arrière" style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 10, border: `1px solid ${colors.border}`, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: fonts.serif }}>
                    {isFr ? "Jointure Arrière (Rear Seam)" : "Rear Seam"}
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.4 }}>
                    {isFr ? "Jonc en acier au manganèse, jointure mate et oxydée sur la nuquière (novembre 1944 – 1945)." : "Manganese steel rim, dull oxidized seam at the rear (November 1944 – 1945)."}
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
                {isFr ? "Croisez fabricant, branche, texture de peinture et insignes pour détecter instantanément les anachronismes." : "Cross-check manufacturer, branch, paint texture and insignia to flag anachronisms immediately."}
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Fabricant</label>
                  <select value={extra.manufacturer} onChange={(e) => setExtra((x) => ({ ...x, manufacturer: e.target.value }))} style={selectStyle}>
                    <option value="">— Non précisé —</option>
                    <option value="McCord">McCord (Detroit)</option>
                    <option value="Schlueter">Schlueter (St. Louis)</option>
                    <option value="Ingersoll">Ingersoll (Vietnam)</option>
                    <option value="Parish">Parish (Vietnam)</option>
                    <option value="R.J. Stampings">R.J. Stampings (Vietnam)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Branche</label>
                  <select value={extra.branch} onChange={(e) => setExtra((x) => ({ ...x, branch: e.target.value }))} style={selectStyle}>
                    <option value="">— Non précisé —</option>
                    <option value="Army">US Army</option>
                    <option value="USMC">USMC</option>
                    <option value="Navy">US Navy</option>
                    <option value="Airborne">Airborne (parachutiste)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Texture sous la peinture (Ch. 5)</label>
                  <select value={extra.texture} onChange={(e) => setExtra((x) => ({ ...x, texture: e.target.value }))} style={selectStyle}>
                    <option value="">— Non observé —</option>
                    <option value="liege">Liège organique (WWII)</option>
                    <option value="sable">Sable de silice (Corée/Vietnam)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Insignes peints</label>
                  <select value={extra.decals} onChange={(e) => setExtra((x) => ({ ...x, decals: e.target.value }))} style={selectStyle}>
                    <option value="">— Non précisé —</option>
                    <option value="Peint">Insigne/barre peint(e)</option>
                    <option value="Neutre">Neutre (sans marquage)</option>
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

              {(extra.manufacturer || extra.branch || extra.texture || extra.decals) && crossAlerts.length === 0 && (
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
                <li>{isFr ? "Pontets : " : "Bails: "}<strong style={{ color: colors.textPrimary }}>{choices.bails === "fixed" ? (isFr ? "fixes" : "fixed") : (isFr ? "mobiles" : "swivel")}</strong></li>
                <li>{isFr ? "Jonc : " : "Rim: "}<strong style={{ color: colors.textPrimary }}>{choices.seam === "front" ? (isFr ? "jointure avant" : "front seam") : (isFr ? "jointure arrière" : "rear seam")}</strong></li>
              </ul>
            </div>

            <div style={{ borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, padding: 14 }}>
              <p style={{ margin: "0 0 4px", fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: colors.accentLight }}>
                {isFr ? "Informations manquantes" : "Missing information"}
              </p>
              <p style={{ margin: 0, fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.45 }}>
                {isFr ? "Numéro de lot (Heat Stamp), poinçon du liner, test de l'aimant, examen de la texture à la loupe x10 doivent compléter cette première lecture." : "Lot number (Heat Stamp), liner stamp, magnet test, and 10x texture examination must complete this first reading."}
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
                    ? "Faible : la combinaison pontets fixes + jointure arrière est une impossibilité industrielle documentée. Vérifiez si la coque n'a pas été recomposée à partir de pièces dépareillées."
                    : "Low: the Fixed Bails + Rear Seam combination is a documented industrial impossibility."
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
                  onClick={() => { try { sessionStorage.setItem("hl_handbook_entry_nation", "us"); } catch { /* ignore */ } setScreen("handbookus"); }}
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
