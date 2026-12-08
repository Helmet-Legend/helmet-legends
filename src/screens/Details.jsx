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
  BookOpen,
  Info,
  CircleDot,
  Share2,
  X,
  FileText,
  StickyNote,
} from "lucide-react";
import { translations } from "../data/translations";
import { generateHelmetPDF } from "../utils/pdfGenerator";
import { supabase } from "../supabaseClient";
import { colors } from "../styles/tokens";
import PrimaryButton from "../components/PrimaryButton";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";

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

// --- STATUT D'IDENTIFICATION (badge d'en-tête) ---
// "Documenté" : fabricant + numéro de lot + photo principale renseignés.
// "Identification à confirmer" : une hypothèse automatique existe mais
// n'a pas encore été validée par le propriétaire (jamais présentée
// comme une certification).
// "À compléter" : il manque des champs d'identification de base.
const identificationStatus = (helmet) => {
  if (helmet.expertise_message) return "confirm";
  if (helmet.manufacturer && helmet.lot_number && helmet.image_url_main) return "documented";
  return "incomplete";
};

function Row({ label, value }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        padding: "9px 0",
        borderBottom: `1px solid ${colors.border}`,
        fontSize: "13px",
      }}
    >
      <span style={{ color: colors.textSecondary, flexShrink: 0 }}>{label}</span>
      <span style={{ color: colors.textPrimary, fontWeight: 500, textAlign: "right" }}>{value}</span>
    </div>
  );
}

