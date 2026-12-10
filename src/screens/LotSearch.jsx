import { getEncyclopediaAlerts } from "../data/encyclopediaData";
import React, { useState, useEffect } from "react";
import { SearchX, BookOpen } from "lucide-react";
import expertBg from "../assets/expert-bg.webp";
import { supabase } from "../supabaseClient";
import { colors, radii, shadows } from "../styles/tokens";
import { logEvent } from "../utils/analytics";
import EmptyState from "../components/EmptyState";
import BottomNav from "../components/BottomNav";

// IMPORTATION DES ASSETS
import heerImg from "../assets/heer_decal.webp";
import kmImg from "../assets/km_decal.webp";
import ssImg from "../assets/SS_decal.webp";
import poliImg from "../assets/polize_decali.webp";
import lwImg from "../assets/lw_decal.webp";

// --- MISE EN PAGE UNIQUEMENT (visuel par branche) ---
// Les effectifs (count) ne sont plus codés en dur ici : ils viennent
// de l'Edge Function `search-lot-registry` (action "stats"), calculés
// en direct sur la vraie base plutôt que figés à un instant donné
// (voir KNOWN_ISSUES.md #3).
const BRANCH_CONFIG = {
  Heer: { bg: "#4a5d43", label: "HEER", img: heerImg },
  Luftwaffe: { bg: "#3c4e5e", label: "LUFTWAFFE", img: lwImg },
  "Waffen-SS": { bg: "#1a1a1a", label: "WAFFEN-SS", img: ssImg },
  Kriegsmarine: { bg: "#8b7355", label: "KRIEGSMARINE", img: kmImg },
  Polizei: { bg: "#2c3e50", label: "POLIZEI", img: poliImg },
  default: { bg: "#333", label: "À CONFIRMER", img: null },
};

const MFR_LABELS = {
  ET: { name: "ET (Thale)", nameEn: "ET (Thale)" },
  EF: { name: "EF (Fulda)", nameEn: "EF (Fulda)" },
  SE: { name: "SE (Lauter)", nameEn: "SE (Lauter)" },
  NS: { name: "NS (Schwerte)", nameEn: "NS (Schwerte)" },
  CKL: { name: "CKL (Thale tardif)", nameEn: "CKL (Late Thale)" },
  Q: { name: "Q (Quist)", nameEn: "Q (Quist)" },
  HKP: { name: "HKP (Lauter tardif)", nameEn: "HKP (Late Lauter)" },
};
// Ordre d'affichage historique, conservé pour la cohérence visuelle.
const MFR_DISPLAY_ORDER = ["ET", "EF", "SE", "NS", "CKL", "Q", "HKP"];

// --- FABRICANTS DOCUMENTÉS MAIS NON CONFIRMÉS (Lot Search V4.1) ---
// Voir LOT_SEARCH_V41_COVERAGE.md. Ces codes apparaissent de façon
// cohérente et répétée dans la base (source nommée), mais aucune
// identité d'entreprise n'a pu être confirmée — jamais fusionnés avec
// un fabricant standard malgré d'éventuelles ressemblances textuelles.
const OTHER_DOCUMENTED_MFR = ["QVL", "FS", "VL", "BVL", "SN", "SF", "LKC", "CLK", "KL"];

const RESULTS_PAGE_SIZE = 20;

// --- STATUTS DE RÉSULTAT (Lot Search V4) — jamais confondus ---
// Voir LOT_SEARCH_V4_SPEC.md section 4.
const STATUS_LABELS = {
  EXACT: { fr: "EXACT", en: "EXACT", color: "#5a9c6e" },
  NORMALISE: { fr: "NORMALISÉ", en: "NORMALIZED", color: "#3c7ca8" },
  PROCHE: { fr: "PROCHE — NON CONFIRMÉ", en: "CLOSE — UNCONFIRMED", color: "#b98a50" },
};

