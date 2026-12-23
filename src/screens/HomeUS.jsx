import React, { useEffect, useState, useMemo } from "react";
import monFondExpertUS from "../assets/helmet-hero-us-generated.png";
import galleryHelmetIcon from "../assets/gallery-helmet-icon.webp";
import logoHelmetIcon from "../assets/logo-helmet-icon.webp";
import { TexturedButton } from "../components/TexturedButton";
import BottomNav from "../components/BottomNav";
import StatCard from "../components/StatCard";
import PrimaryButton from "../components/PrimaryButton";
import { colors } from "../styles/tokens";
import {
  Search,
  PieChart,
  BookOpen,
  Layers3,
  Database,
  ShieldCheck,
  Lock,
  Tag,
  MessageCircle,
  Link2,
  Clock,
  LayoutDashboard,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { translations } from "../data/translations";
import { supabase } from "../supabaseClient";
import { COMPARATOR_ENABLED } from "../config/features";

// Page d'accueil équivalente, côté casques US. Même composants et même
// logique que Home.jsx, seuls l'image hero et le contenu changent.
const WELCOME_SEEN_KEY = "hl_welcome_seen";

function relativeTime(dateStr, isFr) {
  if (!dateStr) return "";
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diffMs / 3_600_000);
  if (hours < 1) return isFr ? "À l'instant" : "Just now";
  if (hours < 24) return isFr ? `Il y a ${hours} h` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return isFr ? "Hier" : "Yesterday";
  return isFr ? `Il y a ${days} j` : `${days}d ago`;
}

