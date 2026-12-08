import React, { useEffect, useState } from "react";
import { ShieldCheck, HardHat, BadgeCheck, ExternalLink } from "lucide-react";
import { supabase } from "../supabaseClient";
import monLogo from "../logo.jpg";
import { colors } from "../styles/tokens";

// Écran public en lecture seule, sans authentification, affiché quand
// l'URL est /helmet/:id (scanné depuis le QR code d'un certificat PDF).
// Ne passe jamais par l'app authentifiée ni par la collection privée —
// la donnée vient d'une fonction Postgres dédiée (get_public_helmet_certificate)
// qui ne retourne qu'une seule fiche, par id exact, sans lister ni exposer
// le reste de la base (dont l'identité du propriétaire, volontairement
// absente de cette réponse — rien n'est affiché ici qui ne soit pas
// réellement renvoyé par la fonction).
export default function PublicHelmet({ helmetId }) {
  const [helmet, setHelmet] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | found | notfound | error
  const isFr = (navigator.language || "fr").toLowerCase().startsWith("fr");

  useEffect(() => {
    let cancelled = false;
    const fetchHelmet = async () => {
      const { data, error } = await supabase
        .rpc("get_public_helmet_certificate", { p_id: helmetId })
        .maybeSingle();
      if (cancelled) return;
      if (error || !data) {
        setStatus("notfound");
      } else {
        setHelmet(data);
        setStatus("found");
      }
    };
    fetchHelmet();
    return () => {
      cancelled = true;
    };
  }, [helmetId]);

  const photos = helmet
    ? [
        { id: "main", url: helmet.image_url_main },
        { id: "front", url: helmet.image_url_front },
        { id: "left", url: helmet.image_url_left },
        { id: "right", url: helmet.image_url_right },
        { id: "interior", url: helmet.image_url_interior },
      ].filter((p) => p.url)
    : [];

  return (
    <div
      className="h-screen overflow-y-auto"
      style={{ background: colors.background, color: colors.textPrimary, fontFamily: colors.fontSans }}
    >
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          padding: "14px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "rgba(23,23,20,0.85)",
          backdropFilter: "blur(10px)",
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img src={monLogo} alt="Helmet Legends" style={{ height: 32, width: "auto" }} />
          <p style={{ fontSize: "9.5px", textTransform: "uppercase", letterSpacing: "0.15em", color: colors.accent, fontWeight: 700 }}>
            {isFr ? "Carte d'identité vérifiée" : "Verified identity card"}
          </p>
        </div>
        <a
          href="/"
          style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "11px", textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.04em", color: colors.accent }}
        >
          {isFr ? "Découvrir l'app" : "Discover the app"}
          <ExternalLink size={12} />
        </a>
      </div>

      {status === "loading" && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "100px 20px", opacity: 0.6 }}>
          <BadgeCheck size={44} className="animate-pulse" color={colors.accent} style={{ marginBottom: 14 }} />
          <p style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, color: colors.textSecondary }}>
            {isFr ? "Vérification en cours..." : "Verifying..."}
          </p>
        </div>
      )}

      {status === "notfound" && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "100px 24px" }}>
          <HardHat size={44} color={colors.textTertiary} style={{ marginBottom: 14 }} />
          <p style={{ fontSize: "14px", fontWeight: 700, marginBottom: 8 }}>
            {isFr ? "Fiche introuvable" : "Record not found"}
          </p>
          <p style={{ fontSize: "12.5px", color: colors.textSecondary, maxWidth: 320, lineHeight: 1.6, fontStyle: "italic" }}>
            {isFr
              ? "Cette fiche ne correspond à aucune archive active, ou a été supprimée."
              : "This record doesn't match any active archive, or was deleted."}
          </p>
        </div>
      )}

      {status === "found" && helmet && (
        <div style={{ display: "flex", flexDirection: "column" }} className="lg:flex-row lg:max-w-5xl lg:mx-auto">
          <div
            style={{ position: "relative", height: "50vh", background: "#000", borderBottom: `1px solid ${colors.border}` }}
            className="lg:w-1/2 lg:h-auto lg:border-b-0 lg:border-r"
          >
            <div className="no-scrollbar" style={{ display: "flex", overflowX: "auto", scrollSnapType: "x mandatory", height: "100%", width: "100%" }}>
              {photos.length > 0 ? (
                photos.map((photo) => (
                  <div
                    key={photo.id}
                    style={{ flexShrink: 0, width: "100%", height: "100%", scrollSnapAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
                  >
                    <img src={photo.url} alt={photo.id} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                  </div>
                ))
              ) : (
                <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: 0.25 }}>
                  <HardHat size={56} />
                  <p style={{ marginTop: 14, textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.08em", fontSize: "11px" }}>
                    {isFr ? "Aucun visuel" : "No visuals"}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div style={{ padding: "24px 20px" }} className="lg:w-1/2 lg:p-12">
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <BadgeCheck color={colors.success} size={18} />
              <p style={{ fontSize: "10px", textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.12em", color: colors.success }}>
                {isFr ? "Fiche vérifiée dans notre base de données" : "Record verified in our database"}
              </p>
            </div>
            <h2 style={{ fontFamily: colors.fontSerif, fontSize: "28px", fontWeight: 600, marginBottom: 24 }}>
              {helmet.model || (isFr ? "Modèle inconnu" : "Unknown model")}
            </h2>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
              {[
                { label: isFr ? "Fabricant" : "Manufacturer", val: helmet.manufacturer },
                { label: isFr ? "Branche" : "Branch", val: helmet.branch },
                { label: isFr ? "Lot" : "Lot", val: helmet.lot_number },
              ].map((f) => (
                <div key={f.label} style={{ padding: 14, background: colors.surface, borderRadius: 12, border: `1px solid ${colors.border}` }}>
                  <p style={{ fontSize: "9px", textTransform: "uppercase", fontWeight: 700, color: colors.textSecondary, marginBottom: 4 }}>{f.label}</p>
                  <p style={{ fontSize: "14px", fontWeight: 700, color: colors.accent }}>{f.val || "N/A"}</p>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 24 }}>
              {[
                { label: isFr ? "Taille coque" : "Shell size", val: helmet.shell_size },
                { label: isFr ? "Taille coiffe" : "Liner size", val: helmet.liner_size },
                { label: isFr ? "Peinture" : "Paint", val: helmet.paint_condition },
              ].map((spec) => (
                <div key={spec.label} style={{ padding: 10, background: colors.surfaceSecondary, borderRadius: 10, border: `1px solid ${colors.border}`, textAlign: "center" }}>
                  <p style={{ fontSize: "8.5px", textTransform: "uppercase", fontWeight: 700, color: colors.textSecondary, marginBottom: 4 }}>{spec.label}</p>
                  <p style={{ fontSize: "13px", fontWeight: 700 }}>{spec.val || "-"}</p>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <ShieldCheck color={colors.accent} size={16} />
                <p style={{ fontSize: "11.5px", textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.06em" }}>
                  {isFr ? "Expertise & histoire" : "History & notes"}
                </p>
              </div>
              <div style={{ padding: 16, background: colors.surface, borderRadius: 14, border: `1px solid ${colors.border}` }}>
                {helmet.expertise_message && (
                  <p style={{ fontSize: "12.5px", fontStyle: "italic", color: colors.warning, marginBottom: 10, lineHeight: 1.6 }}>
                    {helmet.expertise_message}
                  </p>
                )}
                <p style={{ fontSize: "13px", fontStyle: "italic", lineHeight: 1.6, color: colors.textPrimary, opacity: 0.9, whiteSpace: "pre-wrap" }}>
                  {helmet.description || (isFr ? "Aucun historique documenté pour cette pièce." : "No documented history for this item.")}
                </p>
              </div>
            </div>

            <p style={{ fontSize: "10.5px", fontStyle: "italic", lineHeight: 1.6, color: colors.textTertiary, borderTop: `1px solid ${colors.border}`, paddingTop: 14, marginBottom: 14 }}>
              {isFr
                ? "Ce document présente les informations enregistrées par le propriétaire et les sources associées. Il ne constitue pas, à lui seul, un certificat d'authenticité."
                : "This document presents the information recorded by the owner and the associated sources. On its own, it does not constitute a certificate of authenticity."}
            </p>

            <p style={{ fontSize: "9px", textAlign: "center", textTransform: "uppercase", opacity: 0.4, fontStyle: "italic", letterSpacing: "0.08em" }}>
              {isFr ? "Base de données Helmet Legends - Archive de référence" : "Helmet Legends Database - Reference Archive"}
            </p>
          </div>
        </div>
      )}

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
