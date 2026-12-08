import { useEffect, useState } from "react";
import {
  X,
  LayoutDashboard,
  Users,
  UserCheck,
  Shield,
  Images,
  Tag,
  MessageCircle,
  Flag,
  Loader2,
  TrendingUp,
  Clock,
  Repeat,
  Search,
  AlertTriangle,
} from "lucide-react";
import { supabase } from "../supabaseClient";
import { colors, fonts } from "../styles/tokens";

// Tableau de bord réservé aux administrateurs (profiles.is_admin) — la
// fonction serveur get_admin_dashboard_stats() vérifie ce statut de son
// côté aussi, donc cet écran ne fait qu'afficher ce qu'elle renvoie.
export default function Dashboard({ setScreen, lang }) {
  const isFr = lang === "fr";
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ok | error

  useEffect(() => {
    supabase
      .rpc("get_admin_dashboard_stats")
      .then(({ data, error }) => {
        if (error) {
          setStatus("error");
          return;
        }
        setStats(data);
        setStatus("ok");
      });
  }, []);

  const formatDate = (iso) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleString(isFr ? "fr-FR" : "en-US", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Fusionne les 14 derniers jours (même sans donnée) pour un histogramme continu.
  const buildDailySeries = (byDay) => {
    const map = new Map((byDay || []).map((d) => [d.day, d.count]));
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({ day: key, count: map.get(key) || 0 });
    }
    return days;
  };

  const StatCard = ({ icon: Icon, label, value, sub }) => (
    <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, color: colors.accent }}>
        <Icon size={16} />
        <p style={{ fontSize: 9, textTransform: "uppercase", fontWeight: 800, letterSpacing: 1.5, opacity: 0.8, margin: 0 }}>
          {label}
        </p>
      </div>
      <p style={{ fontFamily: fonts.fontSerif, fontSize: 28, fontWeight: 700, color: colors.textPrimary, margin: 0 }}>{value}</p>
      {sub && <p style={{ fontSize: 10, fontStyle: "italic", color: colors.textTertiary, marginTop: 4 }}>{sub}</p>}
    </div>
  );

  const MiniBarChart = ({ data, color }) => {
    const max = Math.max(1, ...data.map((d) => d.count));
    return (
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 96 }}>
        {data.map((d) => (
          <div key={d.day} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <div
              style={{
                width: "100%",
                borderRadius: "3px 3px 0 0",
                background: color,
                height: `${(d.count / max) * 80 + (d.count > 0 ? 4 : 0)}px`,
              }}
              title={`${d.day} : ${d.count}`}
            />
            <span style={{ fontSize: 7, color: colors.textTertiary }}>{d.day.slice(8, 10)}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div style={{ height: "100vh", overflowY: "auto", background: colors.background, fontFamily: fonts.fontSans, color: colors.textPrimary }}>
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 8,
          borderBottom: `1px solid ${colors.border}`,
          paddingBottom: 16,
          background: `${colors.background}e6`,
          backdropFilter: "blur(16px)",
          padding: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <LayoutDashboard color={colors.accent} size={22} />
          <h2 style={{ fontFamily: fonts.fontSerif, fontSize: 20, fontWeight: 700, margin: 0 }}>
            {isFr ? "Tableau de bord" : "Dashboard"}
          </h2>
        </div>
        <button
          onClick={() => setScreen("home")}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 40,
            height: 40,
            background: colors.surfaceSecondary,
            borderRadius: "50%",
            border: `1px solid ${colors.border}`,
            color: colors.accent,
          }}
        >
          <X size={20} />
        </button>
      </div>

      <div style={{ maxWidth: 768, margin: "0 auto", padding: 24 }}>
        {status === "loading" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "96px 0", opacity: 0.5 }}>
            <Loader2 size={32} className="animate-spin" style={{ marginBottom: 12 }} />
            <p style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 1.5, fontWeight: 700 }}>
              {isFr ? "Chargement..." : "Loading..."}
            </p>
          </div>
        )}

        {status === "error" && (
          <p style={{ textAlign: "center", padding: "96px 0", fontSize: 14, color: colors.textTertiary, fontStyle: "italic" }}>
            {isFr
              ? "Accès refusé ou erreur de chargement."
              : "Access denied or loading error."}
          </p>
        )}

        {status === "ok" && stats && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16, marginBottom: 32 }}>
              <StatCard
                icon={Users}
                label={isFr ? "Comptes total" : "Total accounts"}
                value={stats.total_users}
                sub={`${stats.secured_users} ${isFr ? "sécurisés" : "secured"}`}
              />
              <StatCard
                icon={UserCheck}
                label={isFr ? "Nouveaux (7j)" : "New (7d)"}
                value={stats.new_users_7d}
                sub={`${stats.new_users_30d} ${isFr ? "sur 30j" : "in 30d"}`}
              />
              <StatCard
                icon={Shield}
                label={isFr ? "Casques enregistrés" : "Registered helmets"}
                value={stats.total_helmets}
                sub={`${stats.users_with_helmets} ${isFr ? "collectionneurs" : "collectors"}`}
              />
              <StatCard
                icon={Images}
                label={isFr ? "En galerie" : "In gallery"}
                value={stats.public_helmets}
              />
              <StatCard
                icon={Tag}
                label={isFr ? "En vente/échange" : "For sale/trade"}
                value={stats.listed_helmets}
              />
              <StatCard
                icon={MessageCircle}
                label={isFr ? "Messages" : "Messages"}
                value={stats.total_messages}
                sub={`${stats.total_conversations} ${isFr ? "conversations" : "conversations"}`}
              />
            </div>

            {/* --- Phase 15.2 : indicateurs hebdomadaires --- */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16, marginBottom: 32 }}>
              <StatCard
                icon={TrendingUp}
                label={isFr ? "Taux d'activation" : "Activation rate"}
                value={`${stats.activation_rate_pct}%`}
                sub={isFr ? "Comptes avec ≥1 casque" : "Accounts with ≥1 helmet"}
              />
              <StatCard
                icon={Clock}
                label={isFr ? "Délai médian 1er casque" : "Median time to 1st helmet"}
                value={
                  stats.median_days_to_first_helmet != null
                    ? `${stats.median_days_to_first_helmet} ${isFr ? "j" : "d"}`
                    : "—"
                }
              />
              <StatCard
                icon={Repeat}
                label={isFr ? "Rétention J7 / J30" : "Retention D7 / D30"}
                value={`${stats.retention_d7_pct}% / ${stats.retention_d30_pct}%`}
              />
              <StatCard
                icon={Search}
                label={isFr ? "Recherches de lot (7j)" : "Lot searches (7d)"}
                value={stats.lot_searches_7d}
              />
              <StatCard
                icon={AlertTriangle}
                label={isFr ? "Erreurs (7j)" : "Errors (7d)"}
                value={stats.errors_7d}
              />
            </div>

            {stats.total_reports > 0 || stats.total_blocks > 0 ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  background: colors.errorBg,
                  border: `1px solid ${colors.errorBorder}`,
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 32,
                }}
              >
                <Flag size={18} color={colors.error} style={{ flexShrink: 0 }} />
                <p style={{ fontSize: 12, color: colors.error, margin: 0 }}>
                  {stats.total_reports} {isFr ? "signalement(s)" : "report(s)"} ·{" "}
                  {stats.total_blocks} {isFr ? "blocage(s)" : "block(s)"}
                </p>
              </div>
            ) : null}

            <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 20, marginBottom: 24 }}>
              <p style={{ fontSize: 10, textTransform: "uppercase", fontWeight: 800, color: colors.accent, letterSpacing: 1.5, marginBottom: 16 }}>
                {isFr ? "Nouveaux comptes (14 derniers jours)" : "New accounts (last 14 days)"}
              </p>
              <MiniBarChart
                data={buildDailySeries(stats.signups_by_day)}
                color={colors.accent}
              />
            </div>

            <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 20, marginBottom: 32 }}>
              <p style={{ fontSize: 10, textTransform: "uppercase", fontWeight: 800, color: colors.accent, letterSpacing: 1.5, marginBottom: 16 }}>
                {isFr ? "Casques ajoutés (14 derniers jours)" : "Helmets added (last 14 days)"}
              </p>
              <MiniBarChart
                data={buildDailySeries(stats.helmets_by_day)}
                color={colors.success}
              />
            </div>

            <div style={{ fontSize: 10, fontStyle: "italic", color: colors.textTertiary, textAlign: "center" }}>
              <p style={{ margin: "0 0 4px" }}>
                {isFr ? "Dernière connexion : " : "Last signup: "}
                {formatDate(stats.last_signup)}
              </p>
              <p style={{ margin: "0 0 4px" }}>
                {isFr ? "Dernier casque ajouté : " : "Last helmet added: "}
                {formatDate(stats.last_helmet_added)}
              </p>
              <p style={{ paddingTop: 8, margin: 0 }}>
                {isFr
                  ? "Un compte \"nouveau\" est créé automatiquement à chaque première visite sans session existante — ce n'est pas forcément une personne différente à chaque fois."
                  : "A \"new\" account is created automatically on every first visit without an existing session — it doesn't always mean a different person each time."}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
