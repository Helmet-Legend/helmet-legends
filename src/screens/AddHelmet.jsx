import React, { useState, useEffect } from "react";
import {
  X,
  ImageIcon,
  AlertTriangle,
  CheckCircle,
  Upload,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { translations } from "../data/translations";
import { uploadToCloudinary } from "../utils/cloudinary";
import { logEvent } from "../utils/analytics";
import { colors } from "../styles/tokens";
import PrimaryButton from "../components/PrimaryButton";
import { BRANCH_COMPATIBILITY, BRANCH_MESSAGES } from "../data/branchCompatibility";

const MANUFACTURERS = {
  ET: "Eisenhüttenwerke, Thale",
  Q: "F.W. Quist, Esslingen",
  SE: "Sächsische Emaillier-und Stanzwerke",
  NS: "Vereinigte Deutsche Nickelwerke",
  EF: "Emaillierwerke AG, Fulda",
  CKL: "Eisenhüttenwerke Thale (Late)",
  HKP: "SE (Late)",
  Si: "Gebrüder Gnüchtel, Lauter (Si)",
  BF: "F.C. Bellinger, Fulda (BF)",
  G: "Gebrüder Bing, Nuremberg (G)",
  TJ: "C. Thiel & Söhne, Lübeck (TJ)",
  W: "Hermann Weitemeyer (W)",
  AW: "A. Wegner, Berlin (AW)",
};

const BRANCHES = ["Heer", "Luftwaffe", "Kriegsmarine", "Waffen-SS", "Polizei"];

// Fourchette de datation déduite de la configuration d'insigne, d'après
// la chronologie unifiée des ordres réglementaires (chapitre 4.1 / 2bis.5).
const getDateEstimate = (branch, decals, isFr) => {
  if (!branch || !decals) return null;
  if (branch === "Polizei") {
    return isFr
      ? "Police : le double insigne a été maintenu tout au long de la guerre — aucune date précise déductible de la seule configuration."
      : "Police: the double decal was retained throughout the war — no precise date can be inferred from configuration alone.";
  }
  const cutoff =
    branch === "Waffen-SS"
      ? isFr
        ? "oct.–nov. 1943"
        : "Oct–Nov 1943"
      : isFr
      ? "28 août 1943"
      : "Aug 28, 1943";
  if (decals.includes("Double"))
    return isFr
      ? "Datation estimée : antérieure à mars 1940 (configuration double insigne / Zweiemblem)."
      : "Estimated dating: prior to March 1940 (double-decal / Zweiemblem configuration).";
  if (decals.includes("Mono"))
    return isFr
      ? `Datation estimée : entre mars 1940 et ${cutoff} (insigne simple).`
      : `Estimated dating: between March 1940 and ${cutoff} (single decal).`;
  if (decals === "Aucun")
    return isFr
      ? `Datation estimée : postérieure au ${cutoff} (coque neutre, sans décalcomanie).`
      : `Estimated dating: after ${cutoff} (neutral shell, no decal).`;
  return null;
};

export const getExpertise = (helmet, lang) => {
  const lot = parseInt(helmet.lotNumber);
  const mkr = helmet.manufacturer?.toUpperCase();
  const mdl = helmet.model;
  const dec = helmet.decals;
  const branch = helmet.branch;
  const isFr = lang === "fr";

  if (!mdl) return isFr ? "Sélectionnez un modèle..." : "Select a model...";

  const messages = [];

  if (
    mdl.includes("16") ||
    mdl.includes("17") ||
    mdl.includes("18") ||
    mdl.includes("Autrichien")
  ) {
    messages.push(
      isFr
        ? "TRANSITION : Vérifiez les insignes Pocher. Souvent reconditionnés avec peinture mate à l'oxyde d'aluminium."
        : "TRANSITION: Check for Pocher decals. Often refurbished with matte aluminum oxide paint."
    );
  } else if (!lot || !mkr) {
    messages.push(
      isFr
        ? "Données manquantes (Usine + Lot)..."
        : "Missing data (Factory + Lot)..."
    );
  } else if (mdl.includes("M35")) {
    messages.push(
      lot > 5500
        ? isFr
          ? `ALERTE : Lot #${lot} élevé. Transition M40 probable.`
          : `ALERT: Lot #${lot} high. M40 transition likely.`
        : isFr
        ? "M35 : Standard double insignes."
        : "M35: Standard double decals."
    );
  } else if (mdl.includes("M40") && dec?.includes("Double")) {
    messages.push(
      isFr
        ? "ANOMALIE : Décret Mars 1940 (M40 mono-insigne)."
        : "ANOMALY: March 1940 Decree (M40 single decal)."
    );
  } else if (mdl.includes("M42") && dec?.includes("Double")) {
    messages.push(
      isFr
        ? "ALERTE : M42 double insignes aberrant (Risque de faux)."
        : "ALERT: M42 double decal is incorrect (Risk of fake)."
    );
  } else {
    messages.push(
      isFr
        ? "Configuration conforme aux standards."
        : "Configuration consistent with standards."
    );
  }

  // Cohérence fabricant × branche (chapitres 2, 4-8, annexes A-D)
  const status = mkr && branch && BRANCH_COMPATIBILITY[mkr]?.[branch];
  if (status && status !== "ok") {
    const mkrName = MANUFACTURERS[mkr] || mkr;
    messages.push(BRANCH_MESSAGES[status][isFr ? "fr" : "en"](mkrName, branch));
  }

  // Datation estimée d'après la configuration d'insigne (chapitre 4.1 / 2bis.5)
  const dateMsg = getDateEstimate(branch, dec, isFr);
  if (dateMsg) messages.push(dateMsg);

  return messages.join(" — ");
};

const fieldStyle = {
  width: "100%",
  boxSizing: "border-box",
  background: colors.surfaceSecondary,
  border: `1px solid ${colors.border}`,
  borderRadius: 12,
  padding: "14px",
  fontSize: "13px",
  color: colors.textPrimary,
  outline: "none",
};

const labelStyle = {
  display: "block",
  fontSize: "10.5px",
  textTransform: "uppercase",
  fontWeight: 700,
  letterSpacing: "0.05em",
  color: colors.textSecondary,
  marginBottom: 6,
};

const ADD_DRAFT_STORAGE_KEY = "hl_add_helmet_draft_v3";

export default function AddHelmet({ setScreen, onSave, helmet, lang }) {
  const t = translations[lang].add;
  const isFr = lang === "fr";

  const MODEL_GROUPS = isFr
    ? [
        {
          label: "Modèles de Transition (WWI)",
          options: [
            "M16 (Transition)",
            "M17 (Transition)",
            "M18 (Transition)",
            "M18 Échancré (Ear)",
            "Autrichien (Transition)",
          ],
        },
        { label: "Modèles de Combat (WWII)", options: ["M35", "M40", "M42"] },
        {
          label: "Modèles Spécialisés",
          options: [
            "M38 (Parachutiste)",
            "Luftschutz (Gladiator)",
            "M34 Feuerwehr (Police)",
            "Autre",
          ],
        },
      ]
    : [
        {
          label: "Transition Models (WWI)",
          options: [
            "M16 (Transition)",
            "M17 (Transition)",
            "M18 (Transition)",
            "M18 Cut-out (Ear)",
            "Austrian (Transition)",
          ],
        },
        { label: "Combat Models (WWII)", options: ["M35", "M40", "M42"] },
        {
          label: "Specialized Models",
          options: [
            "M38 (Paratrooper)",
            "Luftschutz (Gladiator)",
            "M34 Feuerwehr (Police)",
            "Other",
          ],
        },
      ];

  const SHELL_SIZES = ["60", "62", "64", "66", "68", "70", "72", "74"];
  // Correspondance taille de coque / tour de tête (chapitre 1.5 de l'Encyclopédie)
  const HEAD_CIRCUMFERENCE = {
    60: "53 cm",
    62: "55 cm",
    64: "57 cm",
    66: "59 cm",
    68: "61 cm",
    70: "63 cm",
  };
  const LINER_SIZES = [
    "50",
    "51",
    "52",
    "53",
    "54",
    "55",
    "56",
    "57",
    "58",
    "59",
    "60",
    "61",
    "62",
    "63",
    "64",
    "65",
    "66",
    "67",
  ];
  const PAINT_OPTIONS = isFr
    ? ["100% (Stock)", "90%", "80%", "70%", "60%", "50%", "REPEINT", "ROUILLÉ"]
    : ["100% (Stock)", "90%", "80%", "70%", "60%", "50%", "REPAINTED", "RUSTY"];
  const DECAL_OPTIONS = isFr
    ? ["Aucun", "Mono-insigne", "Double insignes"]
    : ["None", "Single Decal", "Double Decals"];

  // Types de jugulaire par période, d'après le chapitre 9 (Analyse forensique
  // des jugulaires) de l'Encyclopédie — cuir, boucle et fixations associés.
  const CHINSTRAP_OPTIONS = isFr
    ? [
        "1935–1940 : cuir de vachette, boucle aluminium",
        "1940–1943 : cuir de vachette, boucle acier zingué peinte Feldgrau",
        "1943–1945 : cuir de porc, boucle acier brossé/phosphaté",
        "Pressstoff / toile (fin de guerre)",
        "Inconnu / non documenté",
      ]
    : [
        "1935–1940: cowhide leather, aluminum buckle",
        "1940–1943: cowhide leather, Feldgrau-painted zinc-plated steel buckle",
        "1943–1945: pigskin leather, brushed/phosphated steel buckle",
        "Pressstoff / webbing (late war)",
        "Unknown / undocumented",
      ];

  const [current, setCurrent] = useState(
    helmet || {
      id: null,
      model: "",
      manufacturer: "",
      branch: "",
      lotNumber: "",
      description: "",
      shellSize: "",
      linerSize: "",
      paintCondition: "",
      linerCondition: "",
      chinstrapState: "",
      decals: "",
      images: {
        main: null,
        front: null,
        left: null,
        right: null,
        interior: null,
      },
    }
  );
  const [uploading, setUploading] = useState({});
  const [saving, setSaving] = useState(false);
  const [savedDraft, setSavedDraft] = useState(() => {
    if (helmet?.id) return null;
    try {
      const raw = localStorage.getItem(ADD_DRAFT_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && (parsed.model || parsed.manufacturer || parsed.lotNumber) ? parsed : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (helmet?.id) return;
    if (!current.model && !current.manufacturer && !current.lotNumber && !current.description) return;
    try {
      localStorage.setItem(ADD_DRAFT_STORAGE_KEY, JSON.stringify(current));
    } catch {
      // ignore storage quota errors
    }
  }, [current, helmet]);

  const completenessPct = Math.round(
    ([
      current.model,
      current.manufacturer,
      current.lotNumber,
      current.branch,
      current.images?.main,
    ].filter(Boolean).length /
      5) *
      100
  );
  // --- MODE RAPIDE PAR DÉFAUT (friction d'activation) ---
  // Au premier ajout, seul le modèle est requis (seule colonne NOT NULL
  // en base) : on replie les champs avancés par défaut pour ne montrer
  // qu'un minimum à remplir. En modification d'une pièce existante, on
  // les montre d'emblée pour ne rien cacher de ce qui a déjà une valeur.
  const [advancedOpen, setAdvancedOpen] = useState(!!helmet);

  // --- TUNNEL D'ACTIVATION : écran d'ajout affiché (uniquement pour une
  // nouvelle pièce, pas en modification) ---
  useEffect(() => {
    if (!helmet) logEvent("add_helmet_screen_viewed");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [validation, setValidation] = useState({
    message: "",
    kind: "info",
    icon: null,
  });

  useEffect(() => {
    const msg = getExpertise(current, lang);
    const isWarning = /ALERTE|ANOMALIE|ALERT|ANOMALY|INCOHÉRENCE|INCONSISTENCY|VIGILANCE|CAUTION/.test(
      msg
    );
    setValidation({
      message: msg,
      kind: isWarning ? "warning" : "info",
      icon: isWarning ? (
        <AlertTriangle size={14} color={colors.warning} />
      ) : (
        <CheckCircle size={14} color={colors.accent} />
      ),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    current.model,
    current.manufacturer,
    current.branch,
    current.lotNumber,
    current.decals,
    lang,
  ]);

  const handleUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading((prev) => ({ ...prev, [type]: true }));
    try {
      const url = await uploadToCloudinary(file);
      setCurrent((prev) => ({
        ...prev,
        images: { ...prev.images, [type]: url },
      }));
    } catch (error) {
      alert((isFr ? "Erreur upload image : " : "Image upload error: ") + error.message);
      console.error(error);
    } finally {
      setUploading((prev) => ({ ...prev, [type]: false }));
    }
  };

  // Sauvegarde — délègue à App.js via onSave (évite le double upsert)
  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      if (onSave)
        await onSave({
          ...current,
          expertiseMessage: getExpertise(current, lang),
        });
      try { localStorage.removeItem(ADD_DRAFT_STORAGE_KEY); } catch {}
      setScreen("registry");
    } catch (error) {
      alert((isFr ? "Erreur sauvegarde : " : "Save error: ") + error.message);
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="h-screen overflow-y-auto"
      style={{ background: colors.background, color: colors.textPrimary, fontFamily: colors.fontSans, padding: "20px 20px 32px" }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
          borderBottom: `1px solid ${colors.border}`,
          paddingBottom: 16,
        }}
      >
        <h2 style={{ fontFamily: colors.fontSerif, fontSize: "24px", fontWeight: 600 }}>
          {current.id ? (isFr ? "Modification" : "Edit") : isFr ? "Archivage" : "Archive"}
        </h2>
        <button
          type="button"
          onClick={() => setScreen("registry")}
          style={{ width: 36, height: 36, borderRadius: "50%", background: colors.surface, border: `1px solid ${colors.border}`, display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <X size={16} color={colors.textPrimary} />
        </button>
      </div>

      {savedDraft && !helmet?.id && (
        <div style={{ background: colors.surface, border: `1px solid ${colors.accent}`, borderRadius: 12, padding: 14, marginBottom: 18 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 5 }}>
            {isFr ? "Un brouillon a été retrouvé" : "A saved draft was found"}
          </div>
          <div style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 12 }}>
            {isFr ? "Souhaitez-vous reprendre votre saisie précédente ?" : "Would you like to continue your previous entry?"}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" onClick={() => { setCurrent(savedDraft); setSavedDraft(null); }}
              style={{ flex: 1, padding: "10px 12px", borderRadius: 8, background: colors.accent, color: colors.background, fontWeight: 700, fontSize: 12 }}>
              {isFr ? "Reprendre le brouillon" : "Restore draft"}
            </button>
            <button type="button" onClick={() => { setSavedDraft(null); try { localStorage.removeItem(ADD_DRAFT_STORAGE_KEY); } catch {} }}
              style={{ padding: "10px 12px", borderRadius: 8, background: colors.surfaceElevated, color: colors.textSecondary, fontSize: 12 }}>
              {isFr ? "Ignorer" : "Discard"}
            </button>
          </div>
        </div>
      )}

      <div style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: colors.textSecondary, marginBottom: 5 }}>
          <span>{isFr ? "Complétude de la fiche" : "Record completeness"}</span>
          <strong style={{ color: completenessPct === 100 ? colors.success : colors.accentLight }}>
            {completenessPct}%
          </strong>
        </div>
        <div style={{ height: 4, borderRadius: 9999, background: colors.surface, overflow: "hidden" }}>
          <div
            style={{
              width: `${completenessPct}%`,
              height: "100%",
              background: completenessPct === 100 ? colors.success : colors.accent,
              transition: "width 0.2s ease",
            }}
          />
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {/* --- MODE RAPIDE : seul champ requis en base + photo principale --- */}
        <div>
          <label style={labelStyle}>{t.labelModel}</label>
          <select
            style={fieldStyle}
            value={current.model}
            onChange={(e) => setCurrent({ ...current, model: e.target.value })}
          >
            <option value="">-- {isFr ? "Sélectionner" : "Select"} --</option>
            {MODEL_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <UploadRow
          type="main"
          label={isFr ? "Principale" : "Main"}
          current={current}
          onUpload={handleUpload}
          uploading={uploading}
          height={128}
        />

        <button
          type="button"
          onClick={() =>
            setAdvancedOpen((v) => {
              if (!v) logEvent("add_helmet_advanced_opened");
              return !v;
            })
          }
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: "12px 0",
            fontSize: "11px",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            color: colors.accent,
          }}
        >
          {advancedOpen
            ? isFr
              ? "Masquer les détails avancés"
              : "Hide advanced details"
            : isFr
            ? "Ajouter des détails (optionnel)"
            : "Add details (optional)"}
          {advancedOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>

        {advancedOpen && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label style={labelStyle}>{t.labelDecal}</label>
              <select
                style={fieldStyle}
                value={current.decals || ""}
                onChange={(e) => setCurrent({ ...current, decals: e.target.value })}
              >
                <option value="">--</option>
                {DECAL_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div>
                <label style={labelStyle}>{t.labelFactory}</label>
                <select
                  style={fieldStyle}
                  value={current.manufacturer}
                  onChange={(e) => setCurrent({ ...current, manufacturer: e.target.value })}
                >
                  <option value="">--</option>
                  {Object.entries(MANUFACTURERS).map(([code, name]) => (
                    <option key={code} value={code}>
                      {code} - {name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>{t.labelLot}</label>
                <input
                  placeholder="ex: 1234"
                  style={fieldStyle}
                  value={current.lotNumber || ""}
                  onChange={(e) => setCurrent({ ...current, lotNumber: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label style={labelStyle}>{isFr ? "Branche / Arme" : "Branch / Service"}</label>
              <select
                style={fieldStyle}
                value={current.branch || ""}
                onChange={(e) => setCurrent({ ...current, branch: e.target.value })}
              >
                <option value="">--</option>
                {BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 12,
                background: validation.kind === "warning" ? colors.warningBg : colors.surfaceSecondary,
                border: `1px solid ${validation.kind === "warning" ? colors.warningBorder : colors.border}`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  color: validation.kind === "warning" ? colors.warning : colors.accent,
                  fontWeight: 700,
                  fontSize: "10.5px",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  marginBottom: 6,
                }}
              >
                {validation.icon} Expertise
              </div>
              <p style={{ fontSize: "12px", color: colors.textPrimary, lineHeight: 1.6, fontStyle: "italic", opacity: 0.9 }}>
                "{validation.message}"
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              <div>
                <label style={labelStyle}>{t.labelSize}</label>
                <select
                  style={fieldStyle}
                  value={current.shellSize || ""}
                  onChange={(e) => setCurrent({ ...current, shellSize: e.target.value })}
                >
                  <option value="">--</option>
                  {SHELL_SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {HEAD_CIRCUMFERENCE[current.shellSize] && (
                  <p style={{ fontSize: "9.5px", color: colors.textTertiary, fontStyle: "italic", marginTop: 4 }}>
                    ≈ {HEAD_CIRCUMFERENCE[current.shellSize]} {isFr ? "de tour de tête" : "head circumference"}
                  </p>
                )}
              </div>
              <div>
                <label style={labelStyle}>{isFr ? "Coiffe" : "Liner"}</label>
                <select
                  style={fieldStyle}
                  value={current.linerSize || ""}
                  onChange={(e) => setCurrent({ ...current, linerSize: e.target.value })}
                >
                  <option value="">--</option>
                  {LINER_SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>{t.labelPaint}</label>
                <select
                  style={fieldStyle}
                  value={current.paintCondition || ""}
                  onChange={(e) => setCurrent({ ...current, paintCondition: e.target.value })}
                >
                  <option value="">--</option>
                  {PAINT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label style={labelStyle}>{t.labelStrap}</label>
              <select
                style={fieldStyle}
                value={current.chinstrapState || ""}
                onChange={(e) => setCurrent({ ...current, chinstrapState: e.target.value })}
              >
                <option value="">--</option>
                {CHINSTRAP_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
              {["front", "left", "right", "interior"].map((v) => (
                <UploadRow
                  key={v}
                  type={v}
                  label={v}
                  current={current}
                  onUpload={handleUpload}
                  uploading={uploading}
                  height={64}
                />
              ))}
            </div>

            <div>
              <label style={labelStyle}>{t.labelNote}</label>
              <textarea
                rows="4"
                placeholder={t.labelNote}
                style={{ ...fieldStyle, fontStyle: "italic", resize: "vertical" }}
                value={current.description}
                onChange={(e) => setCurrent({ ...current, description: e.target.value })}
              />
            </div>
          </div>
        )}

        <PrimaryButton onClick={handleSave} style={{ opacity: saving ? 0.6 : 1, pointerEvents: saving ? "none" : "auto" }}>
          {saving
            ? isFr
              ? "Sauvegarde..."
              : "Saving..."
            : current.id
            ? isFr
              ? "Mettre à jour"
              : "Update"
            : t.btnSave}
        </PrimaryButton>
      </div>
    </div>
  );
}

const UploadRow = ({ type, label, current, onUpload, uploading, height = 64 }) => (
  <label
    style={{
      position: "relative",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      background: colors.surfaceSecondary,
      border: `1px dashed ${colors.border}`,
      borderRadius: 12,
      cursor: "pointer",
      overflow: "hidden",
      height,
    }}
  >
    <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => onUpload(e, type)} />
    {uploading[type] ? (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, opacity: 0.6 }}>
        <Upload size={14} className="animate-bounce" color={colors.textSecondary} />
        <span style={{ fontSize: "7px", textTransform: "uppercase", fontWeight: 700, color: colors.textSecondary }}>Upload...</span>
      </div>
    ) : current.images[type] ? (
      <img src={current.images[type]} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt={label} />
    ) : (
      <div style={{ textAlign: "center", opacity: 0.4 }}>
        <ImageIcon size={14} color={colors.textTertiary} style={{ margin: "0 auto" }} />
        <span style={{ fontSize: "7px", textTransform: "uppercase", fontWeight: 700, color: colors.textTertiary }}>{label}</span>
      </div>
    )}
  </label>
);
