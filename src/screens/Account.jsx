import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Mail,
  Lock,
  User as UserIcon,
  LogIn,
  LogOut,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Bell,
  BellOff,
  Trash2,
  Download,
  Languages,
} from "lucide-react";
import { supabase } from "../supabaseClient";
import {
  isPushSupported,
  subscribeToPush,
  unsubscribeFromPush,
  getCurrentPushSubscription,
} from "../utils/push";
import { colors } from "../styles/tokens";
import BottomNav from "../components/BottomNav";
import PrimaryButton from "../components/PrimaryButton";
import SecondaryButton from "../components/SecondaryButton";

// Compte optionnel : convertit la session anonyme existante en compte
// email + mot de passe (auth.updateUser), en conservant le même user_id
// et donc toute la collection déjà enregistrée. Aucune inscription n'est
// jamais imposée pour utiliser l'app normalement — cet écran n'est
// accessible que si l'utilisateur va lui-même le chercher.
//
// Le pseudo est choisi une seule fois, à la sécurisation du compte, et
// devient définitif (verrouillé aussi côté serveur par un trigger) —
// pour que l'identité derrière une annonce/fiche publiée reste fiable
// et ne puisse pas être changée après coup.
export default function Account({ setScreen, lang, setLang, user, profile, onChanged }) {
  const isFr = lang === "fr";
  const isUpgraded = user && user.is_anonymous === false;

  const [mode, setMode] = useState("upgrade"); // "upgrade" | "signin"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pseudo, setPseudo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [pushError, setPushError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  useEffect(() => {
    if (!isUpgraded) return;
    getCurrentPushSubscription().then((sub) => setPushSubscribed(!!sub));
  }, [isUpgraded]);

  const handleTogglePush = async () => {
    setPushBusy(true);
    setPushError("");
    try {
      if (pushSubscribed) {
        await unsubscribeFromPush();
        setPushSubscribed(false);
      } else {
        await subscribeToPush(user.id);
        setPushSubscribed(true);
      }
    } catch (e) {
      setPushError(e.message);
    } finally {
      setPushBusy(false);
    }
  };

  const handleUpgrade = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!pseudo.trim()) {
      setError(isFr ? "Choisis un pseudo." : "Choose a display name.");
      return;
    }
    setLoading(true);
    const { data, error: updateError } = await supabase.auth.updateUser({
      email,
      password,
    });
    if (updateError) {
      setError(updateError.message);
      setLoading(false);
      return;
    }
    const uid = data?.user?.id || user?.id;
    const { error: profileError } = await supabase
      .from("profiles")
      .upsert({ id: uid, username: pseudo.trim() });
    setLoading(false);
    if (profileError) {
      setError(profileError.message);
      return;
    }
    setSuccess(
      isFr
        ? "Compte sécurisé ! Si une confirmation par email est requise, vérifie ta boîte mail."
        : "Account secured! If an email confirmation is required, check your inbox."
    );
    await onChanged();
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    await onChanged();
    setScreen("home");
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setScreen("home");
  };

  // --- EXPORT DES DONNÉES (RGPD, droit à la portabilité — 11.3) ---
  // Tout ce que l'utilisateur a le droit de lire lui-même (RLS) :
  // son profil et l'intégralité de sa collection, en JSON brut.
  const handleExport = async () => {
    setExporting(true);
    setExportError("");
    try {
      const [{ data: helmets, error: helmetsError }, { data: profileRow }] = await Promise.all([
        supabase.from("helmets").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      ]);
      if (helmetsError) throw helmetsError;

      const exportPayload = {
        exported_at: new Date().toISOString(),
        account: { id: user.id, email: user.email || null, is_anonymous: user.is_anonymous },
        profile: profileRow || null,
        helmets: helmets || [],
      };
      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `helmet-legends-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setExportError(error.message);
    } finally {
      setExporting(false);
    }
  };

  // --- SUPPRESSION DE COMPTE DEPUIS L'APP (RGPD / exigence store) ---
  // Délègue au RPC `delete_own_account` (SECURITY DEFINER) qui supprime
  // la collection, le profil et la ligne auth.users elle-même. La
  // session courante devient alors invalide ; signOut() + le listener
  // onAuthStateChange de App.js recréent automatiquement une session
  // anonyme fraîche, comme pour toute déconnexion normale.
  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      isFr
        ? "Supprimer définitivement ton compte ? Ta collection, tes messages et toutes tes données seront perdus. Cette action est irréversible."
        : "Permanently delete your account? Your collection, messages and all your data will be lost. This cannot be undone."
    );
    if (!confirmed) return;

    setDeleting(true);
    setDeleteError("");

    // --- NETTOYAGE DES MÉDIAS CLOUDINARY (Passe 3.2) ---
    // Appelé avant la suppression du compte : liste et supprime les
    // médias Cloudinary possédés par l'utilisateur (via RLS, jamais
    // ceux d'un autre compte). Un échec ici est tracé côté serveur
    // (table media_deletion_log) mais ne doit jamais bloquer
    // silencieusement la suppression du compte elle-même.
    try {
      const { data: mediaResult } = await supabase.functions.invoke("delete-account-media");
      if (mediaResult?.summary?.errors > 0) {
        console.warn(
          "Suppression de compte : certains médias Cloudinary n'ont pas pu être supprimés.",
          mediaResult.summary
        );
      }
    } catch (mediaErr) {
      console.warn("Suppression de compte : nettoyage des médias Cloudinary indisponible.", mediaErr);
    }

    const { error: rpcError } = await supabase.rpc("delete_own_account");
    if (rpcError) {
      setDeleting(false);
      setDeleteError(rpcError.message);
      return;
    }
    await supabase.auth.signOut();
    setDeleting(false);
    setScreen("home");
  };

  return (
    <div
      className="h-screen overflow-y-auto"
      style={{ background: colors.background, color: colors.textPrimary, fontFamily: colors.fontSans, paddingBottom: "88px" }}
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
        <h1 style={{ fontFamily: colors.fontSerif, fontSize: "26px", fontWeight: 600, letterSpacing: "-0.01em" }}>
          {isFr ? "Mon compte" : "My account"}
        </h1>
      </div>

      <div className="max-w-md mx-auto" style={{ padding: "0 20px" }}>
        {isUpgraded ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <SectionLabel isFr={isFr}>{isFr ? "Mon profil" : "My profile"}</SectionLabel>
            <InfoCard label={isFr ? "Email" : "Email"} value={user.email} />
            <InfoCard
              label={isFr ? "Pseudo affiché" : "Display name"}
              value={profile?.username || "—"}
              hint={
                isFr
                  ? "Définitif — choisi une seule fois pour garantir la fiabilité des annonces et fiches publiées."
                  : "Permanent — chosen once to keep published listings and records trustworthy."
              }
            />

            <SectionLabel isFr={isFr}>{isFr ? "Notifications" : "Notifications"}</SectionLabel>
            {isPushSupported() && (
              <Card>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <p style={{ fontSize: "14px", fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
                      {pushSubscribed ? <Bell size={16} color={colors.accent} /> : <BellOff size={16} color={colors.textSecondary} />}
                      {isFr ? "Notifications de messages" : "Message notifications"}
                    </p>
                    <p style={{ fontSize: "11px", color: colors.textSecondary, marginTop: 4 }}>
                      {isFr
                        ? "Reçois une alerte sur cet appareil pour chaque nouveau message."
                        : "Get alerted on this device for every new message."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleTogglePush}
                    disabled={pushBusy}
                    style={{
                      flexShrink: 0,
                      padding: "8px 16px",
                      borderRadius: "9999px",
                      fontSize: "11px",
                      fontWeight: 700,
                      opacity: pushBusy ? 0.4 : 1,
                      background: pushSubscribed ? "transparent" : colors.accent,
                      color: pushSubscribed ? colors.accent : colors.background,
                      border: pushSubscribed ? `1px solid ${colors.accent}` : "none",
                    }}
                  >
                    {pushBusy ? <Loader2 size={14} className="animate-spin" /> : pushSubscribed ? (isFr ? "Désactiver" : "Disable") : isFr ? "Activer" : "Enable"}
                  </button>
                </div>
                {pushError && <ErrorLine>{pushError}</ErrorLine>}
              </Card>
            )}

            <SectionLabel isFr={isFr}>{isFr ? "Préférences" : "Preferences"}</SectionLabel>
            {setLang && (
              <Card>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <p style={{ fontSize: "14px", fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
                    <Languages size={16} color={colors.accent} />
                    {isFr ? "Langue" : "Language"}
                  </p>
                  <div style={{ display: "flex", gap: 6 }}>
                    {["fr", "en"].map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => setLang(l)}
                        style={{
                          padding: "6px 14px",
                          borderRadius: "9999px",
                          fontSize: "12px",
                          fontWeight: 700,
                          background: lang === l ? colors.accent : "transparent",
                          color: lang === l ? colors.background : colors.textSecondary,
                          border: lang === l ? "none" : `1px solid ${colors.border}`,
                        }}
                      >
                        {l.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </Card>
            )}

            <SectionLabel isFr={isFr}>{isFr ? "Mes données" : "My data"}</SectionLabel>
            <ExportDataZone isFr={isFr} exporting={exporting} exportError={exportError} onExport={handleExport} />

            <SectionLabel isFr={isFr}>{isFr ? "Sécurité" : "Security"}</SectionLabel>
            <SecondaryButton icon={LogOut} onClick={handleSignOut} style={{ color: colors.error, border: `1px solid ${colors.errorBorder}` }}>
              {isFr ? "Se déconnecter" : "Sign out"}
            </SecondaryButton>

            <SectionLabel isFr={isFr}>{isFr ? "Zone sensible" : "Danger zone"}</SectionLabel>
            <DeleteAccountZone isFr={isFr} deleting={deleting} deleteError={deleteError} onDelete={handleDeleteAccount} />
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", gap: 4, padding: 4, background: colors.surface, borderRadius: "9999px", border: `1px solid ${colors.border}` }}>
              <TabButton active={mode === "upgrade"} onClick={() => { setMode("upgrade"); setError(""); setSuccess(""); }}>
                {isFr ? "Sécuriser mon compte" : "Secure my account"}
              </TabButton>
              <TabButton active={mode === "signin"} onClick={() => { setMode("signin"); setError(""); setSuccess(""); }}>
                {isFr ? "J'ai déjà un compte" : "I already have an account"}
              </TabButton>
            </div>

            {mode === "upgrade" ? (
              <>
                <p style={{ fontSize: "12.5px", color: colors.textSecondary, lineHeight: 1.6 }}>
                  {isFr
                    ? "Optionnel. Ça garde ta collection actuelle intacte et te donne un moyen de la retrouver si tu changes d'appareil, plus un pseudo pour la galerie publique."
                    : "Optional. This keeps your current collection intact and gives you a way to recover it if you switch devices, plus a display name for the public gallery."}
                </p>
                <form onSubmit={handleUpgrade} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <FormField icon={Mail} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={isFr ? "Adresse email" : "Email address"} />
                  <FormField icon={Lock} type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={isFr ? "Mot de passe (6+ car.)" : "Password (6+ chars)"} />
                  <FormField icon={UserIcon} type="text" required value={pseudo} onChange={(e) => setPseudo(e.target.value)} placeholder={isFr ? "Pseudo affiché" : "Display name"} />

                  {error && <ErrorLine>{error}</ErrorLine>}
                  {success && <SuccessLine>{success}</SuccessLine>}

                  <PrimaryButton type="submit" style={{ opacity: loading ? 0.5 : 1 }}>
                    {loading && <Loader2 size={16} className="animate-spin" />}
                    {isFr ? "Sécuriser mon compte" : "Secure my account"}
                  </PrimaryButton>
                </form>
              </>
            ) : (
              <>
                <p style={{ fontSize: "12.5px", color: colors.textSecondary, lineHeight: 1.6 }}>
                  {isFr
                    ? "Se connecter à un compte existant remplace la session actuelle de cet appareil. Toute donnée enregistrée uniquement ici, sans compte, ne sera plus accessible après connexion."
                    : "Signing in to an existing account replaces this device's current session. Any data saved only here, without an account, won't be accessible after signing in."}
                </p>
                <form onSubmit={handleSignIn} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <FormField icon={Mail} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={isFr ? "Adresse email" : "Email address"} />
                  <FormField icon={Lock} type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder={isFr ? "Mot de passe" : "Password"} />

                  {error && <ErrorLine>{error}</ErrorLine>}

                  <PrimaryButton type="submit" icon={loading ? undefined : LogIn} style={{ opacity: loading ? 0.5 : 1 }}>
                    {loading && <Loader2 size={16} className="animate-spin" />}
                    {isFr ? "Se connecter" : "Sign in"}
                  </PrimaryButton>
                </form>
              </>
            )}

            <SectionLabel isFr={isFr}>{isFr ? "Mes données" : "My data"}</SectionLabel>
            <ExportDataZone isFr={isFr} exporting={exporting} exportError={exportError} onExport={handleExport} />

            <SectionLabel isFr={isFr}>{isFr ? "Zone sensible" : "Danger zone"}</SectionLabel>
            <DeleteAccountZone isFr={isFr} deleting={deleting} deleteError={deleteError} onDelete={handleDeleteAccount} />
          </div>
        )}
      </div>
      {setScreen && <BottomNav active="account" onNavigate={setScreen} />}
    </div>
  );
}

const SectionLabel = ({ children }) => (
  <p style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: colors.accent, marginTop: 6 }}>
    {children}
  </p>
);

const Card = ({ children }) => (
  <div style={{ padding: 16, background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 14 }}>{children}</div>
);

const InfoCard = ({ label, value, hint }) => (
  <Card>
    <p style={{ fontSize: "10.5px", textTransform: "uppercase", fontWeight: 700, color: colors.textSecondary, letterSpacing: "0.06em", marginBottom: 4 }}>
      {label}
    </p>
    <p style={{ fontSize: "14px", fontWeight: 600 }}>{value}</p>
    {hint && <p style={{ fontSize: "10.5px", color: colors.textTertiary, marginTop: 8, fontStyle: "italic" }}>{hint}</p>}
  </Card>
);

const TabButton = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    style={{
      flex: 1,
      padding: "10px 8px",
      borderRadius: "9999px",
      fontSize: "11px",
      fontWeight: 700,
      background: active ? colors.accent : "transparent",
      color: active ? colors.background : colors.textSecondary,
      border: "none",
    }}
  >
    {children}
  </button>
);

const FormField = ({ icon: Icon, ...props }) => (
  <div style={{ position: "relative" }}>
    <Icon size={16} color={colors.textTertiary} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }} />
    <input
      {...props}
      style={{
        width: "100%",
        boxSizing: "border-box",
        background: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: 12,
        padding: "12px 14px 12px 42px",
        fontSize: "14px",
        color: colors.textPrimary,
        outline: "none",
      }}
    />
  </div>
);

const ErrorLine = ({ children }) => (
  <p style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "12px", color: colors.error }}>
    <AlertCircle size={14} /> {children}
  </p>
);

const SuccessLine = ({ children }) => (
  <p style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "12px", color: colors.success }}>
    <CheckCircle2 size={14} /> {children}
  </p>
);

const ExportDataZone = ({ isFr, exporting, exportError, onExport }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
    <SecondaryButton icon={exporting ? undefined : Download} onClick={onExport} style={{ opacity: exporting ? 0.5 : 1 }}>
      {exporting && <Loader2 size={16} className="animate-spin" />}
      {isFr ? "Exporter mes données" : "Export my data"}
    </SecondaryButton>
    {exportError && <ErrorLine>{exportError}</ErrorLine>}
  </div>
);

const DeleteAccountZone = ({ isFr, deleting, deleteError, onDelete }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
    <SecondaryButton
      icon={deleting ? undefined : Trash2}
      onClick={onDelete}
      style={{ opacity: deleting ? 0.5 : 1, color: colors.error, border: `1px solid ${colors.errorBorder}` }}
    >
      {deleting && <Loader2 size={16} className="animate-spin" />}
      {isFr ? "Supprimer mon compte" : "Delete my account"}
    </SecondaryButton>
    {deleteError && <ErrorLine>{deleteError}</ErrorLine>}
  </div>
);
