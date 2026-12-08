import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Images,
  HardHat,
  EyeOff,
  Loader2,
  MessageCircle,
} from "lucide-react";
import galleryHelmetIcon from "../assets/gallery-helmet-icon.webp";
import { supabase } from "../supabaseClient";
import ReportButton from "../components/ReportButton";
import { colors } from "../styles/tokens";
import SearchBar from "../components/SearchBar";
import FilterChip from "../components/FilterChip";
import EmptyState from "../components/EmptyState";
import PrimaryButton from "../components/PrimaryButton";

const MODELS = ["M35", "M40", "M42"];
const BRANCHES = ["Heer", "Luftwaffe", "Kriegsmarine", "Waffen-SS", "Polizei"];

// Vitrine communautaire : uniquement les pièces publiées volontairement
// par leur propriétaire (opt-in, depuis la fiche de détail), réservée
// aux comptes sécurisés (get_public_gallery le vérifie aussi côté
// serveur). Le pseudo affiché est celui, définitif, choisi à
// l'inscription -- jamais le user_id ni un nom générique du site.
export default function Gallery({ setScreen, lang, isAdmin, onContact }) {
  const isFr = lang === "fr";
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ok | restricted | error
  const [hidingId, setHidingId] = useState(null);
  const [modelFilter, setModelFilter] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((it) => {
      if (modelFilter !== "all" && it.model !== modelFilter) return false;
      if (branchFilter !== "all" && it.branch !== branchFilter) return false;
      if (
        q &&
        !it.model?.toLowerCase().includes(q) &&
        !it.branch?.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [items, modelFilter, branchFilter, searchQuery]);

  const isFiltering =
    modelFilter !== "all" || branchFilter !== "all" || searchQuery.trim() !== "";

  const load = async () => {
    setStatus("loading");
    const { data, error } = await supabase.rpc("get_public_gallery");
    if (error) {
      setStatus(error.message?.includes("Réservé") ? "restricted" : "error");
      return;
    }
    setItems(data || []);
    setStatus("ok");
  };

  useEffect(() => {
    load();
  }, []);

  const handleHide = async (id) => {
    setHidingId(id);
    const { error } = await supabase.rpc("admin_hide_from_gallery", {
      p_helmet_id: id,
    });
    setHidingId(null);
    if (error) {
      alert("Erreur : " + error.message);
      return;
    }
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  return (
    <div
      className="h-screen overflow-y-auto"
      style={{ background: colors.background, color: colors.textPrimary, fontFamily: colors.fontSans, paddingBottom: 32 }}
    >
      <div style={{ padding: "20px 20px 14px", display: "flex", alignItems: "center", gap: 10 }}>
        <button
          type="button"
          onClick={() => setScreen("home")}
          style={{ width: 36, height: 36, borderRadius: "50%", background: colors.surface, border: `1px solid ${colors.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
        >
          <ArrowLeft size={16} color={colors.textPrimary} />
        </button>
        <img src={galleryHelmetIcon} alt="" style={{ height: 24, width: "auto" }} />
        <h1 style={{ fontFamily: colors.fontSerif, fontSize: "24px", fontWeight: 600 }}>
          {isFr ? "Galerie" : "Gallery"}
        </h1>
      </div>

      <div className="max-w-5xl mx-auto" style={{ padding: "0 20px" }}>
        {status === "loading" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "96px 0", color: colors.textSecondary }}>
            <Loader2 size={28} className="animate-spin" style={{ marginBottom: 12 }} />
            <p style={{ fontSize: "12.5px" }}>{isFr ? "Chargement..." : "Loading..."}</p>
          </div>
        )}

        {status === "restricted" && (
          <EmptyState
            icon={HardHat}
            title={isFr ? "Réservé aux comptes sécurisés" : "Members only"}
            description={
              isFr
                ? "Sécurise ton compte (email + mot de passe) pour accéder à la galerie."
                : "Secure your account (email + password) to access the gallery."
            }
            actionLabel={isFr ? "Mon compte" : "My account"}
            onAction={() => setScreen("account")}
          />
        )}

        {status === "error" && (
          <p style={{ textAlign: "center", padding: "96px 0", color: colors.textSecondary, fontSize: "13px" }}>
            {isFr ? "Une erreur est survenue." : "Something went wrong."}
          </p>
        )}

        {status === "ok" && items.length === 0 && (
          <EmptyState
            icon={Images}
            title={isFr ? "Aucune pièce publiée pour l'instant" : "No published pieces yet"}
            description={
              isFr
                ? "Les pièces publiées en vitrine par leurs propriétaires depuis leur fiche apparaîtront ici."
                : "Pieces published to the showcase by their owners from their record will appear here."
            }
          />
        )}

        {status === "ok" && items.length > 0 && (
          <>
            <div style={{ marginTop: 4, marginBottom: 14 }}>
              <SearchBar
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isFr ? "Rechercher par modèle ou arme..." : "Search by model or branch..."}
              />
            </div>

            <div style={{ display: "flex", gap: 8, marginBottom: 10, overflowX: "auto" }}>
              <FilterChip label={isFr ? "Tous les modèles" : "All models"} active={modelFilter === "all"} onClick={() => setModelFilter("all")} />
              {MODELS.map((m) => (
                <FilterChip key={m} label={m} active={modelFilter === m} onClick={() => setModelFilter(m)} />
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 18, overflowX: "auto" }}>
              <FilterChip label={isFr ? "Toutes les armes" : "All branches"} active={branchFilter === "all"} onClick={() => setBranchFilter("all")} />
              {BRANCHES.map((b) => (
                <FilterChip key={b} label={b} active={branchFilter === b} onClick={() => setBranchFilter(b)} />
              ))}
            </div>

            {isFiltering && (
              <p style={{ fontSize: "11px", textTransform: "uppercase", fontWeight: 700, color: colors.accent, letterSpacing: "0.05em", marginBottom: 14 }}>
                {filteredItems.length} {isFr ? "résultat(s)" : "result(s)"}
              </p>
            )}

            {filteredItems.length === 0 ? (
              <EmptyState
                icon={Images}
                title={isFr ? "Aucune pièce ne correspond" : "No matching pieces"}
                description={isFr ? "Essayez un autre terme de recherche ou un autre filtre." : "Try another search term or filter."}
              />
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16, paddingBottom: 20 }}>
                {filteredItems.map((it) => (
                  <div key={it.id} style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 16, overflow: "hidden" }}>
                    <a href={`/helmet/${it.id}`} target="_blank" rel="noopener noreferrer" style={{ display: "block" }}>
                      <div style={{ height: 180, background: colors.surfaceSecondary, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {it.image_url_main ? (
                          <img src={it.image_url_main} alt={it.model} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <HardHat size={36} color={colors.textTertiary} />
                        )}
                      </div>
                      <div style={{ padding: "14px 14px 4px" }}>
                        <h3 style={{ fontSize: "15px", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {it.model || (isFr ? "Modèle inconnu" : "Unknown model")}
                        </h3>
                        <p style={{ fontSize: "11.5px", color: colors.textSecondary, marginTop: 2, marginBottom: 8 }}>
                          {[it.manufacturer, it.branch].filter(Boolean).join(" · ") || "—"}
                        </p>
                        <p style={{ fontSize: "10.5px", color: colors.textTertiary, textTransform: "uppercase", fontWeight: 600 }}>
                          {isFr ? "Par" : "By"} {it.username}
                        </p>
                      </div>
                    </a>
                    <div style={{ padding: "8px 14px 14px" }}>
                      {!it.is_own && onContact && (
                        <PrimaryButton
                          variant="secondary"
                          icon={MessageCircle}
                          onClick={() => onContact(it.id)}
                          style={{ height: 38, fontSize: "12.5px" }}
                        >
                          {isFr ? "Contacter" : "Contact"}
                        </PrimaryButton>
                      )}
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleHide(it.id)}
                          disabled={hidingId === it.id}
                          style={{
                            marginTop: 8,
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 8,
                            padding: "8px 0",
                            border: `1px solid ${colors.errorBorder}`,
                            color: colors.error,
                            borderRadius: 10,
                            fontSize: "11px",
                            fontWeight: 600,
                            opacity: hidingId === it.id ? 0.4 : 1,
                          }}
                        >
                          {hidingId === it.id ? <Loader2 size={12} className="animate-spin" /> : <EyeOff size={12} />}
                          {isFr ? "Masquer (modération)" : "Hide (moderation)"}
                        </button>
                      )}
                      {!it.is_own && <ReportButton helmetId={it.id} lang={lang} />}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
