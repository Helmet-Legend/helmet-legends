import React, { useState, useMemo, useEffect } from "react";
import {
  ArrowLeft,
  BookOpen,
  Search,
  AlertTriangle,
  Info,
  ShieldAlert,
  CheckSquare,
  Square,
  Wrench,
  Award,
  Layers,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { colors, fonts, radii } from "../styles/tokens";
import GlossaryModal from "../components/GlossaryModal";
import { scoreAndFilterChapters, loadSearchHistory, saveSearchHistory } from "../utils/smartSearch";
import {
  ENCYCLOPEDIA_CATEGORIES,
  ENCYCLOPEDIA_CHAPTERS,
  ANNEX_A_HEER,
  ANNEX_B_LUFTWAFFE,
  ANNEX_C_SOURCES,
  BUYER_CHECKLIST,
  EXPERT_QUIZ,
  decodeRBNr,
  evaluateToningVsKM,
} from "../data/encyclopediaData";

import etHeerImg from "../assets/et-heer-decal.webp";
import bigfootImg from "../assets/bigfoot-quist.webp";
import quistHeerImg from "../assets/quist-heer-decal.webp";
import etKMImg from "../assets/et-km-decal.webp";
import etSSImg from "../assets/et-ss-decal.webp";
import luftDroptailImg from "../assets/luft-droptail-decal.webp";
import luftNSImg from "../assets/LUFT-NSM42.webp";
import nsLuftImg from "../assets/ns-luft-decal.webp";
import nsPolizeiImg from "../assets/ns-polizei-decal.webp";
import m35HeroImg from "../assets/m35-hero.webp";
import m40HeroImg from "../assets/m40-hero.webp";
import m42HeroImg from "../assets/m42-hero.webp";
import factoriesStampImg from "../assets/ch2-factories-generated.png";
import linerRivetImg from "../assets/ch3-liner-rivet-generated.png";
import ch1CombatContextDeImg from "../assets/ch1-combat-context-de-generated.png";
import ch11BuyerGuideDeImg from "../assets/ch11-buyer-guide-de-generated.png";
import etKMContextImg from "../assets/et-km-decal-context.png";
import ch9ChinstrapDeImg from "../assets/ch9-chinstrap-de-generated.png";
import ch10CamoCoverDeImg from "../assets/ch10-camo-cover-de-generated.png";

const ASSET_MAP = {
  ch1CombatContextDeImg,
  ch11BuyerGuideDeImg,
  etKMContextImg,
  ch9ChinstrapDeImg,
  ch10CamoCoverDeImg,
  etHeerImg,
  bigfootImg,
  quistHeerImg,
  etKMImg,
  etSSImg,
  luftDroptailImg,
  luftNSImg,
  nsLuftImg,
  nsPolizeiImg,
  m35HeroImg,
  m40HeroImg,
  m42HeroImg,
  factoriesStampImg,
  linerRivetImg,
};

// Illustration des chapitres : réutilise en priorité les visuels déjà
// présents dans ASSET_MAP (mêmes fichiers déjà utilisés ailleurs dans ce
// fichier — fiches fabricants, quiz). ch2 utilise une image générée
// (ch2-factories-generated.png, non photographique, aucun droit de tiers)
// faute de photo d'archive pertinente déjà disponible. Les chapitres sans
// visuel restent illustrés par l'icône de catégorie uniquement.
const CHAPTER_IMAGE_KEY = {
  ch1: "ch1CombatContextDeImg",
  ch2: "factoriesStampImg",
  ch3: "linerRivetImg",
  ch2bis: "m40HeroImg",
  ch4: "etHeerImg",
  ch5: "luftDroptailImg",
  ch6: "etKMContextImg",
  ch7: "etSSImg",
  ch8: "nsPolizeiImg",
  ch9: "ch9ChinstrapDeImg",
  ch10: "ch10CamoCoverDeImg",
  ch11: "ch11BuyerGuideDeImg",
};

const CHECKLIST_STORAGE_KEY = "hl_encyclopedia_checklist_v2";
const QUIZ_BEST_STORAGE_KEY = "hl_encyclopedia_quiz_best_v2";

// Code couleur + icône par catégorie, pour que chaque chapitre se distingue
// visuellement (dalles du catalogue + bandeau du détail) — aucune nouvelle
// couleur introduite, uniquement les tokens sémantiques déjà existants.
const CATEGORY_VISUALS = {
  coques: {
    Icon: Layers,
    color: colors.accentLight,
    bg: "rgba(185,138,80,0.16)",
    band: "linear-gradient(160deg, rgba(185,138,80,0.20), transparent 70%)",
  },
  insignes: {
    Icon: Award,
    color: colors.warning,
    bg: colors.warningBg,
    band: "linear-gradient(160deg, rgba(214,163,78,0.22), transparent 70%)",
  },
  equipement: {
    Icon: Wrench,
    color: colors.success,
    bg: colors.successBg,
    band: "linear-gradient(160deg, rgba(101,167,123,0.20), transparent 70%)",
  },
  forensique: {
    Icon: Search,
    color: colors.error,
    bg: colors.errorBg,
    band: "linear-gradient(160deg, rgba(201,108,104,0.20), transparent 70%)",
  },
};

function getAlertPalette(type) {
  if (type === "error") {
    return {
      bg: colors.errorBg,
      border: colors.errorBorder,
      color: colors.error,
      Icon: ShieldAlert,
    };
  }
  if (type === "warning") {
    return {
      bg: colors.warningBg,
      border: colors.warningBorder,
      color: colors.warning,
      Icon: AlertTriangle,
    };
  }
  if (type === "success") {
    return {
      bg: colors.successBg,
      border: colors.successBorder,
      color: colors.success,
      Icon: CheckCircle2,
    };
  }
  return {
    bg: colors.surfaceElevated,
    border: colors.border,
    color: colors.accentLight,
    Icon: Info,
  };
}

const Handbook = ({ setScreen, lang }) => {
  const isFr = lang === "fr";
  const [activeTab, setActiveTab] = useState("chapters"); // chapters | factories | tools | quiz
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [openChapter, setOpenChapter] = useState(null);
  const [chapterTab, setChapterTab] = useState("essentiel");
  const [factoryBranch, setFactoryBranch] = useState("heer"); // heer | luftwaffe
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [searchHistory, setSearchHistory] = useState(() => loadSearchHistory("hl_handbook_history_v2", 5));

  // Checklist persistée
  const [checklist, setChecklist] = useState(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checklist));
    } catch {
      // ignore storage errors
    }
  }, [checklist]);

  // Décodeur RBNr
  const [rbnrInput, setRbnrInput] = useState("");
  const [rbnrYear, setRbnrYear] = useState("");
  const rbnrResult = useMemo(
    () => decodeRBNr(rbnrInput, rbnrYear),
    [rbnrInput, rbnrYear]
  );

  // Test Toning vs KM
  const [toningState, setToningState] = useState({
    manufacturer: "EF",
    model: "M40",
    silverSpecs: "no",
    ridgeOrStyle: "standard",
    uvGlow: "no",
  });
  const toningResult = useMemo(
    () => evaluateToningVsKM(toningState),
    [toningState]
  );

  // Quiz Œil de l'Expert
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [bestScore, setBestScore] = useState(() => {
    try {
      const v = parseInt(localStorage.getItem(QUIZ_BEST_STORAGE_KEY) || "0", 10);
      return Number.isNaN(v) ? 0 : v;
    } catch {
      return 0;
    }
  });

  const filteredChapters = useMemo(
    () => scoreAndFilterChapters(ENCYCLOPEDIA_CHAPTERS, query, category),
    [category, query]
  );
  const openedChapter = openChapter ? filteredChapters.find((c) => c.id === openChapter) : null;

  const checkedCount = Object.values(checklist).filter(Boolean).length;
  const toggleCheck = (id) =>
    setChecklist((prev) => ({ ...prev, [id]: !prev[id] }));
  const resetChecklist = () => setChecklist({});

  const currentQuestion = EXPERT_QUIZ[quizIndex];
  const handleSelectOption = (idx) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    if (idx === currentQuestion.correct) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 < EXPERT_QUIZ.length) {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
      if (quizScore > bestScore) {
        setBestScore(quizScore);
        try {
          localStorage.setItem(QUIZ_BEST_STORAGE_KEY, String(quizScore));
        } catch {
          // ignore
        }
      }
    }
  };

  const restartQuiz = () => {
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  const tabs = [
    { id: "chapters", label: isFr ? "Encyclopédie" : "Encyclopedia", icon: BookOpen },
    { id: "factories", label: isFr ? "Fiches Usines" : "Factories", icon: Layers },
    { id: "tools", label: isFr ? "Outils Terrain" : "Field Tools", icon: Wrench },
    { id: "quiz", label: isFr ? "Quiz" : "Quiz", icon: Award },
  ];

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
          padding: "14px 16px 12px",
        }}
      >
        <div style={{ maxWidth: 820, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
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
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1
                style={{
                  fontFamily: fonts.serif,
                  fontSize: 24,
                  fontWeight: 700,
                  margin: 0,
                  lineHeight: 1.1,
                  color: colors.textPrimary,
                }}
              >
                {isFr ? "Manuel de l'Expert" : "Expert Handbook"}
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
                {isFr
                  ? "Encyclopédie 1934–1945 • 15 Chapitres • Hors-ligne"
                  : "1934–1945 Encyclopedia • 15 Chapters • Offline"}
              </p>
            </div>
            <button
              onClick={() => setGlossaryOpen(true)}
              style={{
                padding: "8px 11px",
                borderRadius: radii.pill,
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                color: colors.textPrimary,
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              {isFr ? "Glossaire" : "Glossary"}
            </button>
            <button
              onClick={() => setScreen("compare")}
              style={{
                padding: "8px 12px",
                borderRadius: radii.pill,
                background: colors.surfaceElevated,
                border: `1px solid ${colors.accent}`,
                color: colors.accentLight,
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
                flexShrink: 0,
              }}
            >
              <ExternalLink size={13} />
              {isFr ? "Étalons" : "Refs"}
            </button>
          </div>

          {/* 4 ONGLETS SEGMENTÉS */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 6,
              background: colors.backgroundSecondary,
              padding: 4,
              borderRadius: radii.md,
              border: `1px solid ${colors.border}`,
            }}
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    padding: "9px 6px",
                    borderRadius: 9,
                    border: "none",
                    cursor: "pointer",
                    fontSize: 11.5,
                    fontWeight: active ? 700 : 500,
                    background: active ? colors.accent : "transparent",
                    color: active ? "#171714" : colors.textSecondary,
                    transition: "all 0.15s ease",
                  }}
                >
                  <Icon size={14} />
                  <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* CONTENU PRINCIPAL */}
      <div style={{ maxWidth: 820, margin: "0 auto", padding: "16px 16px 32px" }}>
        {/* ================= ONGLET 1 : ENCYCLOPÉDIE (15 CHAPITRES) ================= */}
        {activeTab === "chapters" && (
          <div>
            {/* Barre de recherche */}
            <div style={{ position: "relative", marginBottom: 12 }}>
              <Search
                size={16}
                color={colors.textSecondary}
                style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }}
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && query.trim()) setSearchHistory(saveSearchHistory("hl_handbook_history_v2", query, 5)); }}
                placeholder={
                  isFr
                    ? "Rechercher : Zaponlack, Big Foot, 7187, RBNr, thermographie..."
                    : "Search: Zaponlack, Big Foot, 7187, RBNr, thermography..."
                }
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "12px 14px 12px 40px",
                  borderRadius: radii.md,
                  background: colors.surface,
                  border: `1px solid ${colors.border}`,
                  color: colors.textPrimary,
                  fontSize: 13.5,
                  outline: "none",
                }}
              />
            </div>

            {/* Historique des recherches récentes */}
            {searchHistory.length > 0 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  overflowX: "auto",
                  paddingBottom: 8,
                  marginBottom: 4,
                }}
              >
                <span style={{ fontSize: 11, color: colors.textTertiary, whiteSpace: "nowrap" }}>
                  {isFr ? "Récent :" : "Recent:"}
                </span>
                {searchHistory.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    style={{
                      padding: "4px 10px",
                      borderRadius: radii.pill,
                      background: colors.surfaceSecondary,
                      border: `1px solid ${colors.border}`,
                      color: colors.textSecondary,
                      fontSize: 11,
                      whiteSpace: "nowrap",
                      cursor: "pointer",
                    }}
                  >
                    {term}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setSearchHistory([]);
                    try {
                      localStorage.removeItem("hl_handbook_history_v2");
                    } catch {
                      // ignore
                    }
                  }}
                  style={{
                    padding: "4px 8px",
                    background: "transparent",
                    border: "none",
                    color: colors.textTertiary,
                    fontSize: 11,
                    whiteSpace: "nowrap",
                    cursor: "pointer",
                  }}
                >
                  {isFr ? "Effacer" : "Clear"}
                </button>
              </div>
            )}

            {/* Filtres thématiques */}
            <div
              style={{
                display: "flex",
                gap: 8,
                overflowX: "auto",
                paddingBottom: 8,
                marginBottom: 14,
              }}
            >
              {ENCYCLOPEDIA_CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    style={{
                      padding: "7px 14px",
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
                    {isFr ? cat.labelFr : cat.labelEn}
                  </button>
                );
              })}
            </div>

            {!openedChapter && (
              <>
                {/* Catalogue en dalles — une couleur et une icône par catégorie,
                    pour que chaque chapitre se distingue au premier coup d'œil
                    (au lieu d'accordéons identiques en liste). */}
                {filteredChapters.length === 0 && (
                  <div
                    style={{
                      padding: 24,
                      textAlign: "center",
                      borderRadius: radii.md,
                      background: colors.surface,
                      border: `1px solid ${colors.border}`,
                      color: colors.textSecondary,
                      fontSize: 13,
                    }}
                  >
                    {isFr
                      ? "Aucun chapitre ne correspond à cette recherche."
                      : "No chapter matches this search."}
                  </div>
                )}

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 10,
                  }}
                >
                  {filteredChapters.map((ch) => {
                    const visual = CATEGORY_VISUALS[ch.category] || CATEGORY_VISUALS.coques;
                    const VisualIcon = visual.Icon;
                    const chImg = CHAPTER_IMAGE_KEY[ch.id] && ASSET_MAP[CHAPTER_IMAGE_KEY[ch.id]];
                    return (
                      <button
                        key={ch.id}
                        onClick={() => {
                          setOpenChapter(ch.id);
                          setChapterTab("essentiel");
                        }}
                        style={{
                          textAlign: "left",
                          padding: 14,
                          borderRadius: radii.md,
                          background: colors.surface,
                          border: `1px solid ${colors.border}`,
                          borderLeft: `4px solid ${visual.color}`,
                          cursor: "pointer",
                          display: "flex",
                          flexDirection: "column",
                          gap: 8,
                        }}
                      >
                        {chImg ? (
                          <img
                            src={chImg}
                            alt=""
                            style={{
                              width: "100%",
                              height: 72,
                              objectFit: "cover",
                              borderRadius: 9,
                              marginBottom: 2,
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: 9,
                              background: visual.bg,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <VisualIcon size={17} color={visual.color} />
                          </div>
                        )}
                        <div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 5,
                              fontSize: 9.5,
                              fontWeight: 700,
                              letterSpacing: "0.06em",
                              textTransform: "uppercase",
                              color: visual.color,
                              marginBottom: 3,
                            }}
                          >
                            {chImg && <VisualIcon size={11} color={visual.color} />}
                            {ch.number}
                          </div>
                          <h3
                            style={{
                              margin: 0,
                              fontFamily: fonts.serif,
                              fontSize: 15,
                              fontWeight: 700,
                              lineHeight: 1.25,
                              color: colors.textPrimary,
                            }}
                          >
                            {isFr ? ch.title : ch.titleEn}
                          </h3>
                          <p
                            style={{
                              margin: "4px 0 0",
                              fontSize: 11,
                              lineHeight: 1.4,
                              color: colors.textSecondary,
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                            }}
                          >
                            {isFr ? ch.summary : (ch.summaryEn || ch.summary)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {openedChapter && (() => {
              const visual = CATEGORY_VISUALS[openedChapter.category] || CATEGORY_VISUALS.coques;
              const VisualIcon = visual.Icon;
              const chImg = CHAPTER_IMAGE_KEY[openedChapter.id] && ASSET_MAP[CHAPTER_IMAGE_KEY[openedChapter.id]];
              const activeCallout = isFr ? openedChapter.callout : (openedChapter.calloutEn || openedChapter.callout);
              const activeTldr = isFr ? openedChapter.tldr : (openedChapter.tldrEn || openedChapter.tldr);
              const activeSections = isFr ? openedChapter.sections : (openedChapter.sectionsEn || openedChapter.sections);
              const calloutStyle = activeCallout ? getAlertPalette(activeCallout.type) : null;
              const tablesCount = activeSections.filter((s) => s.table).length;
              const catIdx = filteredChapters.findIndex((c) => c.id === openedChapter.id);

              const goRelative = (delta) => {
                const next = filteredChapters[catIdx + delta];
                if (next) {
                  setOpenChapter(next.id);
                  setChapterTab("essentiel");
                }
              };

              return (
                <div>
                  <button
                    onClick={() => setOpenChapter(null)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      background: "transparent",
                      border: "none",
                      color: colors.textSecondary,
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: "pointer",
                      marginBottom: 12,
                      padding: 0,
                    }}
                  >
                    <ArrowLeft size={14} /> {isFr ? "Retour au catalogue" : "Back to catalog"}
                  </button>

                  <div style={{ borderRadius: radii.md, overflow: "hidden", border: `1px solid ${colors.border}` }}>
                    {chImg && (
                      <img
                        src={chImg}
                        alt=""
                        style={{ width: "100%", height: 150, objectFit: "cover", display: "block" }}
                      />
                    )}
                    {/* Bandeau coloré par catégorie */}
                    <div
                      style={{
                        padding: "16px 16px 15px",
                        background: `${visual.band}, ${colors.surfaceElevated}`,
                      }}
                    >
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          fontSize: 10.5,
                          fontWeight: 700,
                          letterSpacing: "0.07em",
                          textTransform: "uppercase",
                          color: visual.color,
                          marginBottom: 8,
                        }}
                      >
                        <VisualIcon size={13} />
                        {openedChapter.number}
                      </div>
                      <h2
                        style={{
                          margin: "0 0 8px",
                          fontFamily: fonts.serif,
                          fontSize: 21,
                          fontWeight: 700,
                          lineHeight: 1.18,
                          color: colors.textPrimary,
                        }}
                      >
                        {isFr ? openedChapter.title : openedChapter.titleEn}
                      </h2>
                      <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5, color: colors.textSecondary }}>
                        {isFr ? openedChapter.summary : (openedChapter.summaryEn || openedChapter.summary)}
                      </p>
                    </div>

                    {/* Onglets */}
                    <div style={{ display: "flex", gap: 4, padding: "10px 12px 0", background: colors.surface }}>
                      {[
                        { id: "essentiel", label: isFr ? "Essentiel" : "Key points" },
                        { id: "sections", label: isFr ? "Sections" : "Sections" },
                        { id: "tableaux", label: `${isFr ? "Tableaux" : "Tables"}${tablesCount ? ` (${tablesCount})` : ""}`, disabled: tablesCount === 0 },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          disabled={tab.disabled}
                          onClick={() => setChapterTab(tab.id)}
                          style={{
                            padding: "9px 13px",
                            borderRadius: "9px 9px 0 0",
                            fontSize: 12,
                            fontWeight: 600,
                            color: chapterTab === tab.id ? colors.textPrimary : colors.textTertiary,
                            background: chapterTab === tab.id ? colors.background : "transparent",
                            border: chapterTab === tab.id ? `1px solid ${colors.border}` : "1px solid transparent",
                            borderBottom: "none",
                            opacity: tab.disabled ? 0.35 : 1,
                            cursor: tab.disabled ? "default" : "pointer",
                          }}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {/* Contenu de l'onglet */}
                    <div style={{ background: colors.background, padding: 16, borderTop: `1px solid ${colors.border}`, minHeight: 140 }}>
                      {chapterTab === "essentiel" && (
                        <>
                          <div
                            style={{
                              padding: 12,
                              borderRadius: 10,
                              background: colors.surface,
                              border: `1px solid ${colors.border}`,
                              marginBottom: 14,
                            }}
                          >
                            <div
                              style={{
                                fontSize: 10.5,
                                fontWeight: 700,
                                textTransform: "uppercase",
                                letterSpacing: "0.07em",
                                color: colors.accentLight,
                                marginBottom: 8,
                              }}
                            >
                              {isFr ? "L'essentiel en 10 secondes" : "Key Takeaways"}
                            </div>
                            <ul
                              style={{
                                margin: 0,
                                paddingLeft: 18,
                                display: "flex",
                                flexDirection: "column",
                                gap: 5,
                                fontSize: 13,
                                lineHeight: 1.45,
                                color: colors.textPrimary,
                              }}
                            >
                              {activeTldr.map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>

                          {activeCallout && calloutStyle && (
                            <div
                              style={{
                                padding: 12,
                                borderRadius: 10,
                                background: calloutStyle.bg,
                                border: `1px solid ${calloutStyle.border}`,
                                display: "flex",
                                gap: 10,
                                alignItems: "flex-start",
                              }}
                            >
                              <calloutStyle.Icon size={18} color={calloutStyle.color} style={{ flexShrink: 0, marginTop: 2 }} />
                              <div>
                                <div style={{ fontSize: 12, fontWeight: 700, color: calloutStyle.color, marginBottom: 4 }}>
                                  {activeCallout.title}
                                </div>
                                <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.45, color: colors.textPrimary }}>
                                  {activeCallout.text}
                                </p>
                              </div>
                            </div>
                          )}
                        </>
                      )}

                      {chapterTab === "sections" &&
                        activeSections.map((sec, sIdx) => (
                          <div key={sIdx} style={{ marginBottom: sIdx === activeSections.length - 1 ? 0 : 16 }}>
                            <h3 style={{ margin: "0 0 8px", fontSize: 13.5, fontWeight: 700, color: colors.accentLight }}>
                              {sec.heading}
                            </h3>

                            {sec.points && (
                              <ul
                                style={{
                                  margin: 0,
                                  paddingLeft: 18,
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: 6,
                                  fontSize: 13,
                                  lineHeight: 1.5,
                                  color: colors.textSecondary,
                                }}
                              >
                                {sec.points.map((pt, pIdx) => (
                                  <li key={pIdx}>{pt}</li>
                                ))}
                              </ul>
                            )}

                            {sec.table && (
                              <div style={{ overflowX: "auto", marginTop: 6 }}>
                                <table
                                  style={{
                                    width: "100%",
                                    borderCollapse: "collapse",
                                    fontSize: 12,
                                    background: colors.backgroundSecondary,
                                    borderRadius: 8,
                                    overflow: "hidden",
                                  }}
                                >
                                  <thead>
                                    <tr>
                                      {sec.table.headers.map((h, hIdx) => (
                                        <th
                                          key={hIdx}
                                          style={{
                                            textAlign: "left",
                                            padding: "8px 10px",
                                            borderBottom: `1px solid ${colors.border}`,
                                            color: colors.accentLight,
                                            fontWeight: 700,
                                            whiteSpace: "nowrap",
                                          }}
                                        >
                                          {h}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {sec.table.rows.map((row, rIdx) => (
                                      <tr key={rIdx}>
                                        {row.map((cell, cIdx) => (
                                          <td
                                            key={cIdx}
                                            style={{
                                              padding: "8px 10px",
                                              borderBottom: `1px solid rgba(68,65,58,0.45)`,
                                              color: cIdx === 0 ? colors.textPrimary : colors.textSecondary,
                                              fontWeight: cIdx === 0 ? 600 : 400,
                                              verticalAlign: "top",
                                              lineHeight: 1.4,
                                            }}
                                          >
                                            {cell}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        ))}

                      {chapterTab === "tableaux" &&
                        activeSections
                          .filter((s) => s.table)
                          .map((sec, sIdx, arr) => (
                            <div key={sIdx} style={{ marginBottom: sIdx === arr.length - 1 ? 0 : 16 }}>
                              <h3 style={{ margin: "0 0 8px", fontSize: 13.5, fontWeight: 700, color: colors.accentLight }}>
                                {sec.heading}
                              </h3>
                              <div style={{ overflowX: "auto" }}>
                                <table
                                  style={{
                                    width: "100%",
                                    borderCollapse: "collapse",
                                    fontSize: 12,
                                    background: colors.backgroundSecondary,
                                    borderRadius: 8,
                                    overflow: "hidden",
                                  }}
                                >
                                  <thead>
                                    <tr>
                                      {sec.table.headers.map((h, hIdx) => (
                                        <th
                                          key={hIdx}
                                          style={{
                                            textAlign: "left",
                                            padding: "8px 10px",
                                            borderBottom: `1px solid ${colors.border}`,
                                            color: colors.accentLight,
                                            fontWeight: 700,
                                            whiteSpace: "nowrap",
                                          }}
                                        >
                                          {h}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {sec.table.rows.map((row, rIdx) => (
                                      <tr key={rIdx}>
                                        {row.map((cell, cIdx) => (
                                          <td
                                            key={cIdx}
                                            style={{
                                              padding: "8px 10px",
                                              borderBottom: `1px solid rgba(68,65,58,0.45)`,
                                              color: cIdx === 0 ? colors.textPrimary : colors.textSecondary,
                                              fontWeight: cIdx === 0 ? 600 : 400,
                                              verticalAlign: "top",
                                              lineHeight: 1.4,
                                            }}
                                          >
                                            {cell}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          ))}
                    </div>

                    {/* Pagination précédent/suivant au sein de la catégorie filtrée */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "13px 16px",
                        borderTop: `1px solid ${colors.border}`,
                      }}
                    >
                      <button
                        onClick={() => goRelative(-1)}
                        disabled={catIdx <= 0}
                        style={{
                          background: "transparent",
                          border: "none",
                          color: colors.textSecondary,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: catIdx <= 0 ? "default" : "pointer",
                          opacity: catIdx <= 0 ? 0.3 : 1,
                        }}
                      >
                        ← {isFr ? "Précédent" : "Previous"}
                      </button>
                      <span style={{ fontSize: 11, color: colors.textTertiary }}>
                        {catIdx + 1} / {filteredChapters.length}
                      </span>
                      <button
                        onClick={() => goRelative(1)}
                        disabled={catIdx >= filteredChapters.length - 1}
                        style={{
                          background: "transparent",
                          border: "none",
                          color: colors.textSecondary,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: catIdx >= filteredChapters.length - 1 ? "default" : "pointer",
                          opacity: catIdx >= filteredChapters.length - 1 ? 0.3 : 1,
                        }}
                      >
                        {isFr ? "Suivant" : "Next"} →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}


            {/* Annexe C — Sources & Bibliographie */}
            <div
              style={{
                marginTop: 20,
                padding: 16,
                borderRadius: radii.md,
                background: colors.surfaceSecondary,
                border: `1px solid ${colors.border}`,
              }}
            >
              <h3
                style={{
                  margin: "0 0 8px",
                  fontFamily: fonts.serif,
                  fontSize: 18,
                  color: colors.accentLight,
                }}
              >
                {isFr
                  ? "Annexe C — Sources scientifiques & bibliographie"
                  : "Annex C — Scientific Sources & Bibliography"}
              </h3>
              <p style={{ margin: "0 0 10px", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.45 }}>
                {isFr ? ANNEX_C_SOURCES.lotWarning : (ANNEX_C_SOURCES.lotWarningEn || ANNEX_C_SOURCES.lotWarning)}
              </p>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: 18,
                  fontSize: 12,
                  color: colors.textSecondary,
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                }}
              >
                {ANNEX_C_SOURCES.references.map((ref, idx) => (
                  <li key={idx}>{ref}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* ================= ONGLET 2 : FICHES USINES (ANNEXES A & B) ================= */}
        {activeTab === "factories" && (
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              <button
                onClick={() => setFactoryBranch("heer")}
                style={{
                  flex: 1,
                  padding: "10px 12px",
                  borderRadius: radii.md,
                  border: `1px solid ${factoryBranch === "heer" ? colors.accent : colors.border}`,
                  background: factoryBranch === "heer" ? colors.accent : colors.surface,
                  color: factoryBranch === "heer" ? "#171714" : colors.textPrimary,
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                {isFr ? "Annexe A — Heer (5 usines)" : "Annex A — Heer (5 factories)"}
              </button>
              <button
                onClick={() => setFactoryBranch("luftwaffe")}
                style={{
                  flex: 1,
                  padding: "10px 12px",
                  borderRadius: radii.md,
                  border: `1px solid ${factoryBranch === "luftwaffe" ? colors.accent : colors.border}`,
                  background: factoryBranch === "luftwaffe" ? colors.accent : colors.surface,
                  color: factoryBranch === "luftwaffe" ? "#171714" : colors.textPrimary,
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                {isFr ? "Annexe B — Luftwaffe (5 variantes)" : "Annex B — Luftwaffe (5 variants)"}
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {(factoryBranch === "heer" ? ANNEX_A_HEER : ANNEX_B_LUFTWAFFE).map((card) => (
                <div
                  key={card.id}
                  style={{
                    borderRadius: radii.md,
                    background: colors.surface,
                    border: `1px solid ${colors.border}`,
                    padding: 16,
                  }}
                >
                  <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 12 }}>
                    <img
                      src={ASSET_MAP[card.assetKey]}
                      alt={card.style}
                      style={{
                        width: 68,
                        height: 68,
                        objectFit: "cover",
                        borderRadius: 10,
                        border: `1px solid ${colors.border}`,
                        background: "#111",
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                          color: colors.accentLight,
                        }}
                      >
                        {card.code} • {card.branch}
                      </span>
                      <h3
                        style={{
                          margin: "2px 0",
                          fontFamily: fonts.serif,
                          fontSize: 20,
                          color: colors.textPrimary,
                        }}
                      >
                        {card.style}
                      </h3>
                      <p style={{ margin: 0, fontSize: 12, color: colors.textSecondary }}>
                        {card.factory}
                      </p>
                    </div>
                  </div>

                  {/* L'œil de l'expert */}
                  <div
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: colors.surfaceElevated,
                      border: `1px solid ${colors.border}`,
                      marginBottom: 12,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.07em",
                        color: colors.accentLight,
                        marginBottom: 4,
                      }}
                    >
                      {isFr ? "L'œil de l'expert" : "Expert's Eye"}
                    </div>
                    <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: colors.textPrimary }}>
                      {isFr ? card.eye : (card.eyeEn || card.eye)}
                    </p>
                  </div>

                  {/* Tableau de spécifications */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {(isFr ? card.specs : (card.specsEn || card.specs)).map(([label, val], i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 12,
                          paddingTop: 6,
                          borderTop: `1px solid rgba(68,65,58,0.5)`,
                          fontSize: 12.5,
                        }}
                      >
                        <span style={{ color: colors.textSecondary, fontWeight: 600, minWidth: 130 }}>
                          {label}
                        </span>
                        <span style={{ color: colors.textPrimary, textAlign: "right", flex: 1 }}>
                          {val}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= ONGLET 3 : OUTILS TERRAIN ================= */}
        {activeTab === "tools" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {/* OUTIL 1 : CHECKLIST D'ACHAT (Ch. 11 & 13) */}
            <div
              style={{
                borderRadius: radii.md,
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                padding: 16,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div>
                  <h2 style={{ margin: 0, fontFamily: fonts.serif, fontSize: 21 }}>
                    {isFr ? "Checklist d'achat terrain (Ch. 11 & 13)" : "Field Buyer Checklist"}
                  </h2>
                  <p style={{ margin: "2px 0 0", fontSize: 12, color: colors.textSecondary }}>
                    {checkedCount} / {BUYER_CHECKLIST.length}{" "}
                    {isFr ? "points contrôlés (sauvegardé hors-ligne)" : "items checked (saved offline)"}
                  </p>
                </div>
                {checkedCount > 0 && (
                  <button
                    onClick={resetChecklist}
                    style={{
                      padding: "6px 10px",
                      borderRadius: 8,
                      background: colors.surfaceElevated,
                      border: `1px solid ${colors.border}`,
                      color: colors.textSecondary,
                      fontSize: 11,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                    }}
                  >
                    <RotateCcw size={12} /> {isFr ? "Effacer" : "Reset"}
                  </button>
                )}
              </div>

              {/* Barre de progression */}
              <div
                style={{
                  height: 6,
                  borderRadius: radii.pill,
                  background: colors.backgroundSecondary,
                  overflow: "hidden",
                  marginBottom: 14,
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${(checkedCount / BUYER_CHECKLIST.length) * 100}%`,
                    background: checkedCount === BUYER_CHECKLIST.length ? colors.success : colors.accent,
                    transition: "width 0.2s ease",
                  }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {BUYER_CHECKLIST.map((item) => {
                  const checked = !!checklist[item.id];
                  return (
                    <button
                      key={item.id}
                      onClick={() => toggleCheck(item.id)}
                      style={{
                        width: "100%",
                        textAlign: "left",
                        padding: "10px 12px",
                        borderRadius: 10,
                        background: checked ? colors.successBg : colors.backgroundSecondary,
                        border: `1px solid ${checked ? colors.successBorder : colors.border}`,
                        display: "flex",
                        gap: 10,
                        alignItems: "flex-start",
                        cursor: "pointer",
                      }}
                    >
                      <span style={{ color: checked ? colors.success : colors.textSecondary, marginTop: 2 }}>
                        {checked ? <CheckSquare size={17} /> : <Square size={17} />}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                          <span
                            style={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: colors.textPrimary,
                              textDecoration: checked ? "line-through" : "none",
                            }}
                          >
                            {isFr ? item.title : (item.titleEn || item.title)}
                          </span>
                          <span style={{ fontSize: 10.5, color: colors.accentLight, whiteSpace: "nowrap" }}>
                            {item.ch}
                          </span>
                        </div>
                        <p style={{ margin: "3px 0 0", fontSize: 12, color: colors.textSecondary, lineHeight: 1.4 }}>
                          {isFr ? item.desc : (item.descEn || item.desc)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* OUTIL 2 : TEST TONING (HEER JAUNI) VS KRIEGSMARINE */}
            <div
              style={{
                borderRadius: radii.md,
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                padding: 16,
              }}
            >
              <h2 style={{ margin: "0 0 4px", fontFamily: fonts.serif, fontSize: 21 }}>
                {isFr ? "Test : Vrai Kriegsmarine ou Heer jauni (Toning) ?" : "Test: Real KM or Toned Heer?"}
              </h2>
              <p style={{ margin: "0 0 14px", fontSize: 12, color: colors.textSecondary }}>
                {isFr
                  ? "Protocole croisé des Chapitres 4.3, 6.2, 6.3 et 12.2 (loupe x20 + UV 365 nm)."
                  : "Cross-check protocol from Chapters 4.3, 6.2, 6.3 & 12.2."}
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                <div>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>
                    Usine estampillée
                  </label>
                  <select
                    value={toningState.manufacturer}
                    onChange={(e) => setToningState((s) => ({ ...s, manufacturer: e.target.value }))}
                    style={{
                      width: "100%",
                      padding: 10,
                      borderRadius: 8,
                      background: colors.backgroundSecondary,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary,
                      fontSize: 13,
                    }}
                  >
                    <option value="ET">ET / ckl (Thale)</option>
                    <option value="EF">EF (Fulda)</option>
                    <option value="Q">Q (Quist, Esslingen)</option>
                    <option value="SE">SE / hkp (Lauter)</option>
                    <option value="NS">NS (Schwerte)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>
                    Modèle de coque
                  </label>
                  <select
                    value={toningState.model}
                    onChange={(e) => setToningState((s) => ({ ...s, model: e.target.value }))}
                    style={{
                      width: "100%",
                      padding: 10,
                      borderRadius: 8,
                      background: colors.backgroundSecondary,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary,
                      fontSize: 13,
                    }}
                  >
                    <option value="M35">M35</option>
                    <option value="M40">M40</option>
                    <option value="M42">M42</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>
                    Loupe x20 : grains argentés sous rayure ?
                  </label>
                  <select
                    value={toningState.silverSpecs}
                    onChange={(e) => setToningState((s) => ({ ...s, silverSpecs: e.target.value }))}
                    style={{
                      width: "100%",
                      padding: 10,
                      borderRadius: 8,
                      background: colors.backgroundSecondary,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary,
                      fontSize: 13,
                    }}
                  >
                    <option value="no">Non — or homogène dans la masse</option>
                    <option value="yes">Oui — paillettes argentées visibles</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>
                    Lampe UV 365 nm sur vernis
                  </label>
                  <select
                    value={toningState.uvGlow}
                    onChange={(e) => setToningState((s) => ({ ...s, uvGlow: e.target.value }))}
                    style={{
                      width: "100%",
                      padding: 10,
                      borderRadius: 8,
                      background: colors.backgroundSecondary,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary,
                      fontSize: 13,
                    }}
                  >
                    <option value="no">Inerte / olive terne (Zaponlack)</option>
                    <option value="yes">Flash bleu / blanc laiteux</option>
                  </select>
                </div>
              </div>

              {toningState.manufacturer === "Q" && (
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>
                    Graphisme observé sur Quist
                  </label>
                  <select
                    value={toningState.ridgeOrStyle}
                    onChange={(e) => setToningState((s) => ({ ...s, ridgeOrStyle: e.target.value }))}
                    style={{
                      width: "100%",
                      padding: 10,
                      borderRadius: 8,
                      background: colors.backgroundSecondary,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary,
                      fontSize: 13,
                    }}
                  >
                    <option value="standard">Style ET (avec liseré Ridge)</option>
                    <option value="bigfoot">Style « Big Foot » (tête plate / grosses serres)</option>
                  </select>
                </div>
              )}

              {(() => {
                const pal = getAlertPalette(toningResult.severity);
                return (
                  <div
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: pal.bg,
                      border: `1px solid ${pal.border}`,
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 700, color: pal.color, marginBottom: 4 }}>
                      {toningResult.verdict}
                    </div>
                    <p style={{ margin: 0, fontSize: 12.5, color: colors.textPrimary, lineHeight: 1.45 }}>
                      {toningResult.detail}
                    </p>
                  </div>
                );
              })()}
            </div>

            {/* OUTIL 3 : DÉCODEUR RBNr (Ch. 9.3 & 12.4) */}
            <div
              style={{
                borderRadius: radii.md,
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                padding: 16,
              }}
            >
              <h2 style={{ margin: "0 0 4px", fontFamily: fonts.serif, fontSize: 21 }}>
                {isFr ? "Décodeur RBNr — Jugulaires & Textiles (Ch. 9.3)" : "RBNr Decoder"}
              </h2>
              <p style={{ margin: "0 0 12px", fontSize: 12, color: colors.textSecondary }}>
                Format crypté introduit fin 1942 : <strong style={{ color: colors.accentLight }}>0/XXXX/YYYY</strong> (ex. 0/0390/0204).
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10, marginBottom: 12 }}>
                <input
                  type="text"
                  value={rbnrInput}
                  onChange={(e) => setRbnrInput(e.target.value)}
                  placeholder="Ex: 0/0390/0204"
                  style={{
                    padding: 11,
                    borderRadius: 8,
                    background: colors.backgroundSecondary,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary,
                    fontSize: 13.5,
                  }}
                />
                <input
                  type="number"
                  value={rbnrYear}
                  onChange={(e) => setRbnrYear(e.target.value)}
                  placeholder="Année (opt.)"
                  style={{
                    padding: 11,
                    borderRadius: 8,
                    background: colors.backgroundSecondary,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary,
                    fontSize: 13.5,
                  }}
                />
              </div>

              {rbnrResult && (() => {
                const pal = getAlertPalette(rbnrResult.severity);
                return (
                  <div
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: pal.bg,
                      border: `1px solid ${pal.border}`,
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 700, color: pal.color, marginBottom: 4 }}>
                      {rbnrResult.title}
                    </div>
                    <p style={{ margin: 0, fontSize: 12.5, color: colors.textPrimary, lineHeight: 1.45 }}>
                      {rbnrResult.message}
                    </p>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* ================= ONGLET 4 : QUIZ ŒIL DE L'EXPERT ================= */}
        {activeTab === "quiz" && (
          <div
            style={{
              borderRadius: radii.md,
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              padding: 18,
            }}
          >
            {!quizFinished ? (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: colors.accentLight, textTransform: "uppercase" }}>
                    Question {quizIndex + 1} / {EXPERT_QUIZ.length} • {currentQuestion.chapter}
                  </span>
                  <span style={{ fontSize: 12, color: colors.textSecondary }}>
                    Score : <strong style={{ color: colors.textPrimary }}>{quizScore}</strong>
                    {bestScore > 0 && ` (Record : ${bestScore}/${EXPERT_QUIZ.length})`}
                  </span>
                </div>

                {currentQuestion.assetKey && ASSET_MAP[currentQuestion.assetKey] && (
                  <div
                    style={{
                      marginBottom: 14,
                      borderRadius: 10,
                      overflow: "hidden",
                      background: colors.backgroundSecondary,
                      border: `1px solid ${colors.border}`,
                      height: 150,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 10,
                    }}
                  >
                    <img
                      src={ASSET_MAP[currentQuestion.assetKey]}
                      alt="Illustration expertise"
                      style={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain" }}
                    />
                  </div>
                )}

                <h2 style={{ margin: "0 0 14px", fontFamily: fonts.serif, fontSize: 21, lineHeight: 1.3 }}>
                  {isFr ? currentQuestion.question : (currentQuestion.questionEn || currentQuestion.question)}
                </h2>

                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {(isFr ? currentQuestion.options : (currentQuestion.optionsEn || currentQuestion.options)).map((opt, idx) => {
                    const isPicked = selectedOption === idx;
                    const isCorrect = idx === currentQuestion.correct;
                    let bg = colors.backgroundSecondary;
                    let border = colors.border;
                    if (selectedOption !== null) {
                      if (isCorrect) {
                        bg = colors.successBg;
                        border = colors.successBorder;
                      } else if (isPicked) {
                        bg = colors.errorBg;
                        border = colors.errorBorder;
                      }
                    }
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectOption(idx)}
                        style={{
                          textAlign: "left",
                          padding: "12px 14px",
                          borderRadius: 10,
                          background: bg,
                          border: `1px solid ${border}`,
                          color: colors.textPrimary,
                          fontSize: 13,
                          lineHeight: 1.4,
                          cursor: selectedOption === null ? "pointer" : "default",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 10,
                        }}
                      >
                        <span>{opt}</span>
                        {selectedOption !== null && isCorrect && (
                          <CheckCircle2 size={17} color={colors.success} style={{ flexShrink: 0 }} />
                        )}
                        {selectedOption !== null && isPicked && !isCorrect && (
                          <XCircle size={17} color={colors.error} style={{ flexShrink: 0 }} />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div style={{ marginTop: 14 }}>
                    <div
                      style={{
                        padding: 12,
                        borderRadius: 10,
                        background: colors.surfaceElevated,
                        border: `1px solid ${colors.border}`,
                        fontSize: 12.5,
                        lineHeight: 1.45,
                        color: colors.textPrimary,
                        marginBottom: 12,
                      }}
                    >
                      <strong style={{ color: colors.accentLight }}>
                        {isFr ? "Explication" : "Explanation"} ({currentQuestion.chapter}) :{" "}
                      </strong>
                      {isFr ? currentQuestion.explanation : (currentQuestion.explanationEn || currentQuestion.explanation)}
                    </div>
                    <button
                      onClick={handleNextQuestion}
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        borderRadius: radii.md,
                        background: colors.accent,
                        border: "none",
                        color: "#171714",
                        fontWeight: 700,
                        fontSize: 13.5,
                        cursor: "pointer",
                      }}
                    >
                      {quizIndex + 1 < EXPERT_QUIZ.length
                        ? isFr ? "Question suivante →" : "Next question →"
                        : isFr ? "Voir le bilan final" : "See final score"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "16px 8px" }}>
                <Sparkles size={32} color={colors.accentLight} style={{ margin: "0 auto 10px" }} />
                <h2 style={{ margin: "0 0 6px", fontFamily: fonts.serif, fontSize: 26 }}>
                  Score : {quizScore} / {EXPERT_QUIZ.length}
                </h2>
                <p style={{ margin: "0 0 18px", fontSize: 13.5, color: colors.textSecondary }}>
                  {quizScore >= 8
                    ? "Excellent œil d'expert : vous maîtrisez les matrices industrielles et les pièges forensiques."
                    : quizScore >= 5
                    ? "Bon socle technique : revoyez les chapitres 6, 7 et 12 pour déjouer les faux les plus pointus."
                    : "Parcourez les 15 chapitres et les Fiches Usines puis relancez le quiz."}
                </p>
                <button
                  onClick={restartQuiz}
                  style={{
                    padding: "12px 22px",
                    borderRadius: radii.md,
                    background: colors.accent,
                    border: "none",
                    color: "#171714",
                    fontWeight: 700,
                    fontSize: 13.5,
                    cursor: "pointer",
                  }}
                >
                  {isFr ? "Recommencer le quiz" : "Restart quiz"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <GlossaryModal
        isOpen={glossaryOpen}
        onClose={() => setGlossaryOpen(false)}
        onJumpToChapter={(chapterId) => {
          setActiveTab("chapters");
          setCategory("all");
          setQuery("");
          setOpenChapter(chapterId);
          setChapterTab("essentiel");
        }}
      />
    </div>
  );
};

export default Handbook;
