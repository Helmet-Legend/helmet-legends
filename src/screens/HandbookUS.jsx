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
import { COMPARATOR_ENABLED } from "../config/features";

import {
  ENCYCLOPEDIA_CATEGORIES_US,
  ENCYCLOPEDIA_CHAPTERS_US,
  ANNEX_A_US_SHELLS,
  ANNEX_B_US_LINERS,
  ANNEX_C_SOURCES_US,
  BUYER_CHECKLIST_US,
  EXPERT_QUIZ_US,
} from "../data/encyclopediaDataUS";

import {
  ENCYCLOPEDIA_CATEGORIES as ENCYCLOPEDIA_CATEGORIES_DE,
  ENCYCLOPEDIA_CHAPTERS as ENCYCLOPEDIA_CHAPTERS_DE,
  ANNEX_A_HEER,
  ANNEX_B_LUFTWAFFE,
  ANNEX_C_SOURCES as ANNEX_C_SOURCES_DE,
  BUYER_CHECKLIST as BUYER_CHECKLIST_DE,
  EXPERT_QUIZ as EXPERT_QUIZ_DE,
  decodeRBNr,
  evaluateToningVsKM,
} from "../data/encyclopediaData";

import {
  ENCYCLOPEDIA_CATEGORIES_FR,
  ENCYCLOPEDIA_CHAPTERS_FR,
  ANNEX_A_FR_SHELLS,
  ANNEX_B_FR_INSIGNIA,
  ANNEX_C_SOURCES_FR,
  BUYER_CHECKLIST_FR,
  EXPERT_QUIZ_FR,
} from "../data/encyclopediaDataFR";

import {
  ENCYCLOPEDIA_CATEGORIES_UK,
  ENCYCLOPEDIA_CHAPTERS_UK,
  ANNEX_A_UK_SHELLS,
  ANNEX_B_UK_DIVISIONS,
  ANNEX_C_SOURCES_UK,
  BUYER_CHECKLIST_UK,
  EXPERT_QUIZ_UK,
} from "../data/encyclopediaDataUK";

import {
  GLOSSARY_TERMS_DE,
  GLOSSARY_TERMS_US,
  GLOSSARY_TERMS_FR,
  GLOSSARY_TERMS_UK,
} from "../data/glossaryData";

// --- Images US (générées, macro neutres, aucun insigne/décalque) ---
import ch2HeatstampImg from "../assets/ch2-heatstamp-us-generated.png";
import ch3BailRimImg from "../assets/ch3-bail-rim-us-generated.png";
import ch4LinerDomeImg from "../assets/ch4-liner-dome-us-generated.png";
import ch5PaintCorkImg from "../assets/ch5-paint-cork-us-generated.png";
import ch6ChinstrapImg from "../assets/ch6-chinstrap-us-generated.png";
import ch8UnitMarkingsImg from "../assets/ch8-unit-markings-us-generated.png";
import quiz506thPirImg from "../assets/quiz-506th-pir-us-generated.png";
import quizMpHelmetImg from "../assets/quiz-mp-helmet-us-generated.png";
import annexDivisionsImg from "../assets/annex-divisions-us-generated.png";
import ch9ForensicLoupeImg from "../assets/ch9-forensic-loupe-us-generated.png";
import ch1M1917VsM1Img from "../assets/ch1-m1917-vs-m1-us-generated.png";
import ch7M2DbailImg from "../assets/ch7-m2-dbail-us-generated.png";
import ch10MitchellPatternImg from "../assets/ch10-mitchell-pattern-us-generated.png";
import quizChinstrapPortraitImg from "../assets/quiz-chinstrap-portrait-us-generated.png";

// --- Images Allemagne (déjà utilisées par le Manuel réel, mêmes fichiers) ---
import ch1CombatContextDeImg from "../assets/ch1-combat-context-de-generated.png";
import ch11BuyerGuideDeImg from "../assets/ch11-buyer-guide-de-generated.png";
import etKMContextImg from "../assets/et-km-decal-context.png";
import ch9ChinstrapDeImg from "../assets/ch9-chinstrap-de-generated.png";
import ch10CamoCoverDeImg from "../assets/ch10-camo-cover-de-generated.png";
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

// --- Images France (générées, macro neutres, aucun insigne/décalque) ---
import ch1M15VsM26Img from "../assets/ch1-m15-vs-m26-fr-generated.png";
import ch2SpacerSystemImg from "../assets/ch2-spacer-system-fr-generated.png";
import ch3MakerStampImg from "../assets/ch3-maker-stamp-fr-generated.png";
import ch5PaintStratigraphyImg from "../assets/ch5-paint-stratigraphy-fr-generated.png";
import ch4InsigniaAttributesImg from "../assets/ch4-insignia-attributes-fr-generated.png";
import ch6ForeignVariantsImg from "../assets/ch6-foreign-variants-fr-generated.png";
import ch7AuthenticationMarksImg from "../assets/ch7-authentication-marks-fr-generated.png";
import ch1Mk1Mk2Mk3UkImg from "../assets/ch1-mk1-mk2-mk3-uk-generated.png";
import ch2RankInsigniaUkImg from "../assets/ch2-rank-insignia-uk-generated.png";
import ch3rdInfantryUkImg from "../assets/ch3-3rd-infantry-uk-generated.png";
import quizLtColInsigniaUkImg from "../assets/quiz-ltcol-insignia-uk-generated.png";
import quizBlackFinishImg from "../assets/quiz-black-finish-fr-generated.png";
import annexBInfanterieImg from "../assets/annex-b-infanterie-fr-generated.png";
import annexBArtillerieImg from "../assets/annex-b-artillerie-fr-generated.png";
import annexBGenieImg from "../assets/annex-b-genie-fr-generated.png";
import annexBChasseursImg from "../assets/annex-b-chasseurs-fr-generated.png";
import annexBColonialesImg from "../assets/annex-b-coloniales-fr-generated.png";
import annexBAfriqueImg from "../assets/annex-b-afrique-fr-generated.png";
import annexBPompiersImg from "../assets/annex-b-pompiers-fr-generated.png";
import annexALuchaireImg from "../assets/annex-a-luchaire-fr-generated.png";
import annexAMccordImg from "../assets/annex-a-mccord-us-generated.png";
import annexABmbUkImg from "../assets/annex-a-bmb-uk-generated.png";

const US_ASSET_MAP = {
  quizChinstrapPortraitImg,
  ch2HeatstampImg,
  ch3BailRimImg,
  ch4LinerDomeImg,
  ch5PaintCorkImg,
  ch6ChinstrapImg,
  ch8UnitMarkingsImg,
  quiz506thPirImg,
  quizMpHelmetImg,
  annexDivisionsImg,
  ch9ForensicLoupeImg,
  ch1M1917VsM1Img,
  ch7M2DbailImg,
  ch10MitchellPatternImg,
  annexAMccordImg,
};

const US_CHAPTER_IMAGE_KEY = {
  "us-ch1": "ch1M1917VsM1Img",
  "us-ch2": "ch2HeatstampImg",
  "us-ch3": "ch3BailRimImg",
  "us-ch4": "ch4LinerDomeImg",
  "us-ch5": "ch5PaintCorkImg",
  "us-ch6": "ch6ChinstrapImg",
  "us-ch7": "ch7M2DbailImg",
  "us-ch8": "ch8UnitMarkingsImg",
  "us-ch9": "ch9ForensicLoupeImg",
  "us-ch10": "ch10MitchellPatternImg",
};

