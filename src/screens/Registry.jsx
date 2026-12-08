import React, { useMemo, useState } from "react";
import { Plus, Download, Loader2 } from "lucide-react";
import { generateHelmetPDF } from "../utils/pdfGenerator";
import { colors } from "../styles/tokens";
import BottomNav from "../components/BottomNav";
import SearchBar from "../components/SearchBar";
import HelmetCard from "../components/HelmetCard";

const BRANCHES = ["Heer", "Luftwaffe", "Kriegsmarine"];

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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return helmets.filter((h) => {
      if (branch !== "all" && h.branch !== branch) return false;
      if (!q) return true;
      return [h.model, h.manufacturer, h.lot_number]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [helmets, query, branch]);

  return (
    <div
      className="h-screen overflow-y-auto"
      style={{ background: colors.background, color: colors.textPrimary, fontFamily: colors.fontSans, paddingBottom: "84px" }}
    >
      <div style={{ padding: "20px 20px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h1 style={{ fontFamily: colors.fontSerif, fontSize: "28px", fontWeight: 600, letterSpacing: "-0.01em" }}>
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
            background: "#a87946",
            color: colors.textPrimary,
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
        {[{ key: "all", label: isFr ? "Tous" : "All" }, ...BRANCHES.map((b) => ({ key: b, label: b }))].map(
          ({ key, label }) => {
            const active = branch === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setBranch(key)}
                className="transition-all duration-200 active:scale-[0.96]"
                style={{
                  padding: "8px 16px",
                  borderRadius: colors.radiiPill || "9999px",
                  fontSize: "12.5px",
                  whiteSpace: "nowrap",
                  fontWeight: active ? 700 : 500,
                  background: active ? "#a87946" : "#1f1d1a",
                  color: active ? colors.textPrimary : "#c8c5be",
                  border: active ? "none" : "1px solid #3d3933",
                }}
              >
                {label}
              </button>
            );
          }
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px 10px" }}>
        <span style={{ fontSize: "13px", color: "#c8c5be" }}>
          {filtered.length} {isFr ? "casque(s)" : "helmet(s)"}
        </span>
      </div>

      <div style={{ padding: "0 20px 20px" }}>
        {filtered.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "60px 20px",
              border: "1px dashed rgba(255,255,255,0.15)",
              borderRadius: "16px",
            }}
          >
            <p style={{ fontSize: "16px", fontWeight: 600, marginBottom: "6px" }}>
              {isFr ? "Votre collection est vide" : "Your collection is empty"}
            </p>
            <p style={{ fontSize: "13px", color: colors.textSecondary, marginBottom: "18px" }}>
              {isFr ? "Ajoutez votre première pièce pour commencer votre registre." : "Add your first piece to start your registry."}
            </p>
            <button
              type="button"
              onClick={() => onEdit(null)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                background: `linear-gradient(135deg, ${colors.accentGradientFrom} 0%, ${colors.accentGradientTo} 100%)`,
                color: colors.textPrimary,
                fontWeight: 700,
                fontSize: "14px",
                border: "none",
                borderRadius: "12px",
                padding: "12px 20px",
              }}
            >
              <Plus size={16} /> {isFr ? "Ajouter un casque" : "Add a helmet"}
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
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

      <BottomNav active="registry" onNavigate={setScreen} />
    </div>
  );
}
