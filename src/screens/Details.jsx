import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  Edit3,
  Download,
  Printer,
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
} from "lucide-react";
import { translations } from "../data/translations";
import { generateHelmetPDF } from "../utils/pdfGenerator";
import { supabase } from "../supabaseClient";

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
    <div className="h-screen overflow-y-auto bg-[#1a1812] font-serif text-[#d0c7a8] relative">
      {/* Header */}
      <div className="sticky top-0 left-0 right-0 z-30 p-4 md:p-6 flex justify-between items-center bg-black/60 backdrop-blur-lg border-b border-amber-900/20">
        <button
          onClick={() => setScreen("registry")}
          className="p-2 bg-[#2a2822] rounded-full border border-[#3a3832] hover:bg-amber-900 transition-colors"
        >
          <ChevronLeft size={24} />
        </button>

        <div className="text-center">
          <h2 className="text-xl md:text-2xl font-black italic uppercase text-[#f0ede0] leading-none">
            {helmet.model}
          </h2>
          <p className="text-[9px] uppercase tracking-[0.3em] text-amber-500 font-bold">
            {isFr ? "Fiche Technique" : "Technical Sheet"}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onEdit}
            className="p-2 bg-amber-600 rounded-full text-[#1a1812] shadow-lg hover:scale-105 transition-transform"
          >
            <Edit3 size={20} />
          </button>
          <button
            onClick={handlePDF}
            className="p-2 bg-amber-800 rounded-full text-[#f0ede0] shadow-lg hover:scale-105 transition-transform"
          >
            <Download size={20} />
          </button>
        </div>
      </div>

      {/* Contenu */}
      <div className="flex flex-col lg:flex-row lg:h-[calc(100vh-88px)]">
        {/* Galerie Photo */}
        <div className="w-full lg:w-1/2 bg-black flex items-center justify-center relative h-[50vh] lg:h-full border-b lg:border-b-0 lg:border-r border-amber-900/30">
          <div className="flex overflow-x-auto snap-x snap-mandatory h-full w-full no-scrollbar">
            {photos.length > 0 ? (
              photos.map((photo) => (
                <div
                  key={photo.id}
                  className="flex-shrink-0 w-full h-full snap-center flex items-center justify-center p-4"
                >
                  <img
                    src={photo.url}
                    alt={photo.id}
                    className="max-w-full max-h-full object-contain shadow-2xl"
                  />
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-1 bg-black/60 backdrop-blur-sm border border-amber-900/30 rounded-full text-[9px] uppercase font-black tracking-widest text-amber-500">
                    {isFr ? "Vue" : "View"} : {photo.id}
                  </div>
                </div>
              ))
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center opacity-20">
                <HardHat size={64} />
                <p className="mt-4 uppercase font-black tracking-widest text-xs">
                  {isFr ? "Aucun visuel" : "No visuals"}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Informations */}
        <div className="w-full lg:w-1/2 bg-[#2a2822] p-6 lg:p-12 lg:overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="p-4 bg-[#1a1812] rounded-xl border border-amber-900/20">
              <p className="text-[9px] uppercase font-black opacity-40 mb-1 tracking-tighter">
                {labels.labelFactory}
              </p>
              <p className="text-base font-bold text-amber-500">
                {helmet.manufacturer || "N/A"}
              </p>
            </div>
            <div className="p-4 bg-[#1a1812] rounded-xl border border-amber-900/20">
              <p className="text-[9px] uppercase font-black opacity-40 mb-1 tracking-tighter">
                {isFr ? "Branche" : "Branch"}
              </p>
              <p className="text-base font-bold text-amber-500">
                {helmet.branch || "N/A"}
              </p>
            </div>
            <div className="p-4 bg-[#1a1812] rounded-xl border border-amber-900/20">
              <p className="text-[9px] uppercase font-black opacity-40 mb-1 tracking-tighter">
                {labels.labelLot}
              </p>
              <p className="text-base font-bold text-amber-500">
                {helmet.lot_number || "N/A"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-8">
            {[
              { label: labels.labelSize, val: helmet.shell_size },
              {
                label: isFr ? "Taille Coiffe" : "Liner Size",
                val: helmet.liner_size,
              },
              {
                label: isFr ? "Peinture" : "Paint",
                val: helmet.paint_condition,
              },
            ].map((spec, i) => (
              <div
                key={i}
                className="p-3 bg-black/30 rounded-lg border border-amber-900/10 text-center"
              >
                <p className="text-[8px] uppercase font-black opacity-40 mb-1">
                  {spec.label}
                </p>
                <p className="text-sm font-bold text-white">
                  {spec.val || "-"}
                </p>
              </div>
            ))}
          </div>

          {/* --- 7.1 : séparation explicite déclaré / hypothèse automatique --- */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <User className="text-amber-600" size={16} />
              <p className="text-[11px] uppercase font-black tracking-[0.2em] text-white">
                {isFr ? "Observations du propriétaire" : "Owner's observations"}
              </p>
            </div>
            <div className="p-5 bg-black/20 rounded-2xl border border-amber-900/10">
              <p className="text-sm italic leading-relaxed opacity-90 whitespace-pre-wrap font-serif">
                {helmet.description ||
                  (isFr
                    ? "Aucune observation personnelle renseignée pour cette pièce."
                    : "No personal observation recorded for this item.")}
              </p>
            </div>
          </div>

          {helmet.expertise_message && (
            <div className="mb-10">
              <div className="flex items-center gap-2 mb-3">
                <BookOpen className="text-amber-600" size={16} />
                <p className="text-[11px] uppercase font-black tracking-[0.2em] text-white">
                  {isFr ? "Hypothèse d'identification (automatique)" : "Identification hypothesis (automatic)"}
                </p>
              </div>
              <div className="p-5 bg-black/20 rounded-2xl border border-amber-900/10">
                <p className="text-xs italic text-amber-400 leading-relaxed">
                  {helmet.expertise_message}
                </p>
                <p className="text-[9px] italic opacity-40 mt-3">
                  {isFr
                    ? "Généré automatiquement à partir des champs renseignés ci-dessus — une hypothèse, pas une certification."
                    : "Generated automatically from the fields above — a hypothesis, not a certification."}
                </p>
              </div>
            </div>
          )}

          {/* --- 7.4 : historique des modifications, strictement privé --- */}
          <div className="mb-10">
            <button
              onClick={() => setHistoryOpen((v) => !v)}
              className="w-full flex items-center justify-between gap-2 mb-3"
            >
              <span className="flex items-center gap-2 text-[11px] uppercase font-black tracking-[0.2em] text-white">
                <History className="text-amber-600" size={16} />
                {isFr ? "Historique des modifications" : "Modification history"}
              </span>
              {historyOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {historyOpen && (
              <div className="p-5 bg-black/20 rounded-2xl border border-amber-900/10 space-y-2">
                {historyLoading && (
                  <p className="text-xs italic opacity-50">
                    {isFr ? "Chargement…" : "Loading…"}
                  </p>
                )}
                {!historyLoading && history.length === 0 && (
                  <p className="text-xs italic opacity-50">
                    {isFr
                      ? "Aucune modification enregistrée depuis la création de la fiche."
                      : "No changes recorded since this record was created."}
                  </p>
                )}
                {history.map((entry) => {
                  const fieldLabel =
                    HISTORY_FIELD_LABELS[isFr ? "fr" : "en"][entry.field_name] || entry.field_name;
                  return (
                    <div
                      key={entry.id}
                      className="text-xs border-b border-amber-900/10 pb-2 last:border-b-0 last:pb-0"
                    >
                      <p className="text-amber-500 font-bold">
                        {fieldLabel}
                        <span className="text-[9px] opacity-40 font-normal ml-2">
                          {new Date(entry.changed_at).toLocaleString(isFr ? "fr-FR" : "en-US")}
                        </span>
                      </p>
                      <p className="opacity-70">
                        {(entry.old_value || (isFr ? "(vide)" : "(empty)"))} →{" "}
                        {entry.new_value || (isFr ? "(vide)" : "(empty)")}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <button
            onClick={handlePDF}
            className="w-full py-5 bg-amber-600 hover:bg-amber-500 text-black rounded-xl flex items-center justify-center gap-4 text-xs uppercase font-black tracking-widest transition-all shadow-2xl mb-4"
          >
            <Printer size={20} />
            {isFr ? "Générer Carte d'Identité PDF" : "Generate PDF Identity Card"}
          </button>

          {isUpgraded ? (
            <div className="mb-6">
              <p className="text-[10px] uppercase font-black text-amber-600 tracking-widest mb-2">
                {isFr ? "Statut de la pièce" : "Piece status"}
              </p>
              <div className="grid grid-cols-2 gap-2 mb-3">
                {[
                  { id: "none", label: isFr ? "Privée" : "Private", icon: EyeOff },
                  { id: "showcase", label: isFr ? "Vitrine" : "Showcase", icon: Images },
                  { id: "sale", label: isFr ? "À vendre" : "For sale", icon: Banknote },
                  { id: "trade", label: isFr ? "Échange" : "Trade", icon: Repeat },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setListingStatus(opt.id)}
                    className={`py-3 rounded-xl border flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all ${
                      listingStatus === opt.id
                        ? "bg-amber-600 border-amber-600 text-black"
                        : "bg-black/30 border-amber-900/30 text-amber-300"
                    }`}
                  >
                    <opt.icon size={14} />
                    {opt.label}
                  </button>
                ))}
              </div>

              {listingStatus === "sale" && (
                <input
                  type="text"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder={isFr ? "Prix (ex: 150€)" : "Price (e.g. €150)"}
                  className="w-full bg-black/60 border border-amber-900/30 rounded-xl px-4 py-3 text-sm outline-none focus:border-amber-500 mb-3"
                />
              )}
              {listingStatus === "trade" && (
                <input
                  type="text"
                  value={wanted}
                  onChange={(e) => setWanted(e.target.value)}
                  placeholder={
                    isFr ? "Recherché en échange..." : "Wanted in trade..."
                  }
                  className="w-full bg-black/60 border border-amber-900/30 rounded-xl px-4 py-3 text-sm outline-none focus:border-amber-500 mb-3"
                />
              )}

              <button
                onClick={handleSaveListing}
                disabled={publishing || !isDirty}
                className="w-full py-4 bg-amber-600 hover:bg-amber-500 disabled:opacity-30 text-black rounded-xl flex items-center justify-center gap-3 text-xs uppercase font-black tracking-widest transition-all shadow-lg"
              >
                {publishing && <Loader2 size={16} className="animate-spin" />}
                {isFr ? "Enregistrer" : "Save"}
              </button>

              {listingStatus !== "none" && (
                <p className="text-[10px] italic leading-relaxed opacity-50 mt-4">
                  {isFr
                    ? "Ce document présente les informations enregistrées par le propriétaire et les sources associées. Il ne constitue pas, à lui seul, un certificat d'authenticité. Le partage reste révocable à tout moment en repassant sur « Privée »."
                    : "This document presents the information recorded by the owner and the associated sources. On its own, it does not constitute a certificate of authenticity. Sharing stays revocable at any time by switching back to \"Private\"."}
                </p>
              )}
            </div>
          ) : (
            <p className="text-[10px] italic text-center opacity-40 mb-6">
              {isFr
                ? "Sécurise ton compte pour publier cette pièce dans la galerie ou en annonce."
                : "Secure your account to publish this piece to the gallery or as a listing."}
            </p>
          )}

          <p className="text-[8px] text-center uppercase opacity-30 italic tracking-widest">
            {isFr
              ? "Base de données Helmet Legends - Archive de Référence"
              : "Helmet Legends Database - Reference Archive"}
          </p>
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #451a03; border-radius: 10px; }
      `}</style>
    </div>
  );
}
