import React, { useEffect, useMemo, useState } from "react";
import {
  Tag,
  HardHat,
  EyeOff,
  Loader2,
  Repeat,
  MessageCircle,
  ArrowLeft,
  Plus,
} from "lucide-react";
import { supabase } from "../supabaseClient";
import ReportButton from "../components/ReportButton";
import { colors } from "../styles/tokens";
import BottomNav from "../components/BottomNav";
import SearchBar from "../components/SearchBar";
import FilterChip from "../components/FilterChip";
import EmptyState from "../components/EmptyState";
import PrimaryButton from "../components/PrimaryButton";
import StatusBadge from "../components/StatusBadge";

// Vente & Échange : les pièces marquées avec un type d'annonce
// (listing_type non nul), toujours aussi visibles dans la Galerie
// (contrainte imposée côté serveur). Même restriction d'accès et même
// principe de pseudo verrouillé que la Galerie.
export default function Listings({ setScreen, lang, isAdmin, onContact }) {
  const isFr = lang === "fr";
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ok | restricted | error
  const [hidingId, setHidingId] = useState(null);
  const [typeFilter, setTypeFilter] = useState("all"); // all | vente | echange
  const [query, setQuery] = useState("");

  const load = async () => {
    setStatus("loading");
    const { data, error } = await supabase.rpc("get_public_listings");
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

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (typeFilter !== "all" && it.listing_type !== typeFilter) return false;
      if (!q) return true;
      return [it.model, it.manufacturer, it.branch].filter(Boolean).some((v) => String(v).toLowerCase().includes(q));
    });
  }, [items, typeFilter, query]);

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
      style={{ background: colors.background, color: colors.textPrimary, fontFamily: colors.fontSans, paddingBottom: "84px" }}
    >
      <div style={{ padding: "20px 20px 14px", display: "flex", alignItems: "center", gap: 10 }}>
        <button
          type="button"
          onClick={() => setScreen("home")}
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: colors.surface,
            border: `1px solid ${colors.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <ArrowLeft size={16} color={colors.textPrimary} />
        </button>
        <div>
          <h1 style={{ fontFamily: colors.fontSerif, fontSize: "26px", fontWeight: 600, letterSpacing: "-0.01em" }}>
            {isFr ? "Marché des collectionneurs" : "Collectors' market"}
          </h1>
        </div>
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
                ? "Sécurise ton compte (email + mot de passe) pour accéder aux annonces."
                : "Secure your account (email + password) to access listings."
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
            icon={Tag}
            title={isFr ? "Le marché des collectionneurs commence ici" : "The collectors' market starts here"}
            description={
              isFr
                ? "Déposez une annonce de vente ou d'échange depuis la fiche d'un de vos casques pour qu'elle apparaisse sur cette page."
                : "Post a sale or trade listing from one of your helmet's record for it to appear on this page."
            }
            actionLabel={isFr ? "Déposer une annonce" : "Post a listing"}
            actionIcon={Plus}
            onAction={() => setScreen("registry")}
          />
        )}

        {status === "ok" && items.length > 0 && (
          <>
            <div style={{ marginTop: 4, marginBottom: 14 }}>
              <SearchBar
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isFr ? "Rechercher un modèle, fabricant..." : "Search a model, manufacturer..."}
              />
            </div>
            <div style={{ display: "flex", gap: "8px", marginBottom: 18, overflowX: "auto" }}>
              <FilterChip label={isFr ? "Tout" : "All"} active={typeFilter === "all"} onClick={() => setTypeFilter("all")} />
              <FilterChip label={isFr ? "À vendre" : "For sale"} active={typeFilter === "vente"} onClick={() => setTypeFilter("vente")} />
              <FilterChip label={isFr ? "Échange" : "Trade"} active={typeFilter === "echange"} onClick={() => setTypeFilter("echange")} />
            </div>

            {filteredItems.length === 0 ? (
              <EmptyState
                icon={Tag}
                title={isFr ? "Aucune annonce ne correspond" : "No matching listings"}
                description={isFr ? "Essayez un autre terme de recherche ou un autre filtre." : "Try another search term or filter."}
              />
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                  gap: "16px",
                  paddingBottom: 20,
                }}
              >
                {filteredItems.map((it) => (
                  <div
                    key={it.id}
                    style={{
                      background: colors.surface,
                      border: `1px solid ${colors.border}`,
                      borderRadius: "16px",
                      overflow: "hidden",
                    }}
                  >
                    <a href={`/helmet/${it.id}`} target="_blank" rel="noopener noreferrer" style={{ display: "block" }}>
                      <div style={{ height: 180, background: colors.surfaceSecondary, position: "relative" }}>
                        {it.image_url_main ? (
                          <img
                            src={it.image_url_main}
                            alt={it.model}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        ) : (
                          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <HardHat size={36} color={colors.textTertiary} />
                          </div>
                        )}
                        <div style={{ position: "absolute", top: 10, left: 10 }}>
                          {it.listing_type === "vente" ? (
                            <StatusBadge status="success" label={isFr ? "À vendre" : "For sale"} />
                          ) : (
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 4,
                                padding: "4px 8px",
                                fontSize: "11px",
                                fontWeight: 600,
                                borderRadius: 6,
                                background: colors.warningBg,
                                border: `1px solid ${colors.warningBorder}`,
                                color: colors.warning,
                              }}
                            >
                              <Repeat size={11} /> {isFr ? "Échange" : "Trade"}
                            </span>
                          )}
                        </div>
                      </div>
                      <div style={{ padding: "14px 14px 4px" }}>
                        <h3 style={{ fontSize: "15px", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {it.model || (isFr ? "Modèle inconnu" : "Unknown model")}
                        </h3>
                        <p style={{ fontSize: "11.5px", color: colors.textSecondary, marginTop: 2, marginBottom: 8 }}>
                          {[it.manufacturer, it.branch].filter(Boolean).join(" · ") || "—"}
                        </p>

                        {it.listing_type === "vente" && it.listing_price && (
                          <p style={{ fontSize: "17px", fontWeight: 700, color: colors.success, marginBottom: 6 }}>{it.listing_price}</p>
                        )}
                        {it.listing_type === "echange" && it.listing_wanted && (
                          <p style={{ fontSize: "12px", color: colors.warning, marginBottom: 6, fontStyle: "italic" }}>
                            {isFr ? "Recherché : " : "Wanted: "}
                            {it.listing_wanted}
                          </p>
                        )}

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

      <BottomNav active="listings" onNavigate={setScreen} />
    </div>
  );
}
