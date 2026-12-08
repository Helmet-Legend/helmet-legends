import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  Edit3,
  Download,
  Camera,
  HardHat,
  Loader2,
  EyeOff,
  Images,
  Banknote,
  Repeat,
  History,
  ChevronDown,
  ChevronUp,
  User,
  BookOpen,
  Info,
  CircleDot,
} from "lucide-react";
import { translations } from "../data/translations";
import { generateHelmetPDF } from "../utils/pdfGenerator";
import { supabase } from "../supabaseClient";
import { colors } from "../styles/tokens";
import PrimaryButton from "../components/PrimaryButton";

// --- LIBELLÉS DES CHAMPS POUR L'HISTORIQUE (7.4) ---
const HISTORY_FIELD_LABELS = {
  fr: {
    model: "Modèle",
    manufacturer: "Fabricant",
    lot_number: "Numéro de lot",
    branch: "Branche",
    shell_size: "Taille de coque",
    liner_size: "Taille de coiffe",
    paint_condition: "Peinture",
    liner_condition: "État de la coiffe",
    chinstrap_state: "Jugulaire",
    decals: "Décalcomanie",
    description: "Observations personnelles",
    image_url_main: "Photo principale",
    image_url_front: "Photo avant",
    image_url_left: "Photo gauche",
    image_url_right: "Photo droite",
    image_url_interior: "Photo intérieure",
  },
  en: {
    model: "Model",
    manufacturer: "Manufacturer",
    lot_number: "Lot number",
    branch: "Branch",
    shell_size: "Shell size",
    liner_size: "Liner size",
    paint_condition: "Paint",
    liner_condition: "Liner condition",
    chinstrap_state: "Chinstrap",
    decals: "Decal",
    description: "Personal observations",
    image_url_main: "Main photo",
    image_url_front: "Front photo",
    image_url_left: "Left photo",
    image_url_right: "Right photo",
    image_url_interior: "Interior photo",
  },
};

const statusFromHelmet = (helmet) =>
  helmet.listing_type === "vente"
    ? "sale"
    : helmet.listing_type === "echange"
    ? "trade"
    : helmet.is_public
    ? "showcase"
    : "none";

function Row({ label, value }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "9px 0",
        borderBottom: `1px solid ${colors.graphiteLight}`,
        fontSize: "13px",
      }}
    >
      <span style={{ color: colors.textSecondary }}>{label}</span>
      <span style={{ color: colors.textPrimary, fontWeight: 500 }}>{value}</span>
    </div>
  );
}

