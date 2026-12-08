import React, { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { supabase } from "../supabaseClient";
import { colors, radii } from "../styles/tokens";

const STATUS_LABELS = {
  soumise: { fr: "SOUMISE", en: "SUBMITTED", color: colors.textSecondary },
  en_cours_examen: { fr: "EN COURS D'EXAMEN", en: "UNDER REVIEW", color: colors.warning },
  infos_complementaires_demandees: { fr: "COMPLÉMENT DEMANDÉ", en: "MORE INFO REQUESTED", color: colors.warning },
  acceptee: { fr: "ACCEPTÉE", en: "ACCEPTED", color: colors.success },
  refusee: { fr: "REFUSÉE", en: "REJECTED", color: colors.error },
  archivee: { fr: "ARCHIVÉE", en: "ARCHIVED", color: colors.textTertiary },
};

// --- SUIVI D'UNE CONTRIBUTION (Lot Search V5, Phase 3) ---
// Lecture strictement limitée aux soumissions de l'utilisateur courant
// (RLS : lot_submissions.submitted_by = auth.uid()). L'historique des
// décisions est obtenu via la fonction get_my_submission_reviews, qui ne
// retourne jamais internal_notes ni reviewer_id.
const MyLotSubmissions = ({ setScreen, lang }) => {
  const isFr = lang === "fr";
  const [submissions, setSubmissions] = useState([]);
  const [reviewsBySubmission, setReviewsBySubmission] = useState({});
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data, error } = await supabase
        .from("lot_submissions")
        .select("*")
        .order("created_at", { ascending: false });
      if (!mounted) return;
      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }
      setSubmissions(data || []);
      const reviewsMap = {};
      for (const s of data || []) {
        const { data: reviews } = await supabase.rpc("get_my_submission_reviews", {
          p_submission_id: s.id,
        });
        reviewsMap[s.id] = reviews || [];
      }
      if (mounted) {
        setReviewsBySubmission(reviewsMap);
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button style={styles.backBtn} onClick={() => setScreen("lotsearch")}>
          <ArrowLeft size={16} color={colors.textPrimary} />
        </button>
        <h1 style={styles.title}>{isFr ? "Mes contributions" : "My contributions"}</h1>
      </header>

      <div style={styles.list}>
        {loading && <p style={styles.muted}>{isFr ? "Chargement…" : "Loading…"}</p>}
        {errorMsg && <p style={{ color: colors.error }}>{errorMsg}</p>}
        {!loading && submissions.length === 0 && (
          <p style={styles.muted}>
            {isFr ? "Vous n'avez soumis aucune contribution." : "You have not submitted any contribution."}
          </p>
        )}
        {submissions.map((s) => {
          const status = STATUS_LABELS[s.status] || STATUS_LABELS.soumise;
          const reviews = reviewsBySubmission[s.id] || [];
          return (
            <div key={s.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <span style={styles.marking}>{s.raw_marking}</span>
                <span style={{ ...styles.badge, color: status.color, borderColor: status.color }}>
                  {isFr ? status.fr : status.en}
                </span>
              </div>
              <p style={styles.date}>
                {isFr ? "Soumis le" : "Submitted on"} {new Date(s.created_at).toLocaleDateString()}
              </p>
              {reviews.length > 0 && (
                <div style={styles.history}>
                  {reviews.map((r) => (
                    <div key={r.id} style={styles.historyItem}>
                      <span style={styles.historyDate}>{new Date(r.created_at).toLocaleDateString()}</span>
                      {" — "}
                      <span>{r.decision}</span>
                      {r.public_comment && <p style={styles.historyComment}>{r.public_comment}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: "100vh", background: colors.background, padding: "24px 16px 60px", color: colors.textPrimary },
  header: { display: "flex", gap: 14, alignItems: "center", maxWidth: 640, margin: "0 auto 24px" },
  backBtn: { background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: radii.md, padding: 8, cursor: "pointer" },
  title: { fontFamily: "Georgia, serif", fontSize: 22, margin: 0 },
  list: { maxWidth: 640, margin: "0 auto", display: "flex", flexDirection: "column", gap: 14 },
  muted: { color: colors.textTertiary, fontSize: 14 },
  card: { background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: radii.md, padding: 16 },
  cardHeader: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  marking: { fontWeight: 600, fontSize: 15 },
  badge: { fontSize: 11, border: "1px solid", borderRadius: radii.sm, padding: "3px 8px", letterSpacing: 0.5 },
  date: { fontSize: 12, color: colors.textTertiary, marginTop: 4 },
  history: { marginTop: 12, borderTop: `1px solid ${colors.border}`, paddingTop: 10, display: "flex", flexDirection: "column", gap: 6 },
  historyItem: { fontSize: 12, color: colors.textSecondary },
  historyDate: { color: colors.textTertiary },
  historyComment: { fontSize: 12, color: colors.textPrimary, marginTop: 2 },
};

export default MyLotSubmissions;