const TABS = [
  { key: "fiche", labelFr: "Fiche", labelEn: "Record" },
  { key: "photos", labelFr: "Photos", labelEn: "Photos" },
  { key: "notes", labelFr: "Notes", labelEn: "Notes" },
  { key: "documents", labelFr: "Documents", labelEn: "Documents" },
  { key: "historique", labelFr: "Historique", labelEn: "History" },
];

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
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [activePhoto, setActivePhoto] = useState(0);
  const [tab, setTab] = useState("fiche");
  const [lightbox, setLightbox] = useState(null);

  // --- HISTORIQUE DES MODIFICATIONS (Phase 7.4) ---
  // Strictement privé (RLS : propriétaire uniquement), jamais exposé
  // sur la fiche publique / le passeport. Chargé à l'ouverture de
  // l'onglet Historique, une seule fois.
  useEffect(() => {
    if (tab !== "historique" || !helmet?.id || historyLoaded) return;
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
        setHistoryLoaded(true);
      });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, helmet?.id]);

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
    { id: "main", url: helmet.image_url_main, label: isFr ? "Principale" : "Main" },
    { id: "front", url: helmet.image_url_front, label: isFr ? "Avant" : "Front" },
    { id: "left", url: helmet.image_url_left, label: isFr ? "Gauche" : "Left" },
    { id: "right", url: helmet.image_url_right, label: isFr ? "Droite" : "Right" },
    { id: "interior", url: helmet.image_url_interior, label: isFr ? "Intérieure" : "Interior" },
  ].filter((p) => p.url);

  const handlePDF = async () => {
    try {
      await generateHelmetPDF(helmet, lang);
    } catch (e) {
      console.error(e);
      alert("Erreur PDF : " + e.message);
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/helmet/${helmet.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: helmet.model, url });
        return;
      } catch (e) {
        // annulé par l'utilisateur — rien à faire
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      alert(isFr ? "Lien copié." : "Link copied.");
    } catch (e) {
      // clipboard indisponible : pas grave
    }
  };

  const status = identificationStatus(helmet);
  const statusMeta = {
    documented: { kind: "success", label: isFr ? "Documenté" : "Documented" },
    confirm: { kind: "warning", label: isFr ? "Identification à confirmer" : "Identification to confirm" },
    incomplete: { kind: "warning", label: isFr ? "À compléter" : "To complete" },
  }[status];

  const identificationRows = [
    { label: isFr ? "Modèle" : "Model", value: helmet.model },
    { label: labels.labelFactory || (isFr ? "Fabricant" : "Manufacturer"), value: helmet.manufacturer },
    { label: labels.labelLot || (isFr ? "Numéro de lot" : "Lot number"), value: helmet.lot_number },
    { label: isFr ? "Branche" : "Branch", value: helmet.branch },
    { label: labels.labelSize || (isFr ? "Taille de coque" : "Shell size"), value: helmet.shell_size },
    { label: isFr ? "Taille de coiffe" : "Liner size", value: helmet.liner_size },
    { label: isFr ? "Décalcomanie" : "Decal", value: helmet.decals },
    { label: isFr ? "Jugulaire" : "Chinstrap", value: helmet.chinstrap_state },
    {
      label: isFr ? "État (peinture)" : "State (paint)",
      value: helmet.paint_condition ? (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, justifyContent: "flex-end" }}>
          <CircleDot size={8} color={colors.success} />
          {helmet.paint_condition}
        </span>
      ) : null,
    },
    { label: isFr ? "État (coiffe)" : "State (liner)", value: helmet.liner_condition },
  ].filter((r) => r.value);

  return (
    <div
      className="h-screen overflow-y-auto"
      style={{ background: colors.background, color: colors.textPrimary, fontFamily: colors.fontSans, paddingBottom: "92px" }}
    >
      {/* --- EN-TÊTE PHOTOGRAPHIQUE --- */}
      <div style={{ position: "relative", height: "300px", background: "#000" }}>
        {photos.length > 0 ? (
          <img
            src={photos[activePhoto]?.url}
            alt={helmet.model}
            onClick={() => setLightbox(photos[activePhoto]?.url)}
            style={{ width: "100%", height: "100%", objectFit: "cover", cursor: "zoom-in" }}
          />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: 0.3 }}>
            <HardHat size={48} />
          </div>
        )}
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(0deg, ${colors.background} 0%, transparent 45%)`, pointerEvents: "none" }} />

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
            onClick={handleShare}
            style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(14,14,15,0.65)", display: "flex", alignItems: "center", justifyContent: "center", border: "none" }}
            aria-label={isFr ? "Partager" : "Share"}
          >
            <Share2 size={15} color={colors.textPrimary} />
          </button>
          <button
            type="button"
            onClick={handlePDF}
            style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(14,14,15,0.65)", display: "flex", alignItems: "center", justifyContent: "center", border: "none" }}
            aria-label={isFr ? "Exporter en PDF" : "Export PDF"}
          >
            <Download size={15} color={colors.textPrimary} />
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

      <div style={{ padding: "16px 20px 0", maxWidth: 720, margin: "0 auto" }}>
        <div style={{ fontFamily: colors.fontSerif, fontSize: "26px", fontWeight: 600, letterSpacing: "-0.01em" }}>
          {helmet.model}
        </div>
        <div style={{ fontSize: "13px", color: colors.textSecondary, marginTop: 3 }}>
          {[helmet.manufacturer, helmet.branch].filter(Boolean).join(" • ") || (isFr ? "Fiche technique" : "Technical sheet")}
        </div>

        <div style={{ marginTop: 12 }}>
          <StatusBadge status={statusMeta.kind} label={statusMeta.label} />
        </div>

        {/* --- ONGLETS --- */}
        <div
          style={{
            display: "flex",
            gap: 4,
            marginTop: 20,
            borderBottom: `1px solid ${colors.border}`,
            overflowX: "auto",
          }}
        >
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                style={{
                  flexShrink: 0,
                  padding: "10px 14px",
                  fontSize: "13px",
                  fontWeight: active ? 700 : 500,
                  color: active ? colors.textPrimary : colors.textSecondary,
                  borderBottom: active ? `2px solid ${colors.accent}` : "2px solid transparent",
                  minHeight: 44,
                }}
              >
                {isFr ? t.labelFr : t.labelEn}
              </button>
            );
          })}
        </div>

        {/* --- ONGLET FICHE --- */}
        {tab === "fiche" && (
          <div style={{ paddingTop: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "15px", fontWeight: 600, marginBottom: 8 }}>
              <HardHat size={16} color={colors.accent} />
              {isFr ? "Identification" : "Identification"}
            </div>
            {identificationRows.length > 0 ? (
              identificationRows.map((r) => <Row key={r.label} label={r.label} value={r.value} />)
            ) : (
              <EmptyState
                icon={FileText}
                title={isFr ? "Fiche à compléter" : "Record to complete"}
                description={isFr ? "Aucune information d'identification renseignée pour le moment." : "No identification information recorded yet."}
              />
            )}

            {helmet.expertise_message && (
              <div style={{ marginTop: 16, padding: 14, background: colors.warningBg, border: `1px solid ${colors.warningBorder}`, borderRadius: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "12.5px", fontWeight: 600, color: colors.warning, marginBottom: 4 }}>
                  <Info size={14} />
                  {isFr ? "Hypothèse d'identification (automatique)" : "Identification hypothesis (automatic)"}
                </div>
                <p style={{ fontSize: "12.5px", color: colors.warning, lineHeight: 1.6 }}>{helmet.expertise_message}</p>
                <p style={{ fontSize: "10.5px", color: colors.textTertiary, marginTop: 6, fontStyle: "italic" }}>
                  {isFr
                    ? "Généré automatiquement à partir des champs renseignés ci-dessus — une hypothèse, pas une certification d'authenticité."
                    : "Generated automatically from the fields above — a hypothesis, not a certificate of authenticity."}
                </p>
              </div>
            )}
          </div>
        )}

        {/* --- ONGLET PHOTOS --- */}
        {tab === "photos" && (
          <div style={{ paddingTop: 18 }}>
            {photos.length === 0 ? (
              <EmptyState
                icon={Camera}
                title={isFr ? "Aucune photo" : "No photos"}
                description={isFr ? "Ajoutez des photos pour documenter cette pièce sous tous ses angles." : "Add photos to document this piece from every angle."}
                actionLabel={isFr ? "Ajouter des photos" : "Add photos"}
                actionIcon={Camera}
                onAction={onEdit}
              />
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 10 }}>
                {photos.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setLightbox(p.url)}
                    style={{ position: "relative", aspectRatio: "1 / 1", borderRadius: 10, overflow: "hidden", border: `1px solid ${colors.border}`, padding: 0 }}
                  >
                    <img src={p.url} alt={p.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    <span
                      style={{
                        position: "absolute",
                        bottom: 4,
                        left: 4,
                        right: 4,
                        fontSize: "9.5px",
                        color: colors.textPrimary,
                        background: "rgba(14,14,15,0.65)",
                        borderRadius: 4,
                        padding: "2px 4px",
                        textAlign: "center",
                      }}
                    >
                      {p.label}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- ONGLET NOTES --- */}
        {tab === "notes" && (
          <div style={{ paddingTop: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "15px", fontWeight: 600, marginBottom: 10 }}>
              <StickyNote size={16} color={colors.accent} />
              {isFr ? "Observations du propriétaire" : "Owner's observations"}
            </div>
            {helmet.description ? (
              <div style={{ padding: 14, background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 12 }}>
                <p style={{ fontSize: "13px", lineHeight: 1.7, color: colors.textPrimary, whiteSpace: "pre-wrap" }}>{helmet.description}</p>
              </div>
            ) : (
              <EmptyState
                icon={StickyNote}
                title={isFr ? "Aucune note" : "No notes"}
                description={
                  isFr
                    ? "Ajoutez vos observations personnelles sur cette pièce depuis la fiche de modification."
                    : "Add your personal observations about this piece from the edit record."
                }
                actionLabel={isFr ? "Modifier la fiche" : "Edit record"}
                actionIcon={Edit3}
                onAction={onEdit}
              />
            )}
          </div>
        )}

        {/* --- ONGLET DOCUMENTS --- */}
        {tab === "documents" && (
          <div style={{ paddingTop: 18 }}>
            <EmptyState
              icon={BookOpen}
              title={isFr ? "Fonctionnalité à venir" : "Coming soon"}
              description={
                isFr
                  ? "L'ajout de documents et de sources historiques associés à une pièce n'est pas encore disponible dans Helmet Legends."
                  : "Attaching documents and historical sources to a piece is not available in Helmet Legends yet."
              }
            />
          </div>
        )}

        {/* --- ONGLET HISTORIQUE --- */}
        {tab === "historique" && (
          <div style={{ paddingTop: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "15px", fontWeight: 600, marginBottom: 10 }}>
              <History size={16} color={colors.accent} />
              {isFr ? "Historique des modifications" : "Modification history"}
            </div>
            {historyLoading && (
              <p style={{ fontSize: "12px", color: colors.textSecondary }}>{isFr ? "Chargement…" : "Loading…"}</p>
            )}
            {!historyLoading && historyLoaded && history.length === 0 && (
              <EmptyState
                icon={History}
                title={isFr ? "Aucune modification" : "No changes"}
                description={
                  isFr
                    ? "Aucune modification enregistrée depuis la création de la fiche."
                    : "No changes recorded since this record was created."
                }
              />
            )}
            {history.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {history.map((entry) => {
                  const fieldLabel = HISTORY_FIELD_LABELS[isFr ? "fr" : "en"][entry.field_name] || entry.field_name;
                  return (
                    <div key={entry.id} style={{ padding: 12, background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 10, fontSize: "12px" }}>
                      <p style={{ color: colors.accent, fontWeight: 600 }}>
                        {fieldLabel}{" "}
                        <span style={{ color: colors.textTertiary, fontWeight: 400, fontSize: "10.5px" }}>
                          {new Date(entry.changed_at).toLocaleString(isFr ? "fr-FR" : "en-US")}
                        </span>
                      </p>
                      <p style={{ color: colors.textSecondary, marginTop: 4 }}>
                        {entry.old_value || (isFr ? "(vide)" : "(empty)")} → {entry.new_value || (isFr ? "(vide)" : "(empty)")}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* --- STATUT DE PARTAGE / ANNONCE (toujours visible, indépendant des onglets) --- */}
        {isUpgraded ? (
          <div style={{ marginTop: 28, borderTop: `1px solid ${colors.border}`, paddingTop: 20 }}>
            <p style={{ fontSize: "11px", textTransform: "uppercase", fontWeight: 700, color: colors.accent, letterSpacing: "0.08em", marginBottom: 10 }}>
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
                      color: active ? colors.background : colors.textSecondary,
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
          <p style={{ fontSize: "11px", color: colors.textTertiary, textAlign: "center", marginTop: 24, fontStyle: "italic" }}>
            {isFr
              ? "Sécurise ton compte pour publier cette pièce dans la galerie ou en annonce."
              : "Secure your account to publish this piece to the gallery or as a listing."}
          </p>
        )}
      </div>

      {/* --- VISIONNEUSE PLEIN ÉCRAN --- */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.92)",
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            style={{ position: "absolute", top: 20, right: 20, width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.1)", border: "none", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <X size={18} color={colors.textPrimary} />
          </button>
          <img src={lightbox} alt={helmet.model} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: 8 }} />
        </div>
      )}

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
          onClick={onEdit}
          className="transition-all duration-200 active:scale-[0.98]"
          style={{
            height: 46,
            borderRadius: 10,
            background: colors.surface,
            border: `1px solid ${colors.border}`,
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
          {isFr ? "Ajouter des photos" : "Add photos"}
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
