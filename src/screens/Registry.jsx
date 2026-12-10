import React, { useMemo, useState } from "react";
import { Plus, Download, Loader2, Shield, LayoutGrid, List, Trash2 } from "lucide-react";
import { generateHelmetPDF } from "../utils/pdfGenerator";
import { colors } from "../styles/tokens";
import { normalizeText } from "../utils/smartSearch";
import BottomNav from "../components/BottomNav";
import SearchBar from "../components/SearchBar";
import HelmetCard from "../components/HelmetCard";
import FilterChip from "../components/FilterChip";
import EmptyState from "../components/EmptyState";

const BRANCHES = ["Heer", "Luftwaffe", "Kriegsmarine", "Waffen-SS", "Polizei"];
const SORTS = {
  recent: (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0),
  oldest: (a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0),
  model: (a, b) => (a.model || "").localeCompare(b.model || ""),
  manufacturer: (a, b) => (a.manufacturer || "").localeCompare(b.manufacturer || ""),
};

// --- ÉCRAN COLLECTION V3 (Grille / Liste + Recherche tolérante aux accents + 5 branches) ---
export default function Registry({
  setScreen = () => {},
  helmets = [],
  onDelete = () => {},
  onEdit = () => {},
  lang = "fr",
}) {
  const isFr = lang === "fr";
  const [downloadingId, setDownloadingId] = useState(null);
  const [query, setQuery] = useState("");
  const [branch, setBranch] = useState("all");
  const [sort, setSort] = useState("recent");
  const [viewMode, setViewMode] = useState("grid"); // grid | list

  const handleDeleteHelmet = (helmet) => {
    const message = isFr
      ? `Supprimer « ${helmet.model || "ce casque"} » de votre collection ? Cette action est irréversible.`
      : `Delete “${helmet.model || "this helmet"}” from your collection? This cannot be undone.`;
    if (window.confirm(message)) onDelete(helmet.id);
  };

  const handleDownloadPDF = async (helmet) => {
    setDownloadingId(helmet.id);
    try {
      await generateHelmetPDF(helmet, lang);
    } catch (e) {
      console.error(e);
      alert((isFr ? "Erreur PDF : " : "PDF error: ") + e.message);
    } finally {
      setDownloadingId(null);
    }
  };

  const isDocumented = (h) => !!(h.manufacturer && h.lot_number && h.image_url_main);

  const branches = useMemo(
    () => BRANCHES.filter((b) => helmets.some((h) => h.branch === b)),
    [helmets]
  );

  const stats = useMemo(() => {
    const documented = helmets.filter(isDocumented).length;
    const uniqueModels = new Set(helmets.map((h) => h.model).filter(Boolean)).size;
    return { total: helmets.length, documented, uniqueModels };
  }, [helmets]);

  const filtered = useMemo(() => {
    const q = normalizeText(query);
    return helmets
      .filter((h) => {
        if (branch !== "all" && h.branch !== branch) return false;
        if (!q) return true;
        return [h.model, h.manufacturer, h.lot_number, h.branch, h.description]
          .filter(Boolean)
          .some((v) => normalizeText(v).includes(q));
      })
      .sort(SORTS[sort] || SORTS.recent);
  }, [helmets, query, branch, sort]);

  const sortLabels = {
    recent: isFr ? "Plus récents" : "Most recent",
    oldest: isFr ? "Plus anciens" : "Oldest",
    model: isFr ? "Modèle" : "Model",
    manufacturer: isFr ? "Fabricant" : "Manufacturer",
  };

  return (
    <div
      className="h-screen overflow-y-auto"
      style={{
        background: colors.background,
        color: colors.textPrimary,
        fontFamily: colors.fontSans,
        paddingBottom: "88px",
      }}
    >
      <div className="lg:max-w-5xl lg:mx-auto">
        {/* EN-TÊTE */}
        <div
          style={{
            padding: "20px 20px 12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h1
            style={{
              fontFamily: colors.fontSerif,
              fontSize: "30px",
              fontWeight: 600,
              letterSpacing: "-0.01em",
              margin: 0,
            }}
          >
            {isFr ? "Ma collection" : "My collection"}
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {/* Bascule Grille / Liste */}
            <div
              style={{
                display: "flex",
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: "10px",
                padding: "2px",
              }}
            >
              <button
                type="button"
                aria-label={isFr ? "Vue en grille" : "Grid view"}
                onClick={() => setViewMode("grid")}
                style={{
                  width: "34px",
                  height: "34px",
                  borderRadius: "8px",
                  background: viewMode === "grid" ? colors.surfaceElevated : "transparent",
                  color: viewMode === "grid" ? colors.accentLight : colors.textSecondary,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                aria-label={isFr ? "Vue en liste" : "List view"}
                onClick={() => setViewMode("list")}
                style={{
                  width: "34px",
                  height: "34px",
                  borderRadius: "8px",
                  background: viewMode === "list" ? colors.surfaceElevated : "transparent",
                  color: viewMode === "list" ? colors.accentLight : colors.textSecondary,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <List size={16} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onEdit(null)}
              aria-label={isFr ? "Ajouter un casque" : "Add helmet"}
              className="transition-all duration-200 active:scale-[0.96]"
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "50%",
                background: colors.accent,
                color: colors.background,
                border: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Plus size={20} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* BARRE DE STATISTIQUES PERSONNELLES */}
        {helmets.length > 0 && (
          <div
            style={{
              padding: "0 20px 12px",
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "8px",
            }}
          >
            {[
              { val: stats.total, label: isFr ? "Pièces" : "Helmets" },
              { val: stats.documented, label: isFr ? "Documentés" : "Documented" },
              { val: stats.uniqueModels, label: isFr ? "Modèles" : "Models" },
            ].map((s, idx) => (
              <div
                key={idx}
                style={{
                  background: colors.surface,
                  border: `1px solid ${colors.border}`,
                  borderRadius: "10px",
                  padding: "8px 10px",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: "16px", fontWeight: 700, color: colors.accentLight }}>
                  {s.val}
                </div>
                <div style={{ fontSize: "10.5px", color: colors.textSecondary }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* RECHERCHE & FILTRES */}
        <div style={{ padding: "0 20px 12px" }}>
          <SearchBar
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              isFr
                ? "Rechercher modèle, fabricant, lot, branche..."
                : "Search model, factory, lot, branch..."
            }
          />
        </div>

        {branches.length > 0 && (
          <div
            style={{
              padding: "0 20px 12px",
              display: "flex",
              gap: "8px",
              overflowX: "auto",
            }}
          >
            <FilterChip
              label={isFr ? "Tous" : "All"}
              active={branch === "all"}
              onClick={() => setBranch("all")}
            />
            {branches.map((b) => (
              <FilterChip
                key={b}
                label={b}
                active={branch === b}
                onClick={() => setBranch(b)}
              />
            ))}
          </div>
        )}

        {/* COMPTEUR & TRI */}
        <div
          style={{
            padding: "0 20px 12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "12px",
            color: colors.textSecondary,
          }}
        >
          <span>
            {filtered.length} {isFr ? "casque(s)" : "helmet(s)"}
          </span>
          <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span>{isFr ? "Trier :" : "Sort:"}</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              style={{
                background: "transparent",
                border: "none",
                color: colors.textPrimary,
                fontSize: "12px",
                fontWeight: 600,
                outline: "none",
                cursor: "pointer",
              }}
            >
              {Object.keys(SORTS).map((key) => (
                <option
                  key={key}
                  value={key}
                  style={{ background: colors.surface, color: colors.textPrimary }}
                >
                  {sortLabels[key]}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* LISTE OU GRILLE */}
        <div style={{ padding: "0 20px" }}>
          {filtered.length === 0 ? (
            <EmptyState
              icon={Shield}
              title={
                helmets.length === 0
                  ? isFr
                    ? "Votre collection est vide"
                    : "Your collection is empty"
                  : isFr
                  ? "Aucun casque ne correspond"
                  : "No matching helmets"
              }
              description={
                helmets.length === 0
                  ? isFr
                    ? "Ajoutez votre première pièce pour générer son passeport numérique."
                    : "Add your first helmet to generate its digital passport."
                  : isFr
                  ? "Essayez un autre mot-clé ou réinitialisez les filtres."
                  : "Try another keyword or reset the filters."
              }
              actionLabel={
                helmets.length === 0
                  ? isFr
                    ? "+ Ajouter mon premier casque"
                    : "+ Add my first helmet"
                  : undefined
              }
              onAction={helmets.length === 0 ? () => onEdit(null) : undefined}
            />
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {filtered.map((h) => (
                <HelmetCard
                  key={h.id}
                  helmet={h}
                  documented={isDocumented(h)}
                  onClick={() => onEdit(h)}
                  onDelete={() => handleDeleteHelmet(h)}
                  onDownloadPDF={() => handleDownloadPDF(h)}
                  isDownloading={downloadingId === h.id}
                  lang={lang}
                />
              ))}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {filtered.map((h) => (
                <div
                  key={h.id}
                  onClick={() => onEdit(h)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "10px",
                    borderRadius: "12px",
                    background: colors.surface,
                    border: `1px solid ${colors.border}`,
                    cursor: "pointer",
                  }}
                >
                  <div
                    style={{
                      width: "56px",
                      height: "56px",
                      borderRadius: "8px",
                      overflow: "hidden",
                      background: colors.backgroundSecondary,
                      flexShrink: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {h.image_url_main ? (
                      <img
                        src={h.image_url_main}
                        alt={h.model || "Casque"}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      <Shield size={20} color={colors.textTertiary} />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: "15px",
                        fontWeight: 700,
                        color: colors.textPrimary,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {h.model || (isFr ? "Modèle non précisé" : "Unspecified model")}
                    </div>
                    <div style={{ fontSize: "12px", color: colors.textSecondary, marginTop: "2px" }}>
                      {[h.manufacturer, h.lot_number, h.branch].filter(Boolean).join(" • ") ||
                        (isFr ? "À documenter" : "To document")}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="PDF"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadPDF(h);
                    }}
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "8px",
                      background: colors.surfaceElevated,
                      border: `1px solid ${colors.border}`,
                      color: colors.accentLight,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {downloadingId === h.id ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Download size={15} />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label={isFr ? "Supprimer le casque" : "Delete helmet"}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteHelmet(h);
                    }}
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "8px",
                      background: colors.surfaceElevated,
                      border: `1px solid ${colors.border}`,
                      color: colors.warning,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNav active="registry" onNavigate={setScreen} />
    </div>
  );
}