export default function Details({
  setScreen,
  helmet,
  onEdit,
  lang,
  isUpgraded,
  onUpdateListing,
}) {
  const labels = translations[lang]?.add || {};
  const isFr = lang === "fr";
  const [publishing, setPublishing] = useState(false);
  const [listingStatus, setListingStatus] = useState(() =>
    helmet ? statusFromHelmet(helmet) : "none"
  );
  const [price, setPrice] = useState(helmet?.listing_price || "");
  const [wanted, setWanted] = useState(helmet?.listing_wanted || "");
  const [history, setHistory] = useState([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [activePhoto, setActivePhoto] = useState(0);

  // --- HISTORIQUE DES MODIFICATIONS (Phase 7.4) ---
  // Strictement privé (RLS : propriétaire uniquement), jamais exposé
  // sur la fiche publique / le passeport.
  useEffect(() => {
    if (!historyOpen || !helmet?.id || history.length > 0) return;
    let mounted = true;
    setHistoryLoading(true);
    supabase
      .from("helmet_history")
      .select("*")
      .eq("helmet_id", helmet.id)
      .order("changed_at", { ascending: false })
      .then(({ data, error }) => {
        if (!mounted) return;
        if (!error) setHistory(data || []);
        setHistoryLoading(false);
      });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historyOpen, helmet?.id]);

  if (!helmet) return null;

  const savedStatus = statusFromHelmet(helmet);
  const isDirty =
    listingStatus !== savedStatus ||
    (listingStatus === "sale" && price !== (helmet.listing_price || "")) ||
    (listingStatus === "trade" && wanted !== (helmet.listing_wanted || ""));

  const handleSaveListing = async () => {
    setPublishing(true);
    await onUpdateListing(helmet.id, listingStatus, { price, wanted });
    setPublishing(false);
  };

  const photos = [
    { id: "main", url: helmet.image_url_main },
    { id: "front", url: helmet.image_url_front },
    { id: "left", url: helmet.image_url_left },
    { id: "right", url: helmet.image_url_right },
    { id: "interior", url: helmet.image_url_interior },
  ].filter((p) => p.url);

  const handlePDF = async () => {
    try {
      await generateHelmetPDF(helmet, lang);
    } catch (e) {
      console.error(e);
      alert("Erreur PDF : " + e.message);
    }
  };

  return (
    <div
      className="h-screen overflow-y-auto"
      style={{ background: colors.background, color: colors.textPrimary, fontFamily: colors.fontSans, paddingBottom: "92px" }}
    >
      {/* --- GALERIE HERO (bord-à-bord) --- */}
      <div style={{ position: "relative", height: "280px", background: "#000" }}>
        {photos.length > 0 ? (
          <img
            src={photos[activePhoto]?.url}
            alt={helmet.model}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: 0.3 }}>
            <HardHat size={48} />
          </div>
        )}
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(0deg, ${colors.background} 0%, transparent 45%)` }} />

        <button
          type="button"
          onClick={() => setScreen("registry")}
          style={{ position: "absolute", top: 16, left: 16, width: 34, height: 34, borderRadius: "50%", background: "rgba(14,14,15,0.65)", display: "flex", alignItems: "center", justifyContent: "center", border: "none" }}
        >
          <ChevronLeft size={18} color={colors.textPrimary} />
        </button>

        <div style={{ position: "absolute", top: 16, right: 16, display: "flex", gap: 8 }}>
          <button
            type="button"
            onClick={handlePDF}
            style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(14,14,15,0.65)", display: "flex", alignItems: "center", justifyContent: "center", border: "none" }}
            aria-label={isFr ? "Exporter en PDF" : "Export PDF"}
          >
            <Download size={15} color={colors.textPrimary} />
          </button>
          <button
            type="button"
            onClick={onEdit}
            style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(14,14,15,0.65)", display: "flex", alignItems: "center", justifyContent: "center", border: "none" }}
            aria-label={isFr ? "Modifier" : "Edit"}
          >
            <Edit3 size={15} color={colors.textPrimary} />
          </button>
        </div>

        {photos.length > 1 && (
          <div style={{ position: "absolute", bottom: 12, right: 16, background: "rgba(14,14,15,0.7)", borderRadius: 8, padding: "3px 9px", fontSize: 11, color: colors.textSecondary }}>
            {activePhoto + 1} / {photos.length}
          </div>
        )}
      </div>

      {photos.length > 1 && (
        <div style={{ display: "flex", gap: 8, padding: "10px 20px 0", overflowX: "auto" }}>
          {photos.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActivePhoto(i)}
              style={{
                width: 48,
                height: 48,
                borderRadius: 8,
                overflow: "hidden",
                border: i === activePhoto ? `2px solid ${colors.accent}` : `1px solid ${colors.border}`,
                flexShrink: 0,
                padding: 0,
              }}
            >
              <img src={p.url} alt={p.id} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </button>
          ))}
        </div>
      )}

      <div style={{ padding: "16px 20px 0" }}>
        <div style={{ fontFamily: colors.fontSerif, fontSize: "26px", fontWeight: 600, letterSpacing: "-0.01em" }}>
          {helmet.model}
        </div>
        <div style={{ fontSize: "13px", color: colors.textSecondary, marginTop: 3 }}>
          {[helmet.manufacturer, helmet.branch].filter(Boolean).join(" • ") || (isFr ? "Fiche technique" : "Technical sheet")}
        </div>

        {helmet.expertise_message && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: colors.warningBg,
              border: `1px solid ${colors.warningBorder}`,
              borderRadius: 10,
              padding: "10px 12px",
              marginTop: 14,
            }}
          >
            <Info size={14} color={colors.warning} />
            <span style={{ fontSize: "12.5px", color: colors.warning }}>
              {isFr ? "Identification à confirmer" : "Identification to confirm"}
            </span>
          </div>
        )}

        {/* --- IDENTIFICATION --- */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 22, fontSize: "15px", fontWeight: 600 }}>
          <HardHat size={16} color={colors.accent} />
          {isFr ? "Identification" : "Identification"}
        </div>
        <div style={{ marginTop: 8 }}>
          <Row label={labels.labelFactory || (isFr ? "Fabricant" : "Manufacturer")} value={helmet.manufacturer || "—"} />
          <Row label={labels.labelLot || (isFr ? "Numéro de lot" : "Lot number")} value={helmet.lot_number || "—"} />
          <Row label={isFr ? "Branche" : "Branch"} value={helmet.branch || "—"} />
          <Row label={labels.labelSize || (isFr ? "Taille de coque" : "Shell size")} value={helmet.shell_size || "—"} />
          <Row label={isFr ? "Taille de coiffe" : "Liner size"} value={helmet.liner_size || "—"} />
          <Row
            label={isFr ? "État (peinture)" : "State (paint)"}
            value={
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <CircleDot size={8} color={colors.success} />
                {helmet.paint_condition || "—"}
              </span>
            }
          />
        </div>

        {/* --- OBSERVATIONS DU PROPRIÉTAIRE (données réelles, jamais inventées) --- */}
        <button
          type="button"
          onClick={() => {}}
          style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 0", borderBottom: `1px solid ${colors.graphiteLight}`, marginTop: 10, fontSize: "13.5px", fontWeight: 600 }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <User size={15} color={colors.accent} />
            {isFr ? "Observations" : "Observations"}
          </span>
        </button>
        <div style={{ padding: "12px 0", fontSize: "13px", lineHeight: 1.6, color: colors.textSecondary, borderBottom: `1px solid ${colors.graphiteLight}` }}>
          {helmet.description ||
            (isFr ? "Aucune observation personnelle renseignée pour cette pièce." : "No personal observation recorded for this item.")}
        </div>

        {helmet.expertise_message && (
          <div style={{ padding: "14px 0", borderBottom: `1px solid ${colors.graphiteLight}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "13.5px", fontWeight: 600, marginBottom: 6 }}>
              <BookOpen size={15} color={colors.accent} />
              {isFr ? "Hypothèse d'identification (automatique)" : "Identification hypothesis (automatic)"}
            </div>
            <p style={{ fontSize: "12.5px", color: colors.warning, lineHeight: 1.6 }}>{helmet.expertise_message}</p>
            <p style={{ fontSize: "10.5px", color: colors.textTertiary, marginTop: 6, fontStyle: "italic" }}>
              {isFr
                ? "Généré automatiquement à partir des champs renseignés ci-dessus — une hypothèse, pas une certification."
                : "Generated automatically from the fields above — a hypothesis, not a certification."}
            </p>
          </div>
        )}

        {/* --- HISTORIQUE (accordéon, Phase 7.4) --- */}
        <button
          type="button"
          onClick={() => setHistoryOpen((v) => !v)}
          style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 0", borderBottom: `1px solid ${colors.graphiteLight}`, fontSize: "13.5px", fontWeight: 600 }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <History size={15} color={colors.accent} />
            {isFr ? "Historique" : "History"}
          </span>
          {historyOpen ? <ChevronUp size={14} color={colors.textSecondary} /> : <ChevronDown size={14} color={colors.textSecondary} />}
        </button>
        {historyOpen && (
          <div style={{ padding: "12px 0", borderBottom: `1px solid ${colors.graphiteLight}` }}>
            {historyLoading && <p style={{ fontSize: "12px", color: colors.textSecondary }}>{isFr ? "Chargement…" : "Loading…"}</p>}
            {!historyLoading && history.length === 0 && (
              <p style={{ fontSize: "12px", color: colors.textSecondary }}>
                {isFr ? "Aucune modification enregistrée depuis la création de la fiche." : "No changes recorded since this record was created."}
              </p>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {history.map((entry) => {
                const fieldLabel = HISTORY_FIELD_LABELS[isFr ? "fr" : "en"][entry.field_name] || entry.field_name;
                return (
                  <div key={entry.id} style={{ fontSize: "12px" }}>
                    <p style={{ color: colors.accent, fontWeight: 600 }}>
                      {fieldLabel}{" "}
                      <span style={{ color: colors.textTertiary, fontWeight: 400, fontSize: "10.5px" }}>
                        {new Date(entry.changed_at).toLocaleString(isFr ? "fr-FR" : "en-US")}
                      </span>
                    </p>
                    <p style={{ color: colors.textSecondary }}>
                      {entry.old_value || (isFr ? "(vide)" : "(empty)")} → {entry.new_value || (isFr ? "(vide)" : "(empty)")}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* --- STATUT DE PARTAGE / ANNONCE --- */}
        {isUpgraded ? (
          <div style={{ marginTop: 20 }}>
            <p style={{ fontSize: "11px", textTransform: "uppercase", fontWeight: 700, color: colors.accent, letterSpacing: "0.08em", marginBottom: 8 }}>
              {isFr ? "Statut de la pièce" : "Piece status"}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
              {[
                { id: "none", label: isFr ? "Privée" : "Private", icon: EyeOff },
                { id: "showcase", label: isFr ? "Vitrine" : "Showcase", icon: Images },
                { id: "sale", label: isFr ? "À vendre" : "For sale", icon: Banknote },
                { id: "trade", label: isFr ? "Échange" : "Trade", icon: Repeat },
              ].map((opt) => {
                const active = listingStatus === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setListingStatus(opt.id)}
                    className="transition-all duration-200 active:scale-[0.98]"
                    style={{
                      padding: "12px",
                      borderRadius: 10,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      fontSize: "11px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                      background: active ? colors.accent : colors.surface,
                      color: active ? "#20160a" : colors.textSecondary,
                      border: active ? "none" : `1px solid ${colors.border}`,
                    }}
                  >
                    <opt.icon size={14} />
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {listingStatus === "sale" && (
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder={isFr ? "Prix (ex: 150€)" : "Price (e.g. €150)"}
                style={{ width: "100%", background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 12, padding: "12px 14px", fontSize: "14px", color: colors.textPrimary, marginBottom: 10 }}
              />
            )}
            {listingStatus === "trade" && (
              <input
                type="text"
                value={wanted}
                onChange={(e) => setWanted(e.target.value)}
                placeholder={isFr ? "Recherché en échange..." : "Wanted in trade..."}
                style={{ width: "100%", background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 12, padding: "12px 14px", fontSize: "14px", color: colors.textPrimary, marginBottom: 10 }}
              />
            )}

            <PrimaryButton onClick={handleSaveListing} style={{ opacity: publishing || !isDirty ? 0.4 : 1, pointerEvents: publishing || !isDirty ? "none" : "auto" }}>
              {publishing && <Loader2 size={16} className="animate-spin" />}
              {isFr ? "Enregistrer" : "Save"}
            </PrimaryButton>

            {listingStatus !== "none" && (
              <p style={{ fontSize: "10.5px", color: colors.textTertiary, lineHeight: 1.6, marginTop: 12, fontStyle: "italic" }}>
                {isFr
                  ? "Ce document présente les informations enregistrées par le propriétaire et les sources associées. Il ne constitue pas, à lui seul, un certificat d'authenticité. Le partage reste révocable à tout moment en repassant sur « Privée »."
                  : "This document presents the information recorded by the owner and the associated sources. On its own, it does not constitute a certificate of authenticity. Sharing stays revocable at any time by switching back to \"Private\"."}
              </p>
            )}
          </div>
        ) : (
          <p style={{ fontSize: "11px", color: colors.textTertiary, textAlign: "center", marginTop: 20, fontStyle: "italic" }}>
            {isFr
              ? "Sécurise ton compte pour publier cette pièce dans la galerie ou en annonce."
              : "Secure your account to publish this piece to the gallery or as a listing."}
          </p>
        )}
      </div>

      {/* --- FOOTER D'ACTIONS FIXE --- */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          padding: "12px 16px",
          paddingBottom: "calc(12px + env(safe-area-inset-bottom))",
          background: colors.background,
          borderTop: `1px solid ${colors.border}`,
        }}
      >
        <button
          type="button"
          onClick={handlePDF}
          className="transition-all duration-200 active:scale-[0.98]"
          style={{
            height: 46,
            borderRadius: 10,
            background: colors.surface,
            border: `1px solid #3a3a3d`,
            color: colors.textPrimary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            fontSize: "13.5px",
            fontWeight: 600,
          }}
        >
          <Camera size={15} />
          {isFr ? "Exporter en PDF" : "Export PDF"}
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="transition-all duration-200 active:scale-[0.98]"
          style={{
            height: 46,
            borderRadius: 10,
            background: `linear-gradient(135deg, ${colors.accentGradientFrom} 0%, ${colors.accentGradientTo} 100%)`,
            border: "none",
            color: colors.textPrimary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            fontSize: "13.5px",
            fontWeight: 700,
          }}
        >
          <Edit3 size={15} />
          {isFr ? "Modifier la fiche" : "Edit record"}
        </button>
      </div>
    </div>
  );
}