export default function HomeUS({
  setScreen,
  lang,
  setLang,
  isUpgraded,
  isAdmin,
  collection = [],
  collectionCount = 0,
  onAddHelmet,
}) {
  const t = (translations[lang] || translations["fr"]).home;
  const isFr = lang === "fr";
  const [unreadCount, setUnreadCount] = useState(0);
  const hasHelmets = collectionCount > 0;
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    if (!isUpgraded) return;
    supabase.rpc("get_unread_message_count").then(({ data }) => setUnreadCount(data || 0));
  }, [isUpgraded]);

  useEffect(() => {
    if (hasHelmets) return;
    try {
      if (!localStorage.getItem(WELCOME_SEEN_KEY)) setShowWelcome(true);
    } catch (e) {
      // localStorage indisponible (navigation privée, etc.) : pas grave.
    }
  }, [hasHelmets]);

  const dismissWelcome = () => {
    setShowWelcome(false);
    try {
      localStorage.setItem(WELCOME_SEEN_KEY, "1");
    } catch (e) {
      // ignore
    }
  };

  const handleWelcomeAdd = () => {
    dismissWelcome();
    onAddHelmet?.();
  };

  const modelCount = useMemo(
    () => new Set(collection.map((h) => h.model).filter(Boolean)).size,
    [collection]
  );
  const toDocumentCount = useMemo(
    () => collection.filter((h) => !(h.manufacturer && h.lot_number && h.image_url_main)).length,
    [collection]
  );
  const recentActivity = useMemo(() => collection.slice(0, 2), [collection]);

  return (
    <div
      className="h-screen overflow-y-auto"
      style={{ background: colors.background, color: colors.textPrimary, fontFamily: colors.fontSans, paddingBottom: "84px" }}
    >
      {showWelcome && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
          <div
            className="relative max-w-xs w-full rounded-3xl p-6 shadow-2xl text-center"
            style={{ background: colors.surface, border: `1px solid ${colors.border}` }}
          >
            <button onClick={dismissWelcome} className="absolute top-3 right-3" style={{ color: colors.inactive }}>
              <X size={18} />
            </button>
            <Sparkles className="mx-auto mb-3" size={32} color={colors.accent} />
            <h3 style={{ fontFamily: colors.fontSerif, fontSize: "20px", fontWeight: 600, marginBottom: "8px" }}>
              {isFr ? "Bienvenue !" : "Welcome!"}
            </h3>
            <p style={{ fontSize: "13px", color: colors.textSecondary, lineHeight: 1.6, marginBottom: "22px" }}>
              {isFr
                ? "Helmet Legends t'aide à documenter et identifier ta collection de casques militaires. Commence par ajouter ta première pièce, ça prend 30 secondes."
                : "Helmet Legends helps you document and identify your military helmet collection. Start by adding your first piece, it takes 30 seconds."}
            </p>
            <PrimaryButton icon={Plus} onClick={handleWelcomeAdd}>
              {isFr ? "Ajouter mon premier casque" : "Add my first helmet"}
            </PrimaryButton>
            <button
              onClick={dismissWelcome}
              style={{ width: "100%", padding: "12px 0 0", fontSize: "13px", color: colors.textSecondary }}
            >
              {isFr ? "Plus tard" : "Later"}
            </button>
          </div>
        </div>
      )}

      {/* --- HEADER --- */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px 10px", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <img src={logoHelmetIcon} alt="Helmet Legends" style={{ width: 44, height: 44, objectFit: "contain" }} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: colors.fontSerif, fontSize: "19px", fontWeight: 700, letterSpacing: "0.04em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              HELMET LEGENDS
            </div>
            <div
              style={{
                fontSize: "9px",
                letterSpacing: "0.08em",
                color: colors.textSecondary,
                textTransform: "uppercase",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {isFr ? "La plateforme des collectionneurs de casques" : "The military helmet collector's platform"}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => setScreen("home")}
            title={isFr ? "Casques Allemagne" : "Germany helmets"}
            style={{
              width: "34px",
              height: "34px",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "50%",
              background: "transparent",
              border: `1px dashed ${colors.accent}`,
              fontSize: "15px",
            }}
          >
            🇩🇪
          </button>
          <button
            type="button"
            onClick={() => setScreen("homefr")}
            title={isFr ? "Casques France" : "France helmets"}
            style={{
              width: "34px",
              height: "34px",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "50%",
              background: "transparent",
              border: `1px dashed ${colors.accent}`,
              fontSize: "15px",
            }}
          >
            🇫🇷
          </button>
          <button
            type="button"
            onClick={() => setScreen("homeuk")}
            title={isFr ? "Casques Royaume-Uni" : "UK helmets"}
            style={{
              width: "34px",
              height: "34px",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "50%",
              background: "transparent",
              border: `1px dashed ${colors.accent}`,
              fontSize: "15px",
            }}
          >
            🇬🇧
          </button>
          <div style={{ width: 1, height: 22, background: colors.border }} />
          <button
            type="button"
            onClick={() => setLang(lang === "fr" ? "en" : "fr")}
            title={isFr ? "Passer en anglais" : "Switch to French"}
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "50%",
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.02em",
              color: colors.textPrimary,
            }}
          >
            {isFr ? "EN" : "FR"}
          </button>
        </div>
      </div>

      {/* --- HERO BANNER --- */}
      <div style={{ position: "relative", height: "260px", margin: "4px 0 0" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(ellipse 85% 75% at 60% 60%, rgba(198,146,85,0.2), transparent 70%)",
          }}
        />
        <img
          src={monFondExpertUS}
          alt={isFr ? "Casque militaire historique américain Helmet Legends" : "Historical US military helmet Helmet Legends"}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 46%",
            filter: "brightness(1.15) contrast(1.05) saturate(1.05)",
          }}
        />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, ${colors.background} 12%, rgba(28,26,23,0.12) 42%, transparent 68%)` }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(0deg, ${colors.background} 0%, transparent 42%)` }} />
        <div style={{ position: "absolute", left: 20, top: 22, right: 90 }}>
          <div style={{ fontFamily: colors.fontSerif, fontSize: "28px", fontWeight: 700, lineHeight: 1.1 }}>
            {isFr ? "Votre collection — USA" : "Your collection — USA"}
          </div>
          <div style={{ fontSize: "13px", color: "#c8c5be", marginTop: "8px" }}>
            {isFr ? "Gérez, documentez et enrichissez vos casques historiques." : "Manage, document and enrich your historical helmets."}
          </div>
        </div>
      </div>

      <div className="lg:max-w-3xl lg:mx-auto">

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "10px", padding: "16px 20px 0" }}>
        <StatCard value={collectionCount} label={isFr ? "casques" : "helmets"} onClick={() => setScreen("registry")} />
        <StatCard value={modelCount} label={isFr ? "modèles" : "models"} onClick={() => setScreen("registry")} />
        <StatCard
          value={toDocumentCount}
          label={isFr ? "à documenter" : "to document"}
          tint={colors.warning}
          onClick={() => setScreen("registry")}
        />
      </div>

      <div style={{ padding: "16px 20px 0" }}>
        <PrimaryButton icon={Plus} onClick={onAddHelmet}>
          {isFr ? "Ajouter un casque" : "Add a helmet"}
        </PrimaryButton>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 20px 10px" }}>
        <div style={{ fontSize: "18px", fontWeight: 600 }}>{isFr ? "Activité récente" : "Recent activity"}</div>
        <button type="button" onClick={() => setScreen("registry")} style={{ fontSize: "13px", color: colors.accent }}>
          {isFr ? "Tout voir" : "View all"}
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "0 20px 20px" }}>
        {recentActivity.length === 0 ? (
          <div style={{ fontSize: "13px", color: colors.textSecondary, padding: "8px 2px" }}>
            {isFr ? "Aucune activité pour le moment." : "No activity yet."}
          </div>
        ) : (
          recentActivity.map((h) => (
            <div
              key={h.id}
              onClick={() => setScreen("registry")}
              className="transition-all duration-200 active:scale-[0.98] cursor-pointer"
              style={{ display: "flex", alignItems: "center", gap: "12px", background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: "12px", padding: "10px" }}
            >
              {h.image_url_main ? (
                <img src={h.image_url_main} alt={h.model} style={{ width: 48, height: 48, borderRadius: 8, objectFit: "cover" }} />
              ) : (
                <div style={{ width: 48, height: 48, borderRadius: 8, background: colors.surfaceElevated }} />
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: "14px", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {[h.model, h.manufacturer].filter(Boolean).join(" – ") || (isFr ? "Pièce sans nom" : "Unnamed piece")}
                </div>
                <div style={{ fontSize: "12px", color: colors.textSecondary }}>
                  {h.manufacturer && h.lot_number && h.image_url_main
                    ? isFr ? "Fiche complétée" : "Record completed"
                    : isFr ? "Fiche à compléter" : "Record to complete"}
                </div>
              </div>
              <div style={{ fontSize: "11px", color: colors.inactive, alignSelf: "flex-start" }}>
                {relativeTime(h.created_at, isFr)}
              </div>
            </div>
          ))
        )}
      </div>

      {/* --- ACCÈS RAPIDE (dalles) --- */}
      <div style={{ padding: "0 20px 10px", fontSize: "18px", fontWeight: 600 }}>{isFr ? "Accès rapide" : "Quick access"}</div>
      <div style={{ padding: "0 20px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
        {[
          {
            icon: Search,
            label: t.expert,
            desc: isFr ? "Arbre d'observation visuel : pontets & jonc US." : "Visual decision tree: US bails & rim.",
            color: colors.accentLight,
            bg: "rgba(185,138,80,0.16)",
            onClick: () => setScreen("expertus"),
          },
          {
            icon: BookOpen,
            label: t.handbook,
            desc: isFr ? "Manuel US : chapitres, fiches usines & quiz." : "US Handbook: chapters, factory sheets & quiz.",
            color: colors.warning,
            bg: colors.warningBg,
            onClick: () => {
              try { sessionStorage.setItem("hl_handbook_entry_nation", "us"); } catch { /* ignore */ }
              setScreen("handbookus");
            },
          },
          {
            icon: Database,
            label: t.lotSearch,
            desc: isFr ? "Identifier un Heat Stamp, un Laundry Number ou un modèle." : "Identify a Heat Stamp, Laundry Number or model.",
            color: colors.success,
            bg: colors.successBg,
            onClick: () => setScreen("lotsearchus"),
          },
          {
            icon: COMPARATOR_ENABLED ? Layers3 : Clock,
            label: t.compare,
            desc: COMPARATOR_ENABLED
              ? (isFr ? "Matrice M1917 · M1 · Vietnam en un coup d'œil." : "M1917 · M1 · Vietnam matrix at a glance.")
              : (isFr ? "Temporairement suspendu." : "Temporarily suspended."),
            color: COMPARATOR_ENABLED ? colors.error : colors.textTertiary,
            bg: COMPARATOR_ENABLED ? colors.errorBg : colors.surfaceElevated,
            disabled: !COMPARATOR_ENABLED,
            onClick: () => setScreen("compare"),
          },
        ].map((tile) => (
          <button
            key={tile.label}
            onClick={tile.onClick}
            disabled={tile.disabled}
            style={{
              textAlign: "left",
              padding: 14,
              borderRadius: 14,
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              borderTop: `3px solid ${tile.color}`,
              cursor: tile.disabled ? "default" : "pointer",
              opacity: tile.disabled ? 0.55 : 1,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: tile.color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <tile.icon size={16} color={colors.background} />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: colors.textPrimary, marginBottom: 3 }}>{tile.label}</div>
              <div style={{ fontSize: 11, lineHeight: 1.4, color: colors.textSecondary }}>{tile.desc}</div>
            </div>
          </button>
        ))}
      </div>

      <div style={{ padding: "0 20px 10px", fontSize: "18px", fontWeight: 600 }}>{isFr ? "Outils" : "Tools"}</div>
      <div className="space-y-3" style={{ padding: "0 20px" }}>

        <div
          className={!isUpgraded ? "opacity-40 grayscale" : ""}
          title={!isUpgraded ? (isFr ? "Sécurise ton compte pour accéder à la galerie" : "Secure your account to access the gallery") : undefined}
        >
          <TexturedButton
            icon={isUpgraded ? <img src={galleryHelmetIcon} alt="" className="h-[18px] w-auto" /> : <Lock size={18} />}
            label={t.gallery}
            onClick={() => setScreen(isUpgraded ? "gallery" : "account")}
            variant="dark"
          />
        </div>

        <div
          className={!isUpgraded ? "opacity-40 grayscale" : ""}
          title={!isUpgraded ? (isFr ? "Sécurise ton compte pour accéder aux annonces" : "Secure your account to access listings") : undefined}
        >
          <TexturedButton icon={isUpgraded ? <Tag size={18} /> : <Lock size={18} />} label={t.listings} onClick={() => setScreen(isUpgraded ? "listings" : "account")} variant="dark" />
        </div>

        <div
          className={`relative ${!isUpgraded ? "opacity-40 grayscale" : ""}`}
          title={!isUpgraded ? (isFr ? "Sécurise ton compte pour accéder à la messagerie" : "Secure your account to access messaging") : undefined}
        >
          <TexturedButton icon={isUpgraded ? <MessageCircle size={18} /> : <Lock size={18} />} label={t.messages} onClick={() => setScreen(isUpgraded ? "messages" : "account")} variant="dark" />
          {isUpgraded && unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[10px] font-black min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center shadow-lg">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </div>

        <button
          onClick={() => setScreen("stats")}
          className="w-full flex items-center justify-center gap-2 mt-2 transition-opacity hover:opacity-100"
          style={{ fontSize: "11px", textTransform: "uppercase", fontWeight: 700, color: colors.textSecondary, opacity: 0.8, background: "transparent", border: "none" }}
        >
          <PieChart size={14} /> {t.stats}
        </button>
        <button
          onClick={() => setScreen("account")}
          className="w-full flex items-center justify-center gap-2 mt-2 transition-opacity hover:opacity-100"
          style={{ fontSize: "11px", textTransform: "uppercase", fontWeight: 700, color: colors.textSecondary, opacity: 0.8, background: "transparent", border: "none" }}
        >
          <ShieldCheck size={14} /> {t.account}
        </button>
        <button
          onClick={() => setScreen("links")}
          className="w-full flex items-center justify-center gap-2 mt-2 transition-opacity hover:opacity-100"
          style={{ fontSize: "11px", textTransform: "uppercase", fontWeight: 700, color: colors.textSecondary, opacity: 0.8, background: "transparent", border: "none" }}
        >
          <Link2 size={14} /> {t.links}
        </button>
        {isAdmin && (
          <button
            onClick={() => setScreen("dashboard")}
            className="w-full flex items-center justify-center gap-2 mt-2 transition-opacity hover:opacity-100"
            style={{ fontSize: "11px", textTransform: "uppercase", fontWeight: 700, color: colors.textSecondary, opacity: 0.8, background: "transparent", border: "none" }}
          >
            <LayoutDashboard size={14} /> {isFr ? "Tableau de bord" : "Dashboard"}
          </button>
        )}
      </div>

      </div>

      <BottomNav
        active="home"
        onNavigate={(key) => {
          // La barre du bas pointe en dur "Recherche" vers lotsearch
          // (base allemande) — on la redirige vers l'équivalent US.
          if (key === "lotsearch") {
            setScreen("lotsearchus");
            return;
          }
          setScreen(key);
        }}
      />
    </div>
  );
}