const LotSearch = ({ setScreen, lang }) => {
  const isFr = lang === "fr";
  const [dbLoading, setDbLoading] = useState(false);
  const [dbError, setDbError] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMfr, setSelectedMfr] = useState("ET");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [visibleCount, setVisibleCount] = useState(RESULTS_PAGE_SIZE);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // --- LIEN DE MODÉRATION (Lot Search V5, Phase 3) ---
  // L'accès réel est contrôlé par RLS côté serveur (voir LotModeration.jsx),
  // ce test côté client ne fait qu'éviter d'afficher un lien inutile.
  useEffect(() => {
    supabase.rpc("am_i_admin").then(({ data }) => setIsAdmin(!!data));
  }, []);

  // --- STATISTIQUES CALCULÉES CÔTÉ SERVEUR (Phase 6 V2) ---
  // Chargées une seule fois à l'ouverture de l'écran (payload minuscule,
  // contrairement à l'ancien téléchargement des 16 Mo de la base entière).
  useEffect(() => {
    let mounted = true;
    supabase.functions
      .invoke("search-lot-registry", { body: { action: "stats" } })
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error || !data?.stats) {
          setStatsError(true);
          return;
        }
        setStats(data.stats);
      })
      .catch(() => {
        if (mounted) setStatsError(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // --- RECHERCHE : filtrage délégué à l'Edge Function (Phase 6 V2) ---
  // Le client ne télécharge plus la base entière (16 Mo / 32 668
  // entrées) : seuls les résultats correspondants sont renvoyés.
  const handleSearch = async () => {
    if (!searchTerm) return;
    setDbLoading(true);
    setDbError(false);
    try {
      const { data, error } = await supabase.functions.invoke("search-lot-registry", {
        body: {
          action: "search",
          manufacturer: selectedMfr,
          lotNumber: searchTerm,
          branch: selectedBranch || undefined,
        },
      });
      // Une erreur réseau/serveur est une ERREUR TECHNIQUE, jamais un
      // "aucun résultat" — ces deux états ne doivent jamais être confondus.
      if (error || data?.status === "ERREUR_TECHNIQUE") throw error || new Error(data?.error);
      setSearchResult(data);
      setHasSearched(true);
      setVisibleCount(RESULTS_PAGE_SIZE);
      const totalFound = (data?.exact?.length || 0) + (data?.normalized?.length || 0);
      logEvent("lot_search_performed", {
        manufacturer: selectedMfr,
        status: data?.status,
        result_count: totalFound,
        near_count: data?.near?.length || 0,
      });
      if (data?.status === "NON_TROUVE") {
        logEvent("lot_search_no_result", { manufacturer: selectedMfr, lot_number: searchTerm });
      }
    } catch (err) {
      console.error(err);
      setDbError(true);
      logEvent("lot_search_error", { manufacturer: selectedMfr });
    } finally {
      setDbLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={{ ...styles.overlay, backgroundImage: `url(${expertBg})` }} />

      <div style={styles.content}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.mainTitle}>
              {isFr ? "Registre d'expertise" : "Expertise registry"}
            </h1>
            <p style={styles.editorialSubtitle}>
              {isFr
                ? "Base documentaire des fabricants et numéros de lots."
                : "Documentary base of manufacturers and lot numbers."}
            </p>
            <p style={styles.subTitle}>
              {stats
                ? `${stats.total.toLocaleString()} ${
                    isFr ? "ENTRÉES" : "ENTRIES"
                  } · ${Object.keys(stats.manufacturerCounts || {}).length} ${
                    isFr ? "FABRICANTS" : "MANUFACTURERS"
                  }`
                : isFr
                ? "BASE PRÊTE À L'ANALYSE"
                : "DATABASE READY FOR ANALYSIS"}
            </p>
          </div>
          <button
            onClick={() =>
              setScreen ? setScreen("home") : (window.location.href = "/")
            }
            style={styles.backBtn}
          >
            {isFr ? "← RETOUR" : "← BACK"}
          </button>
        </header>

        {/* --- CONTRIBUTION (Lot Search V5, Phase 3) --- */}
        {/* Lien discret : ne surcharge pas l'écran principal, mène vers un
            parcours entièrement séparé (voir LOT_SEARCH_V5_UI_MOCKUPS.md §9). */}
        <div style={styles.contributeRow}>
          <button
            style={styles.contributeLink}
            onClick={() => setScreen && setScreen("submitlotmarking")}
          >
            {isFr ? "Signaler un marquage manquant" : "Report a missing marking"}
          </button>
          <button
            style={styles.contributeLink}
            onClick={() => setScreen && setScreen("mylotsubmissions")}
          >
            {isFr ? "Mes contributions" : "My contributions"}
          </button>
          {isAdmin && (
            <button
              style={styles.contributeLink}
              onClick={() => setScreen && setScreen("lotmoderation")}
            >
              {isFr ? "Modération" : "Moderation"}
            </button>
          )}
        </div>

        {/* --- ACCORDÉON DES STATISTIQUES --- */}
        <div style={styles.accordionWrapper}>
          <button
            onClick={() => setIsStatsOpen(!isStatsOpen)}
            style={styles.accordionHeader}
          >
            <span>
              📊 {isFr ? "STATISTIQUES DE PRODUCTION" : "PRODUCTION STATISTICS"}
            </span>
            <span>{isStatsOpen ? "▲" : "▼"}</span>
          </button>

          {isStatsOpen && (
            <div style={styles.accordionBody}>
              {statsError && (
                <p style={styles.errorHint}>
                  {isFr
                    ? "Statistiques indisponibles pour le moment."
                    : "Statistics unavailable right now."}
                </p>
              )}
              {!statsError && !stats && (
                <p style={styles.loadingHint}>
                  {isFr ? "Calcul en cours…" : "Computing…"}
                </p>
              )}
              {stats && (
                <div style={styles.statsGrid}>
                  <div style={styles.statsCol}>
                    <h4 style={styles.statsTitle}>
                      {isFr ? "RÉPARTITION PAR ARME" : "BREAKDOWN BY BRANCH"}
                    </h4>
                    {Object.entries(BRANCH_CONFIG)
                      .filter(([k]) => k !== "default")
                      .map(([key, cfg]) => {
                        const count = stats.branchCounts[key] || 0;
                        return (
                          <div key={key} style={styles.statRow}>
                            <span style={styles.statLabel}>{cfg.label}</span>
                            <div style={styles.progressBarBg}>
                              <div
                                style={{
                                  ...styles.progressBarFill,
                                  width: `${((count / stats.total) * 100).toFixed(1)}%`,
                                  backgroundColor: cfg.bg,
                                }}
                              />
                            </div>
                            <span style={styles.statValue}>{count}</span>
                          </div>
                        );
                      })}
                    <div
                      style={{
                        ...styles.statRow,
                        marginTop: "15px",
                        borderTop: "1px solid #333",
                        paddingTop: "10px",
                      }}
                    >
                      <h4 style={styles.statsTitle}>
                        {isFr ? "MODÈLES" : "MODELS"}
                      </h4>
                    </div>
                    {["M35", "M40", "M42"].map((model) => {
                      const count = stats.modelCounts[model] || 0;
                      const pct = ((count / stats.total) * 100).toFixed(1);
                      return (
                        <div key={model} style={styles.statRow}>
                          <span style={styles.statLabel}>{model}</span>
                          <span style={styles.statValue}>{pct}%</span>
                        </div>
                      );
                    })}
                  </div>

                  <div style={styles.statsCol}>
                    <h4 style={styles.statsTitle}>
                      {isFr ? "PRINCIPALES USINES" : "MAIN FACTORIES"}
                    </h4>
                    {MFR_DISPLAY_ORDER.map((code) => {
                      const count = stats.manufacturerCounts[code] || 0;
                      const maxCount = stats.manufacturerCounts.ET || 1;
                      const label = MFR_LABELS[code];
                      return (
                        <div key={code} style={styles.statRow}>
                          <span style={{ ...styles.statLabel, width: "110px" }}>
                            {isFr ? label.name : label.nameEn}
                          </span>
                          <div style={styles.progressBarBg}>
                            <div
                              style={{
                                ...styles.progressBarFill,
                                width: `${((count / maxCount) * 100).toFixed(1)}%`,
                                backgroundColor: "#d3791d",
                              }}
                            />
                          </div>
                          <span style={styles.statValue}>{count}</span>
                        </div>
                      );
                    })}
                    <p style={styles.statsFooter}>
                      {isFr
                        ? "Données consolidées : Brian Ice, GHV & V3 Master."
                        : "Consolidated data: Brian Ice, GHV & V3 Master."}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RECHERCHE */}
        <div style={styles.searchBox}>
          <div style={styles.inputGrid}>
            <div style={{ flex: 1 }}>
              <label style={styles.fieldLabel}>
                {isFr ? "FABRICANT" : "MANUFACTURER"}
              </label>
              <select
                value={selectedMfr}
                onChange={(e) => setSelectedMfr(e.target.value)}
                style={styles.select}
              >
                <option value="ET">ET (Thale)</option>
                <option value="CKL">
                  {isFr ? "CKL (Thale tardif)" : "CKL (Late Thale)"}
                </option>
                <option value="Q">Q (Quist, Esslingen)</option>
                <option value="SE">SE (Lauter)</option>
                <option value="HKP">
                  {isFr ? "HKP (Lauter tardif)" : "HKP (Late Lauter)"}
                </option>
                <option value="NS">NS (Schwerte)</option>
                <option value="EF">EF (Fulda)</option>
                <optgroup label={isFr ? "Autres fabricants documentés (identité non confirmée)" : "Other documented manufacturers (identity unconfirmed)"}>
                  {OTHER_DOCUMENTED_MFR.map((code) => (
                    <option key={code} value={code}>{code}</option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={styles.fieldLabel}>
                {isFr ? "BRANCHE (OPTIONNEL)" : "BRANCH (OPTIONAL)"}
              </label>
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                style={styles.select}
              >
                <option value="">{isFr ? "— Non précisé —" : "— Unspecified —"}</option>
                <option value="Heer">Heer</option>
                <option value="Luftwaffe">Luftwaffe</option>
                <option value="Kriegsmarine">Kriegsmarine</option>
                <option value="Waffen-SS">Waffen-SS</option>
                <option value="Polizei">Polizei</option>
              </select>
            </div>
            <div style={{ flex: 1.5 }}>
              <label style={styles.fieldLabel}>
                {isFr ? "NUMÉRO DE LOT" : "LOT NUMBER"}
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                <input
                  type="text"
                  placeholder="Ex: 124"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  disabled={dbLoading}
                  style={{ ...styles.input, minWidth: "140px" }}
                />
                <button
                  onClick={handleSearch}
                  disabled={dbLoading}
                  style={{
                    ...styles.searchBtn,
                    opacity: dbLoading ? 0.5 : 1,
                    cursor: dbLoading ? "not-allowed" : "pointer",
                  }}
                >
                  {dbLoading
                    ? isFr
                      ? "CHARGEMENT..."
                      : "LOADING..."
                    : isFr
                    ? "ANALYSER"
                    : "ANALYZE"}
                </button>
              </div>
              {dbLoading && (
                <p style={styles.loadingHint}>
                  {isFr ? "Recherche en cours…" : "Searching…"}
                </p>
              )}
              {dbError && !dbLoading && (
                <div style={styles.errorHint}>
                  <span>
                    {isFr
                      ? "Impossible de charger la base de référence. Vérifiez votre connexion."
                      : "Couldn't load the reference database. Check your connection."}
                  </span>
                  <button onClick={handleSearch} style={styles.retryBtn}>
                    {isFr ? "RÉESSAYER" : "RETRY"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ALERTES CONTEXTUELLES ENCYCLOPÉDIE (Ch. 2, 4–8) */}
        {(() => {
          const encAlerts = getEncyclopediaAlerts({
            manufacturer: selectedMfr,
            branch: selectedBranch,
            lotNumber: searchTerm,
          });
          if (!encAlerts.length) return null;
          return (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" }}>
              {encAlerts.map((al, idx) => {
                const isErr = al.severity === "error";
                const isWarn = al.severity === "warning";
                return (
                  <div
                    key={idx}
                    style={{
                      padding: "12px 14px",
                      borderRadius: "12px",
                      background: isErr
                        ? "rgba(201, 108, 104, 0.16)"
                        : isWarn
                        ? "rgba(214, 163, 78, 0.14)"
                        : "#292824",
                      border: `1px solid ${
                        isErr
                          ? "rgba(201, 108, 104, 0.4)"
                          : isWarn
                          ? "rgba(214, 163, 78, 0.4)"
                          : "#44413a"
                      }`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: "12px",
                        fontWeight: 700,
                        color: isErr ? "#c96c68" : isWarn ? "#d6a34e" : "#d2a66b",
                        marginBottom: "4px",
                      }}
                    >
                      {al.title} ({al.ref})
                    </div>
                    <p style={{ margin: "0 0 8px", fontSize: "12.5px", color: "#f2eee5", lineHeight: 1.45 }}>
                      {al.text}
                    </p>
                    {setScreen && (
                      <button
                        type="button"
                        onClick={() => setScreen("handbook")}
                        style={{
                          background: "transparent",
                          border: "none",
                          padding: 0,
                          color: "#d2a66b",
                          fontSize: "12px",
                          fontWeight: 600,
                          cursor: "pointer",
                          textDecoration: "underline",
                        }}
                      >
                        {isFr
                          ? "Consulter le protocole dans le Manuel de l'Expert →"
                          : "Read protocol in Expert Handbook →"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })()}

        {/* RÉSULTATS */}
        {!hasSearched && !dbLoading && (
          <EmptyState
            icon={BookOpen}
            title={isFr ? "Explorez les archives de production" : "Explore the production archives"}
            description={
              isFr
                ? "Recherchez les correspondances disponibles dans notre registre historique à partir d'un fabricant et d'un numéro de lot."
                : "Search for available matches in our historical registry using a manufacturer and a lot number."
            }
          />
        )}

        {hasSearched && searchResult && (() => {
          const { status, exact = [], normalized = [], near = [], compatibility } = searchResult;
          const confirmed = [...exact, ...normalized];

          return (
            <>
              {/* --- INCOHÉRENCE FABRICANT/BRANCHE : bandeau distinct, jamais mélangé au statut de correspondance --- */}
              {compatibility && compatibility.level === "never" && (
                <div style={styles.incoherenceBanner}>
                  {isFr
                    ? `INCOHÉRENCE MAJEURE — la combinaison fabricant/branche ne correspond pas aux règles de compatibilité documentées dans notre base.`
                    : `MAJOR INCONSISTENCY — this manufacturer/branch combination does not match the compatibility rules documented in our database.`}
                </div>
              )}
              {compatibility && compatibility.level === "rare" && (
                <div style={styles.vigilanceBanner}>
                  {isFr
                    ? `VIGILANCE — cette combinaison fabricant/branche est rare et documentée de façon limitée.`
                    : `CAUTION — this manufacturer/branch combination is rare and only loosely documented.`}
                </div>
              )}

              {status === "NON_TROUVE" && (
                <div style={styles.emptyState}>
                  <SearchX size={48} strokeWidth={1.5} color="#444" />
                  <p style={styles.emptyStateTitle}>
                    {isFr ? "Aucun résultat trouvé" : "No result found"}
                  </p>
                  <p style={styles.emptyStateHint}>
                    {isFr
                      ? "Aucun numéro correspondant à votre recherche n'a été identifié dans notre base documentaire pour ce fabricant."
                      : "No number matching your search was identified in our documentary database for this manufacturer."}
                  </p>
                  <p style={{ ...styles.emptyStateHint, marginTop: 8, fontStyle: "normal" }}>
                    {isFr
                      ? "Vérifiez le numéro, essayez un autre fabricant, ou recommencez une recherche."
                      : "Check the number, try another manufacturer, or start a new search."}
                  </p>
                </div>
              )}

              {confirmed.length > 0 && (
                <p style={styles.resultsSummary}>
                  {isFr
                    ? `${confirmed.length} résultat${confirmed.length > 1 ? "s" : ""} trouvé${confirmed.length > 1 ? "s" : ""}`
                    : `${confirmed.length} result${confirmed.length > 1 ? "s" : ""} found`}
                </p>
              )}

              <div style={styles.resultsContainer}>
                {confirmed.slice(0, visibleCount).map((item, idx) => (
                  <ResultCard key={idx} item={item} isFr={isFr} />
                ))}
              </div>

              {confirmed.length > visibleCount && (
                <button
                  onClick={() => setVisibleCount((c) => c + RESULTS_PAGE_SIZE)}
                  style={styles.loadMoreBtn}
                >
                  {isFr
                    ? `VOIR PLUS (${confirmed.length - visibleCount} restants)`
                    : `SHOW MORE (${confirmed.length - visibleCount} remaining)`}
                </button>
              )}

              {/* --- NIVEAU 3 : références proches, jamais présentées comme confirmées --- */}
              {confirmed.length === 0 && near.length > 0 && (
                <div style={styles.nearSection}>
                  <p style={styles.nearSectionTitle}>
                    {isFr
                      ? "Aucune correspondance exacte. Voici quelques références proches à examiner."
                      : "No exact match. Here are some close references to examine."}
                  </p>
                  {near.map((item, idx) => (
                    <ResultCard key={idx} item={item} isFr={isFr} nearReason={item.near_reason} />
                  ))}
                </div>
              )}
            </>
          );
        })()}
      </div>
      {setScreen && <BottomNav active="lotsearch" onNavigate={setScreen} />}
    </div>
  );
};

// --- CARTE DE RÉSULTAT (Lot Search V4) ---
// Affiche un badge de statut explicite (EXACT / NORMALISÉ / PROCHE) et,
// pour un résultat NORMALISÉ, le numéro saisi à côté du numéro retrouvé
// avec l'explication de la règle appliquée. Pour un résultat PROCHE,
// affiche toujours la raison pour laquelle il est montré, et jamais
// comme une correspondance confirmée.
function ResultCard({ item, isFr, nearReason }) {
  const config = BRANCH_CONFIG[item.branch] || BRANCH_CONFIG.default;
  const statusKey = item.match_type === "exact" ? "EXACT" : item.match_type === "normalized" ? "NORMALISE" : "PROCHE";
  const statusInfo = STATUS_LABELS[statusKey];

  return (
    <div style={styles.expertCard}>
      <div style={{ ...styles.cardSideDecoration, backgroundColor: config.bg }} />
      <div style={styles.cardHeader}>
        <div style={{ flex: 1 }}>
          <div style={styles.badgeRow}>
            <span style={{ ...styles.statusBadge, backgroundColor: statusInfo.color }}>
              {isFr ? statusInfo.fr : statusInfo.en}
            </span>
          </div>
          <span style={styles.sourceText}>
            {isFr ? "SOURCE" : "SOURCE"} : {item.sources?.[0] || (isFr ? "non documentée" : "undocumented")}
          </span>
          <h2 style={styles.helmetTitle}>
            {item.model} {item.manufacturer} {item.size || ""}
          </h2>
          <div style={styles.badgeRow}>
            <span style={{ ...styles.branchBadge, backgroundColor: config.bg }}>
              {config === BRANCH_CONFIG.default ? (isFr ? "À CONFIRMER" : "TO CONFIRM") : config.label}
            </span>
            {item.insignia_type && <span style={styles.insigniaBadge}>{item.insignia_type}</span>}
          </div>
          {item.match_type === "normalized" && (
            <p style={styles.normalizationNote}>
              {isFr
                ? `Correspondance obtenue après normalisation du numéro (saisi : "${item.input_normalized}").`
                : `Match obtained after normalizing the number (typed: "${item.input_normalized}").`}
            </p>
          )}
          {nearReason && <p style={styles.normalizationNote}>{nearReason}</p>}
          {item.data_status === "donnees_insuffisantes" && (
            <p style={styles.insufficientDataNote}>
              {isFr
                ? `DONNÉES INSUFFISANTES — le marquage documenté contient une information additionnelle ("${item.extra}") non interprétée automatiquement.`
                : `INSUFFICIENT DATA — the documented marking contains additional information ("${item.extra}") not automatically interpreted.`}
            </p>
          )}
        </div>
        <div style={styles.stampArea}>
          <div style={styles.lotStamp}>#{item.lot_raw}</div>
          {config.img && <img src={config.img} alt="insigne" style={styles.largeMiniature} />}
        </div>
      </div>
      <div style={styles.dataSection}>
        <p style={styles.dataValue}>{item.decals?.description_brute || (isFr ? "ND" : "N/A")}</p>
        {item.decals?.notes && (
          <div style={styles.expertNotes}>
            <span style={{ color: "#d3791d", fontWeight: "bold" }}>{isFr ? "EXPERTISE :" : "EXPERT NOTE:"}</span>{" "}
            {item.decals.notes}
          </div>
        )}
      </div>
    </div>
  );
}

// --- PALETTE : système de design partagé (Phase 8.2) ---
// Cet écran utilisait auparavant sa propre palette inline (#050505,
// #d3791d, #c1b49a...), légèrement différente de celle utilisée
// ailleurs dans l'app (amber-600 Tailwind, #1a1812, #d0c7a8...) — une
// des violations concrètes visées par la règle "aucun écran ne doit
// définir une palette différente en CSS inline". Remplacé par les
// jetons partagés de src/styles/tokens.js ; seules les teintes de gris
// purement décoratives (bordures/séparateurs très discrets) restent
// locales, elles ne faisaient pas partie de la palette de marque.
const styles = {
  contributeRow: {
    display: "flex",
    gap: 16,
    justifyContent: "center",
    margin: "0 0 20px",
    flexWrap: "wrap",
  },
  contributeLink: {
    background: "none",
    border: "none",
    color: colors.copperLight,
    fontSize: 12,
    textDecoration: "underline",
    cursor: "pointer",
    padding: 4,
  },
  container: {
    position: "relative",
    height: "100vh",
    overflowY: "auto",
    backgroundColor: colors.charcoal,
    color: colors.warmGray,
    padding: "40px 20px",
    fontFamily: colors.fontSans,
  },
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
    zIndex: 0,
    backgroundSize: "cover",
  },
  content: {
    position: "relative",
    zIndex: 1,
    maxWidth: "680px",
    margin: "0 auto",
  },
  header: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "12px",
    marginBottom: "30px",
    borderBottom: "1px solid #222",
    paddingBottom: "20px",
  },
  mainTitle: {
    fontFamily: colors.fontSerif,
    fontSize: "2rem",
    fontWeight: 600,
    color: colors.ivory,
    letterSpacing: "0",
    margin: 0,
  },
  editorialSubtitle: {
    fontFamily: colors.fontSans,
    fontSize: "0.85rem",
    color: colors.textSecondary,
    marginTop: "6px",
  },
  subTitle: {
    fontFamily: colors.fontSans,
    fontSize: "0.65rem",
    color: colors.textTertiary,
    letterSpacing: "1.5px",
    marginTop: "8px",
    textTransform: "uppercase",
  },
  backBtn: {
    background: "none",
    border: `1px solid ${colors.warmGray}`,
    color: colors.warmGray,
    padding: "8px 16px",
    cursor: "pointer",
    fontSize: "0.7rem",
    transition: "0.3s",
  },

  accordionWrapper: {
    background: "rgba(42, 40, 34, 0.95)",
    border: "1px solid #222",
    marginBottom: "25px",
    boxShadow: shadows.lg,
  },
  accordionHeader: {
    width: "100%",
    padding: "15px 20px",
    background: "none",
    border: "none",
    color: colors.copper,
    display: "flex",
    justifyContent: "space-between",
    cursor: "pointer",
    fontSize: "0.75rem",
    fontWeight: "bold",
    letterSpacing: "1px",
  },
  accordionBody: { padding: "0 20px 25px 20px", borderTop: "1px solid #222" },
  statsGrid: {
    display: "flex",
    gap: "40px",
    marginTop: "20px",
    flexWrap: "wrap",
  },
  statsCol: { flex: 1, minWidth: "250px" },
  statsTitle: {
    fontSize: "0.65rem",
    color: colors.warmGray,
    marginBottom: "15px",
    borderBottom: "1px solid #333",
    display: "inline-block",
    paddingBottom: "3px",
  },
  statRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "10px",
    fontSize: "0.75rem",
  },
  statLabel: { width: "100px", color: "#777" },
  statValue: { fontWeight: "bold", color: colors.ivory, marginLeft: "auto" },
  progressBarBg: {
    flex: 1,
    height: "3px",
    background: colors.graphite,
    borderRadius: "1px",
    overflow: "hidden",
  },
  progressBarFill: { height: "100%" },
  statsFooter: {
    fontSize: "0.6rem",
    color: "#333",
    marginTop: "20px",
    fontStyle: "italic",
  },

  searchBox: {
    background: colors.graphite,
    padding: "20px 20px 88px",
    border: "1px solid #222",
    marginBottom: "30px",
    borderRadius: radii.md,
    boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
  },
  fieldLabel: {
    display: "block",
    fontSize: "0.7rem",
    color: colors.copper,
    fontWeight: "bold",
    marginBottom: "10px",
    letterSpacing: "1px",
  },
  loadingHint: {
    marginTop: "10px",
    fontSize: "0.7rem",
    color: "#777",
    fontStyle: "italic",
  },
  errorHint: {
    marginTop: "10px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontSize: "0.75rem",
    color: colors.error,
  },
  retryBtn: {
    background: "transparent",
    border: `1px solid ${colors.error}`,
    color: colors.error,
    padding: "4px 12px",
    fontSize: "0.65rem",
    fontWeight: "bold",
    letterSpacing: "0.5px",
    borderRadius: radii.sm,
    cursor: "pointer",
  },
  resultsSummary: {
    fontSize: "0.75rem",
    color: colors.warmGray,
    letterSpacing: "0.5px",
    marginBottom: "15px",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    gap: "12px",
    padding: "50px 20px",
    background: colors.graphite,
    border: "1px solid #222",
    borderRadius: radii.md,
    marginBottom: "30px",
  },
  emptyStateTitle: {
    fontSize: "0.9rem",
    color: "#888",
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: "1px",
    margin: 0,
  },
  emptyStateHint: {
    fontSize: "0.75rem",
    color: "#555",
    maxWidth: "360px",
    lineHeight: "1.5",
    margin: 0,
  },
  loadMoreBtn: {
    display: "block",
    width: "100%",
    background: "none",
    border: `1px solid ${colors.copper}`,
    color: colors.copper,
    padding: "14px",
    marginTop: "5px",
    marginBottom: "30px",
    cursor: "pointer",
    fontWeight: "bold",
    fontSize: "0.75rem",
    letterSpacing: "1px",
    borderRadius: radii.sm,
  },
  select: {
    width: "100%",
    background: colors.charcoal,
    color: colors.ivory,
    border: "1px solid #333",
    padding: "12px",
    outline: "none",
    borderRadius: radii.sm,
  },
  input: {
    flex: 1,
    background: colors.charcoal,
    color: colors.ivory,
    border: "1px solid #333",
    padding: "12px",
    outline: "none",
    borderRadius: radii.sm,
    fontSize: "1rem",
  },
  searchBtn: {
    background: colors.copper,
    border: "none",
    color: colors.charcoal,
    padding: "0 25px",
    fontWeight: "bold",
    cursor: "pointer",
    borderRadius: radii.sm,
    transition: "0.2s",
  },

  expertCard: {
    position: "relative",
    background: colors.graphite,
    padding: "30px",
    border: "1px solid #222",
    marginBottom: "20px",
    borderRadius: radii.lg,
    boxShadow: shadows.sm,
  },
  cardSideDecoration: {
    position: "absolute",
    left: 0,
    top: 15,
    bottom: 15,
    width: "4px",
    borderRadius: "0 4px 4px 0",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "25px",
  },
  sourceText: {
    fontSize: "0.65rem",
    color: "#444",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },
  helmetTitle: {
    fontSize: "1.6rem",
    color: colors.ivory,
    margin: "8px 0 15px 0",
    letterSpacing: "-0.5px",
  },
  badgeRow: { display: "flex", gap: "10px" },
  branchBadge: {
    padding: "5px 12px",
    fontSize: "0.7rem",
    fontWeight: "bold",
    color: colors.ivory,
    borderRadius: "3px",
    letterSpacing: "0.5px",
  },
  insigniaBadge: {
    border: `1px solid ${colors.copper}`,
    color: colors.copper,
    padding: "4px 12px",
    fontSize: "0.7rem",
    fontWeight: "bold",
    borderRadius: "3px",
  },
  stampArea: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "15px",
    minWidth: "120px",
    background: "rgba(0,0,0,0.2)",
    padding: "15px",
    borderRadius: radii.md,
  },
  lotStamp: {
    background: colors.copper,
    color: colors.charcoal,
    padding: "5px 15px",
    fontWeight: "900",
    fontSize: "1.1rem",
    textAlign: "center",
    borderRadius: "2px",
    width: "100%",
  },
  largeMiniature: {
    height: "55px",
    width: "auto",
    filter: "drop-shadow(0px 8px 10px rgba(0,0,0,0.8))",
  },
  dataSection: { borderTop: "1px solid #222", paddingTop: "20px" },
  dataValue: {
    fontSize: "1rem",
    color: "#bbb",
    fontFamily: "sans-serif",
    lineHeight: "1.5",
    fontStyle: "italic",
  },
  expertNotes: {
    background: "rgba(0,0,0,0.3)",
    padding: "15px",
    borderLeft: "2px solid #333",
    fontSize: "0.9rem",
    color: "#888",
    marginTop: "15px",
  },

  statusBadge: {
    display: "inline-block",
    padding: "4px 10px",
    fontSize: "0.65rem",
    fontWeight: "bold",
    color: "#fff",
    borderRadius: "3px",
    letterSpacing: "0.5px",
    marginBottom: "10px",
  },
  normalizationNote: {
    fontSize: "0.75rem",
    color: colors.copper,
    fontStyle: "italic",
    marginTop: "8px",
    marginBottom: 0,
  },
  insufficientDataNote: {
    fontSize: "0.75rem",
    color: colors.warning || "#d6a34e",
    fontStyle: "italic",
    marginTop: "8px",
    marginBottom: 0,
  },
  incoherenceBanner: {
    background: "rgba(201, 108, 104, 0.16)",
    border: "1px solid rgba(201, 108, 104, 0.4)",
    color: "#e08c88",
    padding: "16px 20px",
    borderRadius: radii.md,
    fontSize: "0.8rem",
    fontWeight: "bold",
    marginBottom: "20px",
  },
  vigilanceBanner: {
    background: "rgba(214, 163, 78, 0.14)",
    border: "1px solid rgba(214, 163, 78, 0.4)",
    color: "#d6a34e",
    padding: "16px 20px",
    borderRadius: radii.md,
    fontSize: "0.8rem",
    fontWeight: "bold",
    marginBottom: "20px",
  },
  nearSection: {
    marginTop: "10px",
    paddingTop: "20px",
    borderTop: "1px dashed #333",
  },
  nearSectionTitle: {
    fontSize: "0.8rem",
    color: colors.warmGray,
    marginBottom: "16px",
    fontStyle: "italic",
  },
};

export default LotSearch;
