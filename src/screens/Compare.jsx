import React, { useState, useRef, useMemo } from "react";
import {
  ArrowLeft,
  Upload,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  Wand2,
  Cpu,
  Layers,
  Columns,
  SlidersHorizontal,
  AlertTriangle,
  Info,
  BookOpen,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { AUTHENTIC_DECALS } from "../config/decals";
import { COMPARATOR_ENABLED } from "../config/features";
import { colors, fonts, radii } from "../styles/tokens";

const SAMPLE_SIZE = 48;
const BRANCH_FILTERS = ["Tous", "Heer", "Luftwaffe", "Kriegsmarine", "Waffen-SS", "Polizei"];

const applyAutoContrast = (dataUrl) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const px = imageData.data;
        let min = 255;
        let max = 0;
        for (let i = 0; i < px.length; i += 4) {
          const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
          if (lum < min) min = lum;
          if (lum > max) max = lum;
        }
        const range = Math.max(max - min, 1);
        for (let i = 0; i < px.length; i += 4) {
          for (let c = 0; c < 3; c++) {
            px[i + c] = Math.min(255, Math.max(0, ((px[i + c] - min) / range) * 255));
          }
        }
        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL("image/jpeg", 0.92));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });

const computeSimpleSSIM = (imgA, imgB) => {
  if (!imgA || !imgB || !imgA.naturalWidth || !imgB.naturalWidth) return null;
  const toGray = (img) => {
    const c = document.createElement("canvas");
    c.width = SAMPLE_SIZE;
    c.height = SAMPLE_SIZE;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    const data = ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data;
    const out = new Float32Array(SAMPLE_SIZE * SAMPLE_SIZE);
    for (let i = 0; i < out.length; i++) {
      out[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
    }
    return out;
  };
  try {
    const a = toGray(imgA);
    const b = toGray(imgB);
    const n = a.length;
    let ma = 0;
    let mb = 0;
    for (let i = 0; i < n; i++) {
      ma += a[i];
      mb += b[i];
    }
    ma /= n;
    mb /= n;
    let va = 0;
    let vb = 0;
    let cov = 0;
    for (let i = 0; i < n; i++) {
      const da = a[i] - ma;
      const db = b[i] - mb;
      va += da * da;
      vb += db * db;
      cov += da * db;
    }
    va /= n;
    vb /= n;
    cov /= n;
    const C1 = 6.5025;
    const C2 = 58.5225;
    const ssim = ((2 * ma * mb + C1) * (2 * cov + C2)) / ((ma * ma + mb * mb + C1) * (va + vb + C2));
    return Math.round(Math.max(0, Math.min(1, (ssim + 1) / 2)) * 100);
  } catch {
    return null;
  }
};

export default function Compare({ setScreen, lang }) {
  const isFr = lang === "fr";

  const [branchFilter, setBranchFilter] = useState("Tous");
  const [refDecal, setRefDecal] = useState(AUTHENTIC_DECALS[0]);
  const [compareSource, setCompareSource] = useState("photo"); // photo | reference
  const [secondRefDecal, setSecondRefDecal] = useState(AUTHENTIC_DECALS[3] || AUTHENTIC_DECALS[1]);
  const [userImg, setUserImg] = useState(null);
  const [viewMode, setViewMode] = useState("side"); // side | overlay | slider
  const [opacity, setOpacity] = useState(50);
  const [sliderPos, setSliderPos] = useState(50);
  const [zoom, setZoom] = useState(1);
  const [isOptimized, setIsOptimized] = useState(false);
  const [ssimScore, setSsimScore] = useState(null);
  const [showExpertCard, setShowExpertCard] = useState(true);

  const refImgEl = useRef(null);
  const targetImgEl = useRef(null);

  const filteredDecals = useMemo(() => {
    if (branchFilter === "Tous") return AUTHENTIC_DECALS;
    return AUTHENTIC_DECALS.filter((d) => d.branch === branchFilter);
  }, [branchFilter]);

  const activeRightSrc = compareSource === "photo" ? userImg : secondRefDecal?.img;

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setUserImg(ev.target.result);
      setCompareSource("photo");
      setIsOptimized(false);
      setSsimScore(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAutoContrast = async () => {
    if (!userImg) return;
    const enhanced = await applyAutoContrast(userImg);
    setUserImg(enhanced);
    setIsOptimized(true);
  };

  const handleRunSSIM = () => {
    const score = computeSimpleSSIM(refImgEl.current, targetImgEl.current);
    setSsimScore(score);
  };

  if (!COMPARATOR_ENABLED) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: colors.background,
          color: colors.textPrimary,
          fontFamily: fonts.sans,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          textAlign: "center",
        }}
      >
        <Clock size={36} color={colors.accentLight} style={{ marginBottom: 12 }} />
        <h1 style={{ fontFamily: fonts.serif, fontSize: 26, margin: "0 0 8px" }}>
          {isFr ? "Comparateur temporairement suspendu" : "Comparator temporarily unavailable"}
        </h1>
        <p style={{ maxWidth: 420, fontSize: 13, color: colors.textSecondary, margin: "0 0 18px" }}>
          {isFr
            ? "Activez COMPARATOR_ENABLED dans src/config/features.js pour afficher la bibliothèque d'étalons."
            : "Enable COMPARATOR_ENABLED in src/config/features.js to use the reference decal library."}
        </p>
        <button
          onClick={() => setScreen("home")}
          style={{
            padding: "11px 18px",
            borderRadius: radii.md,
            background: colors.accent,
            border: "none",
            color: "#171714",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {isFr ? "Retour à l'accueil" : "Back to home"}
        </button>
      </div>
    );
  }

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
          zIndex: 30,
          background: "rgba(23, 23, 20, 0.94)",
          backdropFilter: "blur(10px)",
          borderBottom: `1px solid ${colors.border}`,
          padding: "14px 16px",
        }}
      >
        <div
          style={{
            maxWidth: 820,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <button
            onClick={() => setScreen("home")}
            aria-label={isFr ? "Retour" : "Back"}
            style={{
              width: 40,
              height: 40,
              borderRadius: radii.md,
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              color: colors.textPrimary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <ArrowLeft size={18} />
          </button>
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: 0, fontFamily: fonts.serif, fontSize: 23, lineHeight: 1.1 }}>
              {isFr ? "Comparateur d'Insignes Étalons" : "Reference Decal Comparator"}
            </h1>
            <p
              style={{
                margin: "2px 0 0",
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: colors.accentLight,
              }}
            >
              {AUTHENTIC_DECALS.length}{" "}
              {isFr ? "étalons • Côte-à-côte, Superposition & Rideau" : "references • Side, Overlay & Slider"}
            </p>
          </div>
          <button
            onClick={() => setScreen("handbook")}
            style={{
              padding: "8px 12px",
              borderRadius: radii.pill,
              background: colors.surfaceElevated,
              border: `1px solid ${colors.border}`,
              color: colors.accentLight,
              fontSize: 11,
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <BookOpen size={13} />
            {isFr ? "Manuel" : "Handbook"}
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "16px" }}>
        {/* 1. FILTRES PAR BRANCHE & SÉLECTEUR D'ÉTALON VISUEL */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 8 }}>
            {BRANCH_FILTERS.map((br) => {
              const active = branchFilter === br;
              return (
                <button
                  key={br}
                  onClick={() => setBranchFilter(br)}
                  style={{
                    padding: "6px 13px",
                    borderRadius: radii.pill,
                    border: `1px solid ${active ? colors.accent : colors.border}`,
                    background: active ? colors.accent : colors.surface,
                    color: active ? "#171714" : colors.textSecondary,
                    fontSize: 12,
                    fontWeight: active ? 700 : 500,
                    whiteSpace: "nowrap",
                    cursor: "pointer",
                  }}
                >
                  {br}
                </button>
              );
            })}
          </div>

          {/* Carrousel horizontal des étalons */}
          <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 6 }}>
            {filteredDecals.map((d) => {
              const selected = refDecal.id === d.id;
              return (
                <button
                  key={d.id}
                  onClick={() => {
                    setRefDecal(d);
                    setSsimScore(null);
                  }}
                  style={{
                    minWidth: 132,
                    maxWidth: 132,
                    padding: 8,
                    borderRadius: 10,
                    background: selected ? colors.surfaceElevated : colors.surface,
                    border: `1.5px solid ${selected ? colors.accent : colors.border}`,
                    color: colors.textPrimary,
                    textAlign: "left",
                    cursor: "pointer",
                    flexShrink: 0,
                  }}
                >
                  <img
                    src={d.img}
                    alt={d.name}
                    style={{
                      width: "100%",
                      height: 68,
                      objectFit: "cover",
                      borderRadius: 6,
                      marginBottom: 6,
                      background: "#111",
                    }}
                  />
                  <div
                    style={{
                      fontSize: 10,
                      color: colors.accentLight,
                      fontWeight: 700,
                      textTransform: "uppercase",
                    }}
                  >
                    {d.manufacturer} • {d.branch}
                  </div>
                  <div
                    style={{
                      fontSize: 11.5,
                      fontWeight: 600,
                      lineHeight: 1.25,
                      marginTop: 2,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {isFr ? d.name : d.nameEn}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. SOURCE À COMPARER (MA PHOTO OU ÉTALON VS ÉTALON) */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
            padding: 12,
            borderRadius: radii.md,
            background: colors.surface,
            border: `1px solid ${colors.border}`,
          }}
        >
          <div style={{ display: "flex", gap: 6 }}>
            <button
              onClick={() => setCompareSource("photo")}
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                border: `1px solid ${compareSource === "photo" ? colors.accent : colors.border}`,
                background: compareSource === "photo" ? colors.accent : colors.backgroundSecondary,
                color: compareSource === "photo" ? "#171714" : colors.textSecondary,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {isFr ? "Étalon vs Ma photo" : "Ref vs My photo"}
            </button>
            <button
              onClick={() => {
                setCompareSource("reference");
                setSsimScore(null);
              }}
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                border: `1px solid ${compareSource === "reference" ? colors.accent : colors.border}`,
                background: compareSource === "reference" ? colors.accent : colors.backgroundSecondary,
                color: compareSource === "reference" ? "#171714" : colors.textSecondary,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {isFr ? "Étalon vs Étalon" : "Ref vs Ref"}
            </button>
          </div>

          {compareSource === "photo" ? (
            <label
              style={{
                padding: "8px 14px",
                borderRadius: 8,
                background: colors.surfaceElevated,
                border: `1px solid ${colors.accent}`,
                color: colors.accentLight,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Upload size={14} />
              {userImg
                ? isFr ? "Changer la photo" : "Change photo"
                : isFr ? "Importer ma photo" : "Upload photo"}
              <input type="file" accept="image/*" onChange={handleUpload} style={{ display: "none" }} />
            </label>
          ) : (
            <select
              value={secondRefDecal.id}
              onChange={(e) => {
                const found = AUTHENTIC_DECALS.find((d) => d.id === e.target.value);
                if (found) setSecondRefDecal(found);
                setSsimScore(null);
              }}
              style={{
                padding: "8px 10px",
                borderRadius: 8,
                background: colors.backgroundSecondary,
                border: `1px solid ${colors.border}`,
                color: colors.textPrimary,
                fontSize: 12,
                maxWidth: 260,
              }}
            >
              {AUTHENTIC_DECALS.map((d) => (
                <option key={d.id} value={d.id}>
                  {isFr ? d.name : d.nameEn}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* 3. BARRE DE MODES (CÔTE-À-CÔTE / SUPERPOSITION / RIDEAU) + ZOOM */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
          }}
        >
          <div style={{ display: "flex", gap: 6 }}>
            {[
              { id: "side", label: isFr ? "Côte-à-côte" : "Side", Icon: Columns },
              { id: "overlay", label: isFr ? "Superposition" : "Overlay", Icon: Layers },
              { id: "slider", label: isFr ? "Rideau" : "Slider", Icon: SlidersHorizontal },
            ].map(({ id, label, Icon }) => {
              const active = viewMode === id;
              return (
                <button
                  key={id}
                  onClick={() => setViewMode(id)}
                  style={{
                    padding: "8px 12px",
                    borderRadius: 9,
                    border: `1px solid ${active ? colors.accent : colors.border}`,
                    background: active ? colors.surfaceElevated : colors.surface,
                    color: active ? colors.accentLight : colors.textSecondary,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Icon size={14} /> {label}
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <button
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
              aria-label="Zoom out"
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                color: colors.textPrimary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <ZoomOut size={15} />
            </button>
            <span style={{ fontSize: 12, color: colors.textSecondary, minWidth: 42, textAlign: "center" }}>
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
              aria-label="Zoom in"
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                color: colors.textPrimary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <ZoomIn size={15} />
            </button>
            <button
              onClick={() => setZoom(1)}
              aria-label="Reset zoom"
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                color: colors.textSecondary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {/* 4. ZONE DE COMPARAISON */}
        <div
          style={{
            borderRadius: radii.md,
            background: "#11110e",
            border: `1px solid ${colors.border}`,
            padding: 12,
            marginBottom: 14,
          }}
        >
          {/* Images cachées utilisées pour le calcul SSIM */}
          <img
            ref={refImgEl}
            src={refDecal.img}
            alt=""
            crossOrigin="anonymous"
            style={{ display: "none" }}
          />
          {activeRightSrc && (
            <img
              ref={targetImgEl}
              src={activeRightSrc}
              alt=""
              crossOrigin="anonymous"
              style={{ display: "none" }}
            />
          )}

          {viewMode === "side" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={{ overflow: "hidden", borderRadius: 8, background: "#090908", height: 240, position: "relative" }}>
                <span
                  style={{
                    position: "absolute",
                    top: 8,
                    left: 8,
                    zIndex: 2,
                    padding: "3px 8px",
                    borderRadius: 6,
                    background: "rgba(23,23,20,0.85)",
                    border: `1px solid ${colors.accent}`,
                    color: colors.accentLight,
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                >
                  ÉTALON • {refDecal.manufacturer}
                </span>
                <img
                  src={refDecal.img}
                  alt={refDecal.name}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    transform: `scale(${zoom})`,
                    transition: "transform 0.15s ease",
                  }}
                />
              </div>

              <div
                style={{
                  overflow: "hidden",
                  borderRadius: 8,
                  background: "#090908",
                  height: 240,
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    top: 8,
                    left: 8,
                    zIndex: 2,
                    padding: "3px 8px",
                    borderRadius: 6,
                    background: "rgba(23,23,20,0.85)",
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary,
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                >
                  {compareSource === "photo" ? "VOTRE PIÈCE" : `ÉTALON 2 • ${secondRefDecal.manufacturer}`}
                </span>
                {activeRightSrc ? (
                  <img
                    src={activeRightSrc}
                    alt="Cible"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      transform: `scale(${zoom})`,
                      transition: "transform 0.15s ease",
                    }}
                  />
                ) : (
                  <p style={{ fontSize: 12, color: colors.textSecondary, textAlign: "center", padding: 16 }}>
                    {isFr
                      ? "Importez la photo de votre insigne ou basculez en mode « Étalon vs Étalon »."
                      : "Upload your decal photo or switch to 'Ref vs Ref' mode."}
                  </p>
                )}
              </div>
            </div>
          )}

          {viewMode === "overlay" && (
            <div>
              <div
                style={{
                  position: "relative",
                  height: 280,
                  borderRadius: 8,
                  overflow: "hidden",
                  background: "#090908",
                }}
              >
                <img
                  src={refDecal.img}
                  alt={refDecal.name}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    transform: `scale(${zoom})`,
                  }}
                />
                {activeRightSrc && (
                  <img
                    src={activeRightSrc}
                    alt="Superposition"
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      opacity: opacity / 100,
                      transform: `scale(${zoom})`,
                    }}
                  />
                )}
              </div>
              <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 11.5, color: colors.textSecondary }}>
                  Opacité du calque : <strong style={{ color: colors.accentLight }}>{opacity}%</strong>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                  style={{ flex: 1, accentColor: colors.accent }}
                />
              </div>
            </div>
          )}

          {viewMode === "slider" && (
            <div>
              <div
                style={{
                  position: "relative",
                  height: 280,
                  borderRadius: 8,
                  overflow: "hidden",
                  background: "#090908",
                }}
              >
                <img
                  src={refDecal.img}
                  alt={refDecal.name}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    transform: `scale(${zoom})`,
                  }}
                />
                {activeRightSrc && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      clipPath: `inset(0 0 0 ${sliderPos}%)`,
                    }}
                  >
                    <img
                      src={activeRightSrc}
                      alt="Rideau"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        transform: `scale(${zoom})`,
                      }}
                    />
                  </div>
                )}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: `${sliderPos}%`,
                    width: 2,
                    background: colors.accentLight,
                    pointerEvents: "none",
                  }}
                />
              </div>
              <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 11.5, color: colors.textSecondary }}>Rideau Avant / Après</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sliderPos}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  style={{ flex: 1, accentColor: colors.accent }}
                />
              </div>
            </div>
          )}

          {/* Boutons Auto-contraste & SSIM */}
          {activeRightSrc && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
              {compareSource === "photo" && (
                <button
                  onClick={handleAutoContrast}
                  style={{
                    flex: 1,
                    padding: "10px 12px",
                    borderRadius: 9,
                    background: colors.surfaceElevated,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <Wand2 size={14} color={colors.accentLight} />
                  {isOptimized ? "Contraste optimisé ✓" : "Auto-contraste"}
                </button>
              )}
              <button
                onClick={handleRunSSIM}
                style={{
                  flex: 1,
                  padding: "10px 12px",
                  borderRadius: 9,
                  background: colors.accent,
                  border: "none",
                  color: "#171714",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <Cpu size={14} />
                {isFr ? "Indice structurel (SSIM)" : "Structural index (SSIM)"}
              </button>
            </div>
          )}

          {ssimScore !== null && (
            <div
              style={{
                marginTop: 10,
                padding: 10,
                borderRadius: 8,
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                fontSize: 12.5,
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 6, color: colors.textPrimary }}>
                <CheckCircle2 size={16} color={colors.accentLight} />
                Similarité structurelle (aide visuelle) :{" "}
                <strong style={{ color: colors.accentLight }}>{ssimScore}%</strong>
              </span>
              <span style={{ fontSize: 11, color: colors.textSecondary }}>
                Ne remplace pas une expertise physique.
              </span>
            </div>
          )}
        </div>

        {/* 5. TIROIR « L'ŒIL DE L'EXPERT » POUR L'ÉTALON SÉLECTIONNÉ */}
        <div
          style={{
            borderRadius: radii.md,
            background: colors.surface,
            border: `1px solid ${colors.border}`,
            overflow: "hidden",
          }}
        >
          <button
            onClick={() => setShowExpertCard((v) => !v)}
            style={{
              width: "100%",
              padding: "13px 16px",
              background: "transparent",
              border: "none",
              color: colors.textPrimary,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              cursor: "pointer",
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 13.5 }}>
              <Info size={16} color={colors.accentLight} />
              L'Œil de l'Expert — {isFr ? refDecal.name : refDecal.nameEn}
            </span>
            <span style={{ fontSize: 11, color: colors.accentLight }}>{refDecal.chapterRef}</span>
          </button>

          {showExpertCard && (
            <div style={{ padding: "0 16px 16px", borderTop: `1px solid ${colors.border}` }}>
              <p style={{ margin: "12px 0 10px", fontSize: 13, color: colors.textSecondary, lineHeight: 1.45 }}>
                {refDecal.description}
              </p>
              {refDecal.expertTip && (
                <div
                  style={{
                    padding: 11,
                    borderRadius: 9,
                    background: colors.surfaceElevated,
                    border: `1px solid ${colors.border}`,
                    marginBottom: 8,
                    fontSize: 12.5,
                    color: colors.textPrimary,
                    lineHeight: 1.45,
                  }}
                >
                  <strong style={{ color: colors.accentLight }}>À vérifier à la loupe x10 : </strong>
                  {refDecal.expertTip}
                </div>
              )}
              {refDecal.trap && (
                <div
                  style={{
                    padding: 11,
                    borderRadius: 9,
                    background: colors.warningBg,
                    border: `1px solid ${colors.warningBorder}`,
                    display: "flex",
                    gap: 8,
                    alignItems: "flex-start",
                    fontSize: 12.5,
                    color: colors.textPrimary,
                    lineHeight: 1.45,
                  }}
                >
                  <AlertTriangle size={16} color={colors.warning} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong style={{ color: colors.warning }}>Piège à éviter : </strong>
                    {refDecal.trap}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