const DE_ASSET_MAP = {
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

const DE_CHAPTER_IMAGE_KEY = {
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

const FR_ASSET_MAP = {
  ch1M15VsM26Img,
  ch2SpacerSystemImg,
  ch3MakerStampImg,
  ch5PaintStratigraphyImg,
  ch4InsigniaAttributesImg,
  ch6ForeignVariantsImg,
  ch7AuthenticationMarksImg,
  quizBlackFinishImg,
  annexBInfanterieImg,
  annexBArtillerieImg,
  annexBGenieImg,
  annexBChasseursImg,
  annexBColonialesImg,
  annexBAfriqueImg,
  annexBPompiersImg,
  annexALuchaireImg,
};

const FR_CHAPTER_IMAGE_KEY = {
  "fr-ch1": "ch1M15VsM26Img",
  "fr-ch2": "ch2SpacerSystemImg",
  "fr-ch3": "ch3MakerStampImg",
  "fr-ch4": "ch4InsigniaAttributesImg",
  "fr-ch5": "ch5PaintStratigraphyImg",
  "fr-ch6": "ch6ForeignVariantsImg",
  "fr-ch7": "ch7AuthenticationMarksImg",
};

// Royaume-Uni : images réelles fournies progressivement par l'utilisateur
// (les illustrations des PDF sources sont explicitement signalées comme
// génériques/pédagogiques, pas des photos d'archive — on ne les reprend
// donc pas). Chapitres sans photo encore illustrés par l'icône de
// catégorie uniquement.
const UK_ASSET_MAP = {
  ch1Mk1Mk2Mk3UkImg,
  ch2RankInsigniaUkImg,
  ch3rdInfantryUkImg,
  quizLtColInsigniaUkImg,
  annexABmbUkImg,
};
const UK_CHAPTER_IMAGE_KEY = {
  "uk-ch1": "ch1Mk1Mk2Mk3UkImg",
  "uk-ch2": "ch2RankInsigniaUkImg",
  "uk-ch3": "ch3rdInfantryUkImg",
};

// Config par nation : rassemble toutes les données + libellés qui changent
// quand on bascule le chip "Allemagne / USA" (démo de l'Option A).
const NATIONS = {
  us: {
    flag: "🇺🇸",
    labelFr: "USA",
    labelEn: "USA",
    subtitleFr: "Casques US 1917–1975 • 11 Chapitres • Hors-ligne",
    subtitleEn: "US Helmets 1917–1975 • 11 Chapters • Offline",
    categories: ENCYCLOPEDIA_CATEGORIES_US,
    chapters: ENCYCLOPEDIA_CHAPTERS_US,
    assetMap: US_ASSET_MAP,
    chapterImageKey: US_CHAPTER_IMAGE_KEY,
    annexA: ANNEX_A_US_SHELLS,
    annexB: ANNEX_B_US_LINERS,
    annexABranchId: "shells",
    annexBBranchId: "liners",
    annexALabelFr: "Annexe A — Coques (McCord & Schlueter)",
    annexALabelEn: "Annex A — Shells (McCord & Schlueter)",
    annexBLabelFr: "Annexe B — Liners (5 fabricants)",
    annexBLabelEn: "Annex B — Liners (5 makers)",
    annexC: ANNEX_C_SOURCES_US,
    checklistTitleFr: "Checklist d'achat terrain (Annexe B)",
    checklistTitleEn: "Field Buyer Checklist",
    checklist: BUYER_CHECKLIST_US,
    quiz: EXPERT_QUIZ_US,
    glossary: GLOSSARY_TERMS_US,
    glossarySubtitleFr: "Casques US 1917–1975",
    glossarySubtitleEn: "US Helmets 1917–1975",
    hasComparator: false,
  },
  de: {
    flag: "🇩🇪",
    labelFr: "Allemagne",
    labelEn: "Germany",
    subtitleFr: "Encyclopédie 1934–1945 • 15 Chapitres • Hors-ligne",
    subtitleEn: "1934–1945 Encyclopedia • 15 Chapters • Offline",
    categories: ENCYCLOPEDIA_CATEGORIES_DE,
    chapters: ENCYCLOPEDIA_CHAPTERS_DE,
    assetMap: DE_ASSET_MAP,
    chapterImageKey: DE_CHAPTER_IMAGE_KEY,
    annexA: ANNEX_A_HEER,
    annexB: ANNEX_B_LUFTWAFFE,
    annexABranchId: "heer",
    annexBBranchId: "luftwaffe",
    annexALabelFr: "Annexe A — Heer (5 usines)",
    annexALabelEn: "Annex A — Heer (5 factories)",
    annexBLabelFr: "Annexe B — Luftwaffe (5 variantes)",
    annexBLabelEn: "Annex B — Luftwaffe (5 variants)",
    annexC: ANNEX_C_SOURCES_DE,
    checklistTitleFr: "Checklist d'achat terrain (Ch. 11 & 13)",
    checklistTitleEn: "Field Buyer Checklist",
    checklist: BUYER_CHECKLIST_DE,
    quiz: EXPERT_QUIZ_DE,
    glossary: GLOSSARY_TERMS_DE,
    glossarySubtitleFr: "Encyclopédie 1934–1945",
    glossarySubtitleEn: "1934–1945 Encyclopedia",
    hasComparator: true,
  },
  fr: {
    flag: "🇫🇷",
    labelFr: "France",
    labelEn: "France",
    subtitleFr: "Casques Adrian 1915–Après-guerre • 7 Chapitres • Hors-ligne",
    subtitleEn: "Adrian Helmets 1915–Postwar • 7 Chapters • Offline",
    categories: ENCYCLOPEDIA_CATEGORIES_FR,
    chapters: ENCYCLOPEDIA_CHAPTERS_FR,
    assetMap: FR_ASSET_MAP,
    chapterImageKey: FR_CHAPTER_IMAGE_KEY,
    annexA: ANNEX_A_FR_SHELLS,
    annexB: ANNEX_B_FR_INSIGNIA,
    annexABranchId: "shells",
    annexBBranchId: "insignia",
    annexALabelFr: "Annexe A — Fabricants de Coques",
    annexALabelEn: "Annex A — Shell Manufacturers",
    annexBLabelFr: "Annexe B — Insignes par Arme",
    annexBLabelEn: "Annex B — Branch Insignia",
    annexC: ANNEX_C_SOURCES_FR,
    checklistTitleFr: "Checklist d'achat terrain",
    checklistTitleEn: "Field Buyer Checklist",
    checklist: BUYER_CHECKLIST_FR,
    quiz: EXPERT_QUIZ_FR,
    glossary: GLOSSARY_TERMS_FR,
    glossarySubtitleFr: "Casques Adrian 1915–Après-guerre",
    glossarySubtitleEn: "Adrian Helmets 1915–Postwar",
    hasComparator: false,
  },
  uk: {
    flag: "🇬🇧",
    labelFr: "Royaume-Uni",
    labelEn: "United Kingdom",
    subtitleFr: "Casques Brodie 1939–1945 • 7 Chapitres • Hors-ligne",
    subtitleEn: "Brodie Helmets 1939–1945 • 7 Chapters • Offline",
    categories: ENCYCLOPEDIA_CATEGORIES_UK,
    chapters: ENCYCLOPEDIA_CHAPTERS_UK,
    assetMap: UK_ASSET_MAP,
    chapterImageKey: UK_CHAPTER_IMAGE_KEY,
    annexA: ANNEX_A_UK_SHELLS,
    annexB: ANNEX_B_UK_DIVISIONS,
    annexABranchId: "shells",
    annexBBranchId: "divisions",
    annexALabelFr: "Annexe A — Fabricants de Coques",
    annexALabelEn: "Annex A — Shell Manufacturers",
    annexBLabelFr: "Annexe B — Divisions & Helmet Flashes",
    annexBLabelEn: "Annex B — Divisions & Helmet Flashes",
    annexC: ANNEX_C_SOURCES_UK,
    checklistTitleFr: "Checklist d'achat terrain",
    checklistTitleEn: "Field Buyer Checklist",
    checklist: BUYER_CHECKLIST_UK,
    quiz: EXPERT_QUIZ_UK,
    glossary: GLOSSARY_TERMS_UK,
    glossarySubtitleFr: "Casques Brodie 1939–1945",
    glossarySubtitleEn: "Brodie Helmets 1939–1945",
    hasComparator: false,
  },
};

const CHECKLIST_STORAGE_KEY = "hl_encyclopedia_checklist_nation_preview";
const QUIZ_BEST_STORAGE_KEY = "hl_encyclopedia_quiz_best_nation_preview";
const SEARCH_HISTORY_STORAGE_KEY = "hl_handbook_nation_history_preview";
// Clés cloisonnées par nation (US/DE/FR/UK) : évite qu'une checklist, un
// meilleur score ou un historique de recherche se mélangent entre nations
// qui partagent parfois les mêmes identifiants d'item (ex. "aimant" existe
// à la fois côté US et FR).
const checklistKeyFor = (nationId) => `${CHECKLIST_STORAGE_KEY}_${nationId}`;
const quizBestKeyFor = (nationId) => `${QUIZ_BEST_STORAGE_KEY}_${nationId}`;
const searchHistoryKeyFor = (nationId) => `${SEARCH_HISTORY_STORAGE_KEY}_${nationId}`;
const loadChecklistFor = (nationId) => {
  try {
    const saved = localStorage.getItem(checklistKeyFor(nationId));
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};
const loadBestScoreFor = (nationId) => {
  try {
    const v = parseInt(localStorage.getItem(quizBestKeyFor(nationId)) || "0", 10);
    return Number.isNaN(v) ? 0 : v;
  } catch {
    return 0;
  }
};

// Code couleur + icône par catégorie — identique au Manuel réel, partagé
// par les deux nations (mêmes clés de catégorie : coques/insignes/
// equipement/forensique).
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
    return { bg: colors.errorBg, border: colors.errorBorder, color: colors.error, Icon: ShieldAlert };
  }
  if (type === "warning") {
    return { bg: colors.warningBg, border: colors.warningBorder, color: colors.warning, Icon: AlertTriangle };
  }
  if (type === "success") {
    return { bg: colors.successBg, border: colors.successBorder, color: colors.success, Icon: CheckCircle2 };
  }
  return { bg: colors.surfaceElevated, border: colors.border, color: colors.accentLight, Icon: Info };
}

// Outils Terrain spécifiques aux casques US (pas d'équivalent dans le
// moteur allemand decodeRBNr/evaluateToningVsKM).
function evaluateUSAuthenticity({ magnet, bails, seam, texture }) {
  if (magnet === "yes") {
    return { severity: "error", title: "⚠ Suspect — acier magnétique", message: "L'acier Hadfield authentique est strictement amagnétique. Une réaction à l'aimant évoque un Euroclone (ABL/KL) ou une coque non-US (Ch. 1 & 9)." };
  }
  if (bails === "fixed" && seam === "rear") {
    return { severity: "error", title: "⚠ Impossibilité industrielle", message: "Pontets fixes + jointure arrière ne peuvent pas coexister : les pontets fixes ont disparu un an avant l'introduction de la jointure arrière (nov. 1944) (Ch. 3)." };
  }
  if (texture === "sand") {
    return { severity: "warning", title: "⚠ Probable reconditionnement post-1945", message: "La texture au sable de silice remplace le liège à partir de la Corée (1951). Croisez avec les pontets/jonc et le liner avant de conclure (Ch. 5 & 9)." };
  }
  if (bails === "swivel" && seam === "rear") {
    return { severity: "success", title: "✓ Cohérent — fin de guerre probable (fin 1944–1945)", message: "Pontets mobiles + jointure arrière + liège organique : configuration cohérente avec la toute fin de la production WWII (Ch. 3)." };
  }
  return { severity: "success", title: "✓ Cohérent — configuration historiquement plausible", message: "Aucune incohérence détectée entre pontets, jonc et texture. Confirmez avec le Heat Stamp et le poinçon du liner (Ch. 2 & 4)." };
}

// Outil Terrain spécifique à la France : cohérence construction/cales.
function evaluateFRConstruction({ construction, cales }) {
  if (construction === "3pieces" && cales === "lames") {
    return { severity: "error", title: "⚠ Incohérence composite", message: "Une bombe M15 (3 pièces serties) avec des lames-ressorts acier (système M26) est une combinaison incohérente — suspecter un remontage de pièces dépareillées (Ch. 2 & 7)." };
  }
  if (construction === "monobloc" && cales === "alu") {
    return { severity: "error", title: "⚠ Incohérence composite", message: "Une coque monobloc M26 avec des bandes aluminium ondulé (système M15) est une combinaison incohérente — suspecter un remontage de pièces dépareillées (Ch. 2 & 7)." };
  }
  if (construction === "3pieces" && cales === "alu") {
    return { severity: "success", title: "✓ Cohérent — Adrian M15 (1915–1930)", message: "Jonction latérale sertie + bandes aluminium ondulé : configuration cohérente avec un Adrian M15 (Ch. 1 & 2)." };
  }
  return { severity: "success", title: "✓ Cohérent — Adrian M26 (1926–1940)", message: "Emboutissage monobloc + lames-ressorts acier : configuration cohérente avec un Adrian M26 (Ch. 1 & 2)." };
}

function decodeHeatStampLot(lotInput) {
  const n = parseInt(lotInput, 10);
  if (!n || n < 1) return null;
  if (n <= 150) return { period: "Juin 1941 – Mars 1942", config: "Fixed Bails, Front Seam (inox), liège fin" };
  if (n <= 400) return { period: "Avril – Décembre 1942", config: "Fixed Bails, Front Seam (inox), liège moyen" };
  if (n <= 680) return { period: "Janvier – Octobre 1943", config: "Fixed Bails (fin de série), transition boucles" };
  if (n <= 1080) return { period: "Novembre 1943 – Octobre 1944", config: "Swivel Bails, Front Seam, transition jugulaire" };
  return { period: "Novembre 1944 – Août 1945", config: "Swivel Bails, Rear Seam, jugulaire OD#7" };
}

const HandbookUS = ({ setScreen, lang }) => {
  const isFr = lang === "fr";
  // Nation initiale : suit la page d'accueil d'où l'on vient (Home → "de",
  // HomeUS → "us", écrite en sessionStorage juste avant la navigation),
  // repli sur "de" si l'écran est ouvert directement (ex. ?preview=handbookus).
  const [nation, setNation] = useState(() => {
    try {
      const entry = sessionStorage.getItem("hl_handbook_entry_nation");
      return entry === "us" || entry === "de" || entry === "fr" || entry === "uk" ? entry : "de";
    } catch {
      return "de";
    }
  }); // "us" | "de" — démo du sélecteur Option A
  const N = NATIONS[nation];

  const [activeTab, setActiveTab] = useState("chapters"); // chapters | factories | tools | quiz
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [openChapter, setOpenChapter] = useState(null);
  const [chapterTab, setChapterTab] = useState("essentiel");
  const [factoryBranch, setFactoryBranch] = useState(N.annexABranchId);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [searchHistory, setSearchHistory] = useState(() => loadSearchHistory(searchHistoryKeyFor(nation), 5));

  const [checklist, setChecklist] = useState(() => loadChecklistFor(nation));

  useEffect(() => {
    try {
      localStorage.setItem(checklistKeyFor(nation), JSON.stringify(checklist));
    } catch {
      // ignore storage errors
    }
  }, [checklist, nation]);

  // Outils US
  const [authState, setAuthState] = useState({ magnet: "no", bails: "fixed", seam: "front", texture: "cork" });
  const authResult = useMemo(() => evaluateUSAuthenticity(authState), [authState]);

  // Outil France
  const [frConstructionState, setFrConstructionState] = useState({ construction: "3pieces", cales: "alu" });
  const frConstructionResult = useMemo(() => evaluateFRConstruction(frConstructionState), [frConstructionState]);
  const [lotInput, setLotInput] = useState("");
  const lotResult = useMemo(() => decodeHeatStampLot(lotInput), [lotInput]);

  // Outils Allemagne
  const [rbnrInput, setRbnrInput] = useState("");
  const [rbnrYear, setRbnrYear] = useState("");
  const rbnrResult = useMemo(() => decodeRBNr(rbnrInput, rbnrYear), [rbnrInput, rbnrYear]);
  const [toningState, setToningState] = useState({
    manufacturer: "EF", model: "M40", silverSpecs: "no", ridgeOrStyle: "standard", uvGlow: "no",
  });
  const toningResult = useMemo(() => evaluateToningVsKM(toningState), [toningState]);

  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [bestScore, setBestScore] = useState(() => loadBestScoreFor(nation));

  const switchNation = (next) => {
    if (next === nation) return;
    setNation(next);
    setOpenChapter(null);
    setCategory("all");
    setQuery("");
    setFactoryBranch(NATIONS[next].annexABranchId);
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizScore(0);
    setQuizFinished(false);
    setChecklist(loadChecklistFor(next));
    setBestScore(loadBestScoreFor(next));
    setSearchHistory(loadSearchHistory(searchHistoryKeyFor(next), 5));
  };

  const filteredChapters = useMemo(
    () => scoreAndFilterChapters(N.chapters, query, category),
    [N.chapters, category, query]
  );
  const openedChapter = openChapter ? filteredChapters.find((c) => c.id === openChapter) : null;

  const checkedCount = Object.values(checklist).filter(Boolean).length;
  const toggleCheck = (id) => setChecklist((prev) => ({ ...prev, [id]: !prev[id] }));
  const resetChecklist = () => setChecklist({});

  const currentQuestion = N.quiz[quizIndex];
  const handleSelectOption = (idx) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    if (idx === currentQuestion.correct) setQuizScore((s) => s + 1);
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 < N.quiz.length) {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
      if (quizScore > bestScore) {
        setBestScore(quizScore);
        try {
          localStorage.setItem(quizBestKeyFor(nation), String(quizScore));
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
                {isFr ? N.subtitleFr : N.subtitleEn}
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
            {N.hasComparator && COMPARATOR_ENABLED && (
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
            )}
          </div>

          {/* SÉLECTEUR DE NATION — Option A */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            {Object.entries(NATIONS).map(([id, cfg]) => {
              const active = nation === id;
              return (
                <button
                  key={id}
                  onClick={() => switchNation(id)}
                  style={{
                    flex: "1 1 45%",
                    minWidth: 120,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    padding: "9px 10px",
                    borderRadius: radii.md,
                    border: `1px solid ${active ? colors.accent : colors.border}`,
                    background: active ? colors.accent : colors.surface,
                    color: active ? "#171714" : colors.textSecondary,
                    fontSize: 12.5,
                    fontWeight: active ? 700 : 600,
                    cursor: "pointer",
                  }}
                >
                  <span style={{ fontSize: 14 }}>{cfg.flag}</span>
                  {isFr ? cfg.labelFr : cfg.labelEn}
                </button>
              );
            })}
          </div>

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

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "16px 16px 32px" }}>
        {/* ================= ONGLET 1 : ENCYCLOPÉDIE ================= */}
        {activeTab === "chapters" && (
          <div>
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
                onKeyDown={(e) => { if (e.key === "Enter" && query.trim()) setSearchHistory(saveSearchHistory(searchHistoryKeyFor(nation), query, 5)); }}
                placeholder={isFr ? "Rechercher dans ce chapitre..." : "Search this manual..."}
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

            {searchHistory.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, overflowX: "auto", paddingBottom: 8, marginBottom: 4 }}>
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
                    try { localStorage.removeItem(searchHistoryKeyFor(nation)); } catch { /* ignore */ }
                  }}
                  style={{ padding: "4px 8px", background: "transparent", border: "none", color: colors.textTertiary, fontSize: 11, whiteSpace: "nowrap", cursor: "pointer" }}
                >
                  {isFr ? "Effacer" : "Clear"}
                </button>
              </div>
            )}

            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 8, marginBottom: 14 }}>
              {N.categories.map((cat) => {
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
                {filteredChapters.length === 0 && (
                  <div style={{ padding: 24, textAlign: "center", borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, color: colors.textSecondary, fontSize: 13 }}>
                    {isFr ? "Aucun chapitre ne correspond à cette recherche." : "No chapter matches this search."}
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {filteredChapters.map((ch) => {
                    const visual = CATEGORY_VISUALS[ch.category] || CATEGORY_VISUALS.coques;
                    const VisualIcon = visual.Icon;
                    const chImg = N.chapterImageKey[ch.id] && N.assetMap[N.chapterImageKey[ch.id]];
                    return (
                      <button
                        key={ch.id}
                        onClick={() => { setOpenChapter(ch.id); setChapterTab("essentiel"); }}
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
                          <img src={chImg} alt="" style={{ width: "100%", height: 72, objectFit: "cover", borderRadius: 9, marginBottom: 2 }} />
                        ) : (
                          <div style={{ width: 34, height: 34, borderRadius: 9, background: visual.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <VisualIcon size={17} color={visual.color} />
                          </div>
                        )}
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 9.5, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: visual.color, marginBottom: 3 }}>
                            {chImg && <VisualIcon size={11} color={visual.color} />}
                            {ch.number}
                          </div>
                          <h3 style={{ margin: 0, fontFamily: fonts.serif, fontSize: 15, fontWeight: 700, lineHeight: 1.25, color: colors.textPrimary }}>
                            {isFr ? ch.title : ch.titleEn}
                          </h3>
                          <p style={{ margin: "4px 0 0", fontSize: 11, lineHeight: 1.4, color: colors.textSecondary, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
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
              const chImg = N.chapterImageKey[openedChapter.id] && N.assetMap[N.chapterImageKey[openedChapter.id]];
              const activeCallout = isFr ? openedChapter.callout : (openedChapter.calloutEn || openedChapter.callout);
              const activeTldr = isFr ? openedChapter.tldr : (openedChapter.tldrEn || openedChapter.tldr);
              const activeSections = isFr ? openedChapter.sections : (openedChapter.sectionsEn || openedChapter.sections);
              const calloutStyle = activeCallout ? getAlertPalette(activeCallout.type) : null;
              const tablesCount = activeSections.filter((s) => s.table).length;
              const catIdx = filteredChapters.findIndex((c) => c.id === openedChapter.id);

              const goRelative = (delta) => {
                const next = filteredChapters[catIdx + delta];
                if (next) { setOpenChapter(next.id); setChapterTab("essentiel"); }
              };

              return (
                <div>
                  <button
                    onClick={() => setOpenChapter(null)}
                    style={{ display: "flex", alignItems: "center", gap: 6, background: "transparent", border: "none", color: colors.textSecondary, fontSize: 12.5, fontWeight: 600, cursor: "pointer", marginBottom: 12, padding: 0 }}
                  >
                    <ArrowLeft size={14} /> {isFr ? "Retour au catalogue" : "Back to catalog"}
                  </button>

                  <div style={{ borderRadius: radii.md, overflow: "hidden", border: `1px solid ${colors.border}` }}>
                    {chImg && <img src={chImg} alt="" style={{ width: "100%", height: 150, objectFit: "cover", display: "block" }} />}
                    <div style={{ padding: "16px 16px 15px", background: `${visual.band}, ${colors.surfaceElevated}` }}>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: visual.color, marginBottom: 8 }}>
                        <VisualIcon size={13} />
                        {openedChapter.number}
                      </div>
                      <h2 style={{ margin: "0 0 8px", fontFamily: fonts.serif, fontSize: 21, fontWeight: 700, lineHeight: 1.18, color: colors.textPrimary }}>
                        {isFr ? openedChapter.title : openedChapter.titleEn}
                      </h2>
                      <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5, color: colors.textSecondary }}>
                        {isFr ? openedChapter.summary : (openedChapter.summaryEn || openedChapter.summary)}
                      </p>
                    </div>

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

                    <div style={{ background: colors.background, padding: 16, borderTop: `1px solid ${colors.border}`, minHeight: 140 }}>
                      {chapterTab === "essentiel" && (
                        <>
                          <div style={{ padding: 12, borderRadius: 10, background: colors.surface, border: `1px solid ${colors.border}`, marginBottom: 14 }}>
                            <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: colors.accentLight, marginBottom: 8 }}>
                              {isFr ? "L'essentiel en 10 secondes" : "Key Takeaways"}
                            </div>
                            <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 5, fontSize: 13, lineHeight: 1.45, color: colors.textPrimary }}>
                              {activeTldr.map((item, idx) => (<li key={idx}>{item}</li>))}
                            </ul>
                          </div>

                          {activeCallout && calloutStyle && (
                            <div style={{ padding: 12, borderRadius: 10, background: calloutStyle.bg, border: `1px solid ${calloutStyle.border}`, display: "flex", gap: 10, alignItems: "flex-start" }}>
                              <calloutStyle.Icon size={18} color={calloutStyle.color} style={{ flexShrink: 0, marginTop: 2 }} />
                              <div>
                                <div style={{ fontSize: 12, fontWeight: 700, color: calloutStyle.color, marginBottom: 4 }}>{activeCallout.title}</div>
                                <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.45, color: colors.textPrimary }}>{activeCallout.text}</p>
                              </div>
                            </div>
                          )}
                        </>
                      )}

                      {chapterTab === "sections" &&
                        activeSections.map((sec, sIdx) => (
                          <div key={sIdx} style={{ marginBottom: sIdx === activeSections.length - 1 ? 0 : 16 }}>
                            <h3 style={{ margin: "0 0 8px", fontSize: 13.5, fontWeight: 700, color: colors.accentLight }}>{sec.heading}</h3>
                            {sec.points && (
                              <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 10, fontSize: 13, lineHeight: 1.5, color: colors.textSecondary }}>
                                {sec.points.map((pt, pIdx) => {
                                  const sepIdx = pt.indexOf(" : ");
                                  const hasLabel = sepIdx > -1 && sepIdx <= 70;
                                  const label = hasLabel ? pt.slice(0, sepIdx) : null;
                                  const rest = hasLabel ? pt.slice(sepIdx + 3) : pt;
                                  return (
                                    <li
                                      key={pIdx}
                                      style={{
                                        display: "flex",
                                        gap: 8,
                                        paddingBottom: pIdx === sec.points.length - 1 ? 0 : 10,
                                        borderBottom: pIdx === sec.points.length - 1 ? "none" : `1px solid rgba(68,65,58,0.3)`,
                                      }}
                                    >
                                      <span style={{ color: colors.accentLight, flexShrink: 0, marginTop: 1 }}>•</span>
                                      <span>
                                        {hasLabel && (
                                          <span style={{ color: colors.textPrimary, fontWeight: 700 }}>{label} : </span>
                                        )}
                                        {rest}
                                      </span>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                            {sec.table && (
                              <div style={{ overflowX: "auto", marginTop: 6 }}>
                                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, background: colors.backgroundSecondary, borderRadius: 8, overflow: "hidden" }}>
                                  <thead>
                                    <tr>
                                      {sec.table.headers.map((h, hIdx) => (
                                        <th key={hIdx} style={{ textAlign: "left", padding: "8px 10px", borderBottom: `1px solid ${colors.border}`, color: colors.accentLight, fontWeight: 700, whiteSpace: "nowrap" }}>{h}</th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {sec.table.rows.map((row, rIdx) => (
                                      <tr key={rIdx}>
                                        {row.map((cell, cIdx) => (
                                          <td key={cIdx} style={{ padding: "8px 10px", borderBottom: `1px solid rgba(68,65,58,0.45)`, color: cIdx === 0 ? colors.textPrimary : colors.textSecondary, fontWeight: cIdx === 0 ? 600 : 400, verticalAlign: "top", lineHeight: 1.4 }}>{cell}</td>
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
                        activeSections.filter((s) => s.table).map((sec, sIdx, arr) => (
                          <div key={sIdx} style={{ marginBottom: sIdx === arr.length - 1 ? 0 : 16 }}>
                            <h3 style={{ margin: "0 0 8px", fontSize: 13.5, fontWeight: 700, color: colors.accentLight }}>{sec.heading}</h3>
                            <div style={{ overflowX: "auto" }}>
                              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, background: colors.backgroundSecondary, borderRadius: 8, overflow: "hidden" }}>
                                <thead>
                                  <tr>
                                    {sec.table.headers.map((h, hIdx) => (
                                      <th key={hIdx} style={{ textAlign: "left", padding: "8px 10px", borderBottom: `1px solid ${colors.border}`, color: colors.accentLight, fontWeight: 700, whiteSpace: "nowrap" }}>{h}</th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {sec.table.rows.map((row, rIdx) => (
                                    <tr key={rIdx}>
                                      {row.map((cell, cIdx) => (
                                        <td key={cIdx} style={{ padding: "8px 10px", borderBottom: `1px solid rgba(68,65,58,0.45)`, color: cIdx === 0 ? colors.textPrimary : colors.textSecondary, fontWeight: cIdx === 0 ? 600 : 400, verticalAlign: "top", lineHeight: 1.4 }}>{cell}</td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        ))}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 16px", borderTop: `1px solid ${colors.border}` }}>
                      <button onClick={() => goRelative(-1)} disabled={catIdx <= 0} style={{ background: "transparent", border: "none", color: colors.textSecondary, fontSize: 12, fontWeight: 600, cursor: catIdx <= 0 ? "default" : "pointer", opacity: catIdx <= 0 ? 0.3 : 1 }}>
                        ← {isFr ? "Précédent" : "Previous"}
                      </button>
                      <span style={{ fontSize: 11, color: colors.textTertiary }}>{catIdx + 1} / {filteredChapters.length}</span>
                      <button onClick={() => goRelative(1)} disabled={catIdx >= filteredChapters.length - 1} style={{ background: "transparent", border: "none", color: colors.textSecondary, fontSize: 12, fontWeight: 600, cursor: catIdx >= filteredChapters.length - 1 ? "default" : "pointer", opacity: catIdx >= filteredChapters.length - 1 ? 0.3 : 1 }}>
                        {isFr ? "Suivant" : "Next"} →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}

            <div style={{ marginTop: 20, padding: 16, borderRadius: radii.md, background: colors.surfaceSecondary, border: `1px solid ${colors.border}` }}>
              <h3 style={{ margin: "0 0 8px", fontFamily: fonts.serif, fontSize: 18, color: colors.accentLight }}>
                {isFr ? "Annexe C — Sources scientifiques & bibliographie" : "Annex C — Scientific Sources & Bibliography"}
              </h3>
              <p style={{ margin: "0 0 10px", fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.45 }}>
                {isFr ? N.annexC.lotWarning : (N.annexC.lotWarningEn || N.annexC.lotWarning)}
              </p>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: colors.textSecondary, display: "flex", flexDirection: "column", gap: 4 }}>
                {N.annexC.references.map((ref, idx) => (<li key={idx}>{ref}</li>))}
              </ul>
            </div>
          </div>
        )}

        {/* ================= ONGLET 2 : FICHES USINES ================= */}
        {activeTab === "factories" && (
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              <button
                onClick={() => setFactoryBranch(N.annexABranchId)}
                style={{
                  flex: 1, padding: "10px 12px", borderRadius: radii.md,
                  border: `1px solid ${factoryBranch === N.annexABranchId ? colors.accent : colors.border}`,
                  background: factoryBranch === N.annexABranchId ? colors.accent : colors.surface,
                  color: factoryBranch === N.annexABranchId ? "#171714" : colors.textPrimary,
                  fontWeight: 700, fontSize: 13, cursor: "pointer",
                }}
              >
                {isFr ? N.annexALabelFr : N.annexALabelEn}
              </button>
              <button
                onClick={() => setFactoryBranch(N.annexBBranchId)}
                style={{
                  flex: 1, padding: "10px 12px", borderRadius: radii.md,
                  border: `1px solid ${factoryBranch === N.annexBBranchId ? colors.accent : colors.border}`,
                  background: factoryBranch === N.annexBBranchId ? colors.accent : colors.surface,
                  color: factoryBranch === N.annexBBranchId ? "#171714" : colors.textPrimary,
                  fontWeight: 700, fontSize: 13, cursor: "pointer",
                }}
              >
                {isFr ? N.annexBLabelFr : N.annexBLabelEn}
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {(factoryBranch === N.annexABranchId ? N.annexA : N.annexB).map((card) => {
                const img = card.assetKey && N.assetMap[card.assetKey];
                return (
                  <div key={card.id} style={{ borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, padding: 16 }}>
                    <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 12 }}>
                      {img ? (
                        <img src={img} alt={card.style} style={{ width: 68, height: 68, objectFit: "cover", borderRadius: 10, border: `1px solid ${colors.border}`, background: "#111", flexShrink: 0 }} />
                      ) : (
                        <div style={{ width: 68, height: 68, borderRadius: 10, border: `1px solid ${colors.border}`, background: colors.surfaceElevated, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Layers size={26} color={colors.accentLight} />
                        </div>
                      )}
                      <div style={{ flex: 1 }}>
                        <span style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: colors.accentLight }}>
                          {card.code} • {card.branch}
                        </span>
                        <h3 style={{ margin: "2px 0", fontFamily: fonts.serif, fontSize: 20, color: colors.textPrimary }}>{card.style}</h3>
                        <p style={{ margin: 0, fontSize: 12, color: colors.textSecondary }}>{card.factory}</p>
                      </div>
                    </div>

                    <div style={{ padding: 12, borderRadius: 10, background: colors.surfaceElevated, border: `1px solid ${colors.border}`, marginBottom: 12 }}>
                      <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: colors.accentLight, marginBottom: 4 }}>
                        {isFr ? "L'œil de l'expert" : "Expert's Eye"}
                      </div>
                      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: colors.textPrimary }}>
                        {isFr ? card.eye : (card.eyeEn || card.eye)}
                      </p>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {(isFr ? card.specs : (card.specsEn || card.specs)).map(([label, val], i) => (
                        <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingTop: 6, borderTop: `1px solid rgba(68,65,58,0.5)`, fontSize: 12.5 }}>
                          <span style={{ color: colors.textSecondary, fontWeight: 600, minWidth: 130 }}>{label}</span>
                          <span style={{ color: colors.textPrimary, textAlign: "right", flex: 1 }}>{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= ONGLET 3 : OUTILS TERRAIN ================= */}
        {activeTab === "tools" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div>
                  <h2 style={{ margin: 0, fontFamily: fonts.serif, fontSize: 21 }}>
                    {isFr ? N.checklistTitleFr : N.checklistTitleEn}
                  </h2>
                  <p style={{ margin: "2px 0 0", fontSize: 12, color: colors.textSecondary }}>
                    {checkedCount} / {N.checklist.length}{" "}
                    {isFr ? "points contrôlés (sauvegardé hors-ligne)" : "items checked (saved offline)"}
                  </p>
                </div>
                {checkedCount > 0 && (
                  <button onClick={resetChecklist} style={{ padding: "6px 10px", borderRadius: 8, background: colors.surfaceElevated, border: `1px solid ${colors.border}`, color: colors.textSecondary, fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
                    <RotateCcw size={12} /> {isFr ? "Effacer" : "Reset"}
                  </button>
                )}
              </div>

              <div style={{ height: 6, borderRadius: radii.pill, background: colors.backgroundSecondary, overflow: "hidden", marginBottom: 14 }}>
                <div style={{ height: "100%", width: `${(checkedCount / N.checklist.length) * 100}%`, background: checkedCount === N.checklist.length ? colors.success : colors.accent, transition: "width 0.2s ease" }} />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {N.checklist.map((item) => {
                  const checked = !!checklist[item.id];
                  return (
                    <button key={item.id} onClick={() => toggleCheck(item.id)} style={{ width: "100%", textAlign: "left", padding: "10px 12px", borderRadius: 10, background: checked ? colors.successBg : colors.backgroundSecondary, border: `1px solid ${checked ? colors.successBorder : colors.border}`, display: "flex", gap: 10, alignItems: "flex-start", cursor: "pointer" }}>
                      <span style={{ color: checked ? colors.success : colors.textSecondary, marginTop: 2 }}>
                        {checked ? <CheckSquare size={17} /> : <Square size={17} />}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: colors.textPrimary, textDecoration: checked ? "line-through" : "none" }}>
                            {isFr ? item.title : (item.titleEn || item.title)}
                          </span>
                          <span style={{ fontSize: 10.5, color: colors.accentLight, whiteSpace: "nowrap" }}>{item.ch}</span>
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

            {nation === "us" ? (
              <>
                <div style={{ borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, padding: 16 }}>
                  <h2 style={{ margin: "0 0 4px", fontFamily: fonts.serif, fontSize: 21 }}>
                    {isFr ? "Test : Coque M1 authentique ou Euroclone/post-45 ?" : "Test: Authentic M1 or Euroclone/post-45?"}
                  </h2>
                  <p style={{ margin: "0 0 14px", fontSize: 12, color: colors.textSecondary }}>
                    {isFr ? "Protocole croisé des Chapitres 1, 3, 5 et 9 (test de l'aimant + pontets/jonc + texture)." : "Cross-check protocol from Chapters 1, 3, 5 & 9."}
                  </p>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Test de l'aimant sur le dôme</label>
                      <select value={authState.magnet} onChange={(e) => setAuthState((s) => ({ ...s, magnet: e.target.value }))} style={{ width: "100%", padding: 10, borderRadius: 8, background: colors.backgroundSecondary, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 13 }}>
                        <option value="no">Non — strictement amagnétique</option>
                        <option value="yes">Oui — l'aimant adhère</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Pontets observés</label>
                      <select value={authState.bails} onChange={(e) => setAuthState((s) => ({ ...s, bails: e.target.value }))} style={{ width: "100%", padding: 10, borderRadius: 8, background: colors.backgroundSecondary, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 13 }}>
                        <option value="fixed">Fixes (Fixed Bails)</option>
                        <option value="swivel">Mobiles (Swivel Bails)</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Jointure du jonc</label>
                      <select value={authState.seam} onChange={(e) => setAuthState((s) => ({ ...s, seam: e.target.value }))} style={{ width: "100%", padding: 10, borderRadius: 8, background: colors.backgroundSecondary, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 13 }}>
                        <option value="front">Avant (Front Seam)</option>
                        <option value="rear">Arrière (Rear Seam)</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Texture sous la peinture OD</label>
                      <select value={authState.texture} onChange={(e) => setAuthState((s) => ({ ...s, texture: e.target.value }))} style={{ width: "100%", padding: 10, borderRadius: 8, background: colors.backgroundSecondary, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 13 }}>
                        <option value="cork">Liège organique, grains irréguliers</option>
                        <option value="sand">Sable de silice, grains durs</option>
                      </select>
                    </div>
                  </div>

                  {(() => {
                    const pal = getAlertPalette(authResult.severity);
                    return (
                      <div style={{ padding: 12, borderRadius: 10, background: pal.bg, border: `1px solid ${pal.border}` }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: pal.color, marginBottom: 4 }}>{authResult.title}</div>
                        <p style={{ margin: 0, fontSize: 12.5, color: colors.textPrimary, lineHeight: 1.45 }}>{authResult.message}</p>
                      </div>
                    );
                  })()}
                </div>

                <div style={{ borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, padding: 16 }}>
                  <h2 style={{ margin: "0 0 4px", fontFamily: fonts.serif, fontSize: 21 }}>
                    {isFr ? "Lecteur de Heat Stamp — McCord (Ch. 3.3)" : "Heat Stamp Reader — McCord (Ch. 3.3)"}
                  </h2>
                  <p style={{ margin: "0 0 12px", fontSize: 12, color: colors.textSecondary }}>
                    {isFr ? "Entrez le numéro de lot relevé sous la visière avant pour estimer la période de production." : "Enter the lot number read under the front brim to estimate the production period."}
                  </p>

                  <input
                    type="number"
                    value={lotInput}
                    onChange={(e) => setLotInput(e.target.value)}
                    placeholder="Ex : 720"
                    style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 8, background: colors.backgroundSecondary, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 13.5, marginBottom: 12 }}
                  />

                  <div style={{ padding: 12, borderRadius: 10, background: colors.surfaceElevated, border: `1px solid ${colors.border}` }}>
                    {lotResult ? (
                      <>
                        <div style={{ fontSize: 13, fontWeight: 700, color: colors.accentLight, marginBottom: 4 }}>{lotResult.period}</div>
                        <p style={{ margin: 0, fontSize: 12.5, color: colors.textPrimary, lineHeight: 1.45 }}>
                          {isFr ? "Configuration attendue : " : "Expected configuration: "}{lotResult.config}.
                        </p>
                      </>
                    ) : (
                      <p style={{ margin: 0, fontSize: 12.5, color: colors.textTertiary }}>
                        {isFr ? "Entrez un numéro de lot McCord pour voir la période estimée." : "Enter a McCord lot number to see the estimated period."}
                      </p>
                    )}
                  </div>
                </div>
              </>
            ) : nation === "fr" ? (
              <>
                <div style={{ borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, padding: 16 }}>
                  <h2 style={{ margin: "0 0 4px", fontFamily: fonts.serif, fontSize: 21 }}>
                    {isFr ? "Test : Cohérence Construction / Cales (M15 ou M26 ?)" : "Test: Construction / Spacer Consistency (M15 or M26?)"}
                  </h2>
                  <p style={{ margin: "0 0 14px", fontSize: 12, color: colors.textSecondary }}>
                    {isFr ? "Protocole croisé des Chapitres 1, 2 et 7 (géométrie de la coque + système de cales/ressorts)." : "Cross-check protocol from Chapters 1, 2 & 7."}
                  </p>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Construction de la coque</label>
                      <select value={frConstructionState.construction} onChange={(e) => setFrConstructionState((s) => ({ ...s, construction: e.target.value }))} style={{ width: "100%", padding: 10, borderRadius: 8, background: colors.backgroundSecondary, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 13 }}>
                        <option value="3pieces">3 pièces serties (jonction visible)</option>
                        <option value="monobloc">Monobloc (aucune jonction)</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Système de cales/ressorts</label>
                      <select value={frConstructionState.cales} onChange={(e) => setFrConstructionState((s) => ({ ...s, cales: e.target.value }))} style={{ width: "100%", padding: 10, borderRadius: 8, background: colors.backgroundSecondary, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 13 }}>
                        <option value="alu">4 bandes aluminium ondulé</option>
                        <option value="lames">4 lames-ressorts acier</option>
                      </select>
                    </div>
                  </div>

                  {(() => {
                    const pal = getAlertPalette(frConstructionResult.severity);
                    return (
                      <div style={{ padding: 12, borderRadius: 10, background: pal.bg, border: `1px solid ${pal.border}` }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: pal.color, marginBottom: 4 }}>{frConstructionResult.title}</div>
                        <p style={{ margin: 0, fontSize: 12.5, color: colors.textPrimary, lineHeight: 1.45 }}>{frConstructionResult.message}</p>
                      </div>
                    );
                  })()}
                </div>
              </>
            ) : (
              <>
                <div style={{ borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, padding: 16 }}>
                  <h2 style={{ margin: "0 0 4px", fontFamily: fonts.serif, fontSize: 21 }}>
                    {isFr ? "Test : Vrai Kriegsmarine ou Heer jauni (Toning) ?" : "Test: Real KM or Toned Heer?"}
                  </h2>
                  <p style={{ margin: "0 0 14px", fontSize: 12, color: colors.textSecondary }}>
                    {isFr ? "Protocole croisé des Chapitres 4.3, 6.2, 6.3 et 12.2 (loupe x20 + UV 365 nm)." : "Cross-check protocol from Chapters 4.3, 6.2, 6.3 & 12.2."}
                  </p>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Usine estampillée</label>
                      <select value={toningState.manufacturer} onChange={(e) => setToningState((s) => ({ ...s, manufacturer: e.target.value }))} style={{ width: "100%", padding: 10, borderRadius: 8, background: colors.backgroundSecondary, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 13 }}>
                        <option value="ET">ET / ckl (Thale)</option>
                        <option value="EF">EF (Fulda)</option>
                        <option value="Q">Q (Quist, Esslingen)</option>
                        <option value="SE">SE / hkp (Lauter)</option>
                        <option value="NS">NS (Schwerte)</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Modèle de coque</label>
                      <select value={toningState.model} onChange={(e) => setToningState((s) => ({ ...s, model: e.target.value }))} style={{ width: "100%", padding: 10, borderRadius: 8, background: colors.backgroundSecondary, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 13 }}>
                        <option value="M35">M35</option>
                        <option value="M40">M40</option>
                        <option value="M42">M42</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Loupe x20 : grains argentés sous rayure ?</label>
                      <select value={toningState.silverSpecs} onChange={(e) => setToningState((s) => ({ ...s, silverSpecs: e.target.value }))} style={{ width: "100%", padding: 10, borderRadius: 8, background: colors.backgroundSecondary, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 13 }}>
                        <option value="no">Non — or homogène dans la masse</option>
                        <option value="yes">Oui — paillettes argentées visibles</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Lampe UV 365 nm sur vernis</label>
                      <select value={toningState.uvGlow} onChange={(e) => setToningState((s) => ({ ...s, uvGlow: e.target.value }))} style={{ width: "100%", padding: 10, borderRadius: 8, background: colors.backgroundSecondary, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 13 }}>
                        <option value="no">Inerte / olive terne (Zaponlack)</option>
                        <option value="yes">Flash bleu / blanc laiteux</option>
                      </select>
                    </div>
                  </div>

                  {toningState.manufacturer === "Q" && (
                    <div style={{ marginBottom: 12 }}>
                      <label style={{ display: "block", fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Graphisme observé sur Quist</label>
                      <select value={toningState.ridgeOrStyle} onChange={(e) => setToningState((s) => ({ ...s, ridgeOrStyle: e.target.value }))} style={{ width: "100%", padding: 10, borderRadius: 8, background: colors.backgroundSecondary, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 13 }}>
                        <option value="standard">Style ET (avec liseré Ridge)</option>
                        <option value="bigfoot">Style « Big Foot » (tête plate / grosses serres)</option>
                      </select>
                    </div>
                  )}

                  {(() => {
                    const pal = getAlertPalette(toningResult.severity);
                    return (
                      <div style={{ padding: 12, borderRadius: 10, background: pal.bg, border: `1px solid ${pal.border}` }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: pal.color, marginBottom: 4 }}>{toningResult.verdict}</div>
                        <p style={{ margin: 0, fontSize: 12.5, color: colors.textPrimary, lineHeight: 1.45 }}>{toningResult.detail}</p>
                      </div>
                    );
                  })()}
                </div>

                <div style={{ borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, padding: 16 }}>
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
                      style={{ padding: 11, borderRadius: 8, background: colors.backgroundSecondary, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 13.5 }}
                    />
                    <input
                      type="number"
                      value={rbnrYear}
                      onChange={(e) => setRbnrYear(e.target.value)}
                      placeholder="Année (opt.)"
                      style={{ padding: 11, borderRadius: 8, background: colors.backgroundSecondary, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 13.5 }}
                    />
                  </div>

                  {rbnrResult && (() => {
                    const pal = getAlertPalette(rbnrResult.severity);
                    return (
                      <div style={{ padding: 12, borderRadius: 10, background: pal.bg, border: `1px solid ${pal.border}` }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: pal.color, marginBottom: 4 }}>{rbnrResult.title}</div>
                        <p style={{ margin: 0, fontSize: 12.5, color: colors.textPrimary, lineHeight: 1.45 }}>{rbnrResult.message}</p>
                      </div>
                    );
                  })()}
                </div>
              </>
            )}
          </div>
        )}

        {/* ================= ONGLET 4 : QUIZ ================= */}
        {activeTab === "quiz" && (
          <div style={{ borderRadius: radii.md, background: colors.surface, border: `1px solid ${colors.border}`, padding: 18 }}>
            {!quizFinished ? (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: colors.accentLight, textTransform: "uppercase" }}>
                    Question {quizIndex + 1} / {N.quiz.length} • {currentQuestion.chapter}
                  </span>
                  <span style={{ fontSize: 12, color: colors.textSecondary }}>
                    Score : <strong style={{ color: colors.textPrimary }}>{quizScore}</strong>
                    {bestScore > 0 && ` (Record : ${bestScore}/${N.quiz.length})`}
                  </span>
                </div>

                {currentQuestion.assetKey && N.assetMap[currentQuestion.assetKey] && (
                  <div style={{ marginBottom: 14, borderRadius: 10, overflow: "hidden", background: colors.backgroundSecondary, border: `1px solid ${colors.border}`, height: 150, display: "flex", alignItems: "center", justifyContent: "center", padding: 10 }}>
                    <img src={N.assetMap[currentQuestion.assetKey]} alt="Illustration expertise" style={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain" }} />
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
                      if (isCorrect) { bg = colors.successBg; border = colors.successBorder; }
                      else if (isPicked) { bg = colors.errorBg; border = colors.errorBorder; }
                    }
                    return (
                      <button key={idx} onClick={() => handleSelectOption(idx)} style={{ textAlign: "left", padding: "12px 14px", borderRadius: 10, background: bg, border: `1px solid ${border}`, color: colors.textPrimary, fontSize: 13, lineHeight: 1.4, cursor: selectedOption === null ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                        <span>{opt}</span>
                        {selectedOption !== null && isCorrect && (<CheckCircle2 size={17} color={colors.success} style={{ flexShrink: 0 }} />)}
                        {selectedOption !== null && isPicked && !isCorrect && (<XCircle size={17} color={colors.error} style={{ flexShrink: 0 }} />)}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ padding: 12, borderRadius: 10, background: colors.surfaceElevated, border: `1px solid ${colors.border}`, fontSize: 12.5, lineHeight: 1.45, color: colors.textPrimary, marginBottom: 12 }}>
                      <strong style={{ color: colors.accentLight }}>{isFr ? "Explication" : "Explanation"} ({currentQuestion.chapter}) : </strong>
                      {isFr ? currentQuestion.explanation : (currentQuestion.explanationEn || currentQuestion.explanation)}
                    </div>
                    <button onClick={handleNextQuestion} style={{ width: "100%", padding: "12px 16px", borderRadius: radii.md, background: colors.accent, border: "none", color: "#171714", fontWeight: 700, fontSize: 13.5, cursor: "pointer" }}>
                      {quizIndex + 1 < N.quiz.length ? (isFr ? "Question suivante →" : "Next question →") : (isFr ? "Voir le bilan final" : "See final score")}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "16px 8px" }}>
                <Sparkles size={32} color={colors.accentLight} style={{ margin: "0 auto 10px" }} />
                <h2 style={{ margin: "0 0 6px", fontFamily: fonts.serif, fontSize: 26 }}>Score : {quizScore} / {N.quiz.length}</h2>
                <p style={{ margin: "0 0 18px", fontSize: 13.5, color: colors.textSecondary }}>
                  {quizScore >= Math.ceil(N.quiz.length * 0.75)
                    ? "Excellent œil d'expert : vous maîtrisez les matrices industrielles et les pièges forensiques."
                    : quizScore >= Math.ceil(N.quiz.length * 0.4)
                    ? "Bon socle technique : revoyez les chapitres les plus techniques pour déjouer les faux les plus pointus."
                    : "Parcourez les chapitres et les Fiches Usines puis relancez le quiz."}
                </p>
                <button onClick={restartQuiz} style={{ padding: "12px 22px", borderRadius: radii.md, background: colors.accent, border: "none", color: "#171714", fontWeight: 700, fontSize: 13.5, cursor: "pointer" }}>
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
        terms={N.glossary}
        subtitle={isFr ? N.glossarySubtitleFr : N.glossarySubtitleEn}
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

export default HandbookUS;
