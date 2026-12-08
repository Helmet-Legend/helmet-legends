import React, { useMemo, useState } from "react";
import { Plus, Download, Loader2, Shield } from "lucide-react";
import { generateHelmetPDF } from "../utils/pdfGenerator";
import { colors } from "../styles/tokens";
import BottomNav from "../components/BottomNav";
import SearchBar from "../components/SearchBar";
import HelmetCard from "../components/HelmetCard";
import FilterChip from "../components/FilterChip";
import EmptyState from "../components/EmptyState";

const BRANCHES = ["Heer", "Luftwaffe", "Kriegsmarine"];
const SORTS = {
  recent: (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0),
  oldest: (a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0),
  model: (a, b) => (a.model || "").localeCompare(b.model || ""),
  manufacturer: (a, b) => (a.manufacturer || "").localeCompare(b.manufacturer || ""),
};

// --- ÉCRAN COLLECTION (Refonte "Musée Sombre / Archive Historique de Luxe") ---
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return helmets
      .filter((h) => {
        if (branch !== "all" && h.branch !== branch) return false;
        if (!q) return true;
        return [h.model, h.manufacturer, h.lot_number]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));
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
      style={{ background: colors.background, color: colors.textPrimary, fontFamily: colors.fontSans, paddingBottom: "84px" }}
    >
      <div className="lg:max-w-5xl lg:mx-auto">
      <div style={{ padding: "20px 20px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h1 style={{ fontFamily: colors.fontSerif, fontSize: "30px", fontWeight: 600, letterSpacing: "-0.01em" }}>
          {isFr ? "Ma collection" : "My collection"}
        </h1>
        <button
          type="button"
          onClick={() => onEdit(null)}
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
          aria-label={isFr ? "Ajouter un casque" : "Add a helmet"}
        >
          <Plus size={20} />
        </button>
      </div>

      <div style={{ padding: "0 20px" }}>
        <SearchBar
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isFr ? "Rechercher un casque..." : "Search a helmet..."}
        />
      </div>

      <div style={{ display: "flex", gap: "8px", padding: "14px 20px 4px", overflowX: "auto" }}>
        <FilterChip label={isFr ? "Tous" : "All"} active={branch === "all"} onClick={() => setBranch("all")} />
        {branches.map((b) => (
          <FilterChip key={b} label={b} active={branch === b} onClick={() => setBranch(b)} />
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px 10px" }}>
        <span style={{ fontSize: "13px", color: colors.textSecondary }}>
          {filtered.length} {isFr ? "casque(s)" : "helmet(s)"}
        </span>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          style={{
            background: "transparent",
            color: colors.textSecondary,
            fontSize: "12.5px",
            border: "none",
          }}
        >
          {Object.entries(sortLabels).map(([key, label]) => (
            <option key={key} value={key} style={{ background: colors.surface, color: colors.textPrimary }}>
              {isFr ? "Trier : " : "Sort: "}
              {label}
            </option>
          ))}
        </select>
      </div>

      <div style={{ padding: "0 20px 20px" }}>
        {filtered.length === 0 ? (
          <EmptyState
            icon={Shield}
            title={
              helmets.length === 0
                ? isFr ? "Votre collection est vide" : "Your collection is empty"
                : isFr ? "Aucun résultat" : "No results"
            }
            description={
              helmets.length === 0
                ? isFr
                  ? "Ajoutez votre première pièce pour commencer votre registre personnel de casques historiques."
                  : "Add your first piece to start your personal registry of historical helmets."
                : isFr
                  ? "Essayez un autre terme de recherche ou retirez les filtres actifs."
                  : "Try another search term or clear the active filters."
            }
            actionLabel={helmets.length === 0 ? (isFr ? "Ajouter un casque" : "Add a helmet") : undefined}
            actionIcon={Plus}
            onAction={() => onEdit(null)}
          />
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
              gap: "12px",
            }}
          >
            {filtered.map((h) => (
              <div key={h.id} style={{ position: "relative" }}>
                <HelmetCard
                  image={h.image_url_main}
                  model={h.model || (isFr ? "Modèle inconnu" : "Unknown model")}
                  code={[h.manufacturer, h.lot_number].filter(Boolean).join(" · ") || "—"}
                  status={isDocumented(h) ? "success" : "warning"}
                  statusLabel={isDocumented(h) ? (isFr ? "Documenté" : "Documented") : (isFr ? "À compléter" : "To complete")}
                  onClick={() => onEdit(h)}
                  onMenuClick={() => {
                    if (window.confirm(isFr ? "Supprimer cette pièce ?" : "Delete this piece?")) {
                      onDelete(h.id);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownloadPDF(h);
                  }}
                  style={{
                    position: "absolute",
                    bottom: 10,
                    right: 10,
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background: "rgba(0,0,0,0.55)",
                    border: "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  title={isFr ? "Export PDF" : "Export PDF"}
                >
                  {downloadingId === h.id ? (
                    <Loader2 size={14} color={colors.textPrimary} className="animate-spin" />
                  ) : (
                    <Download size={14} color={colors.textPrimary} />
                  )}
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
