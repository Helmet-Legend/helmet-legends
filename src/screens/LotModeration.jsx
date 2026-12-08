import React, { useEffect, useState } from "react";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { supabase } from "../supabaseClient";
import { colors, radii } from "../styles/tokens";

const STATUS_OPTIONS = ["soumise", "en_cours_examen", "infos_complementaires_demandees", "acceptee", "refusee", "archivee"];

// --- MODÉRATION DES CONTRIBUTIONS (Lot Search V5, Phase 3) ---
// Accès RLS réservé aux administrateurs (admin_users). Toute décision
// passe par lot_submission_reviews, qui journalise automatiquement
// (trigger) dans lot_change_log. Une acceptation ne modifie JAMAIS
// automatiquement le référentiel — elle reste une décision humaine
// distincte, non implémentée ici (voir LOT_SEARCH_V5_USER_FLOWS.md §3).
const LotModeration = ({ setScreen, lang }) => {
  const isFr = lang === "fr";
  const [isAdmin, setIsAdmin] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [media, setMedia] = useState({});
  const [filterStatus, setFilterStatus] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selected, setSelected] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [compareResult, setCompareResult] = useState(null);
  const [publicComment, setPublicComment] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    supabase.rpc("am_i_admin").then(({ data }) => setIsAdmin(!!data));
  }, []);

  const loadSubmissions = async () => {
    let query = supabase.from("lot_submissions").select("*").order("created_at", { ascending: false });
    if (filterStatus) query = query.eq("status", filterStatus);
    if (searchTerm.trim()) query = query.ilike("raw_marking", `%${searchTerm.trim()}%`);
    const { data } = await query;
    setSubmissions(data || []);
  };

  useEffect(() => {
    if (isAdmin) loadSubmissions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, filterStatus]);

  const openSubmission = async (s) => {
    setSelected(s);
    setPublicComment("");
    setInternalNotes("");
    setFeedback("");
    const { data: mediaRows } = await supabase
      .from("lot_submission_media")
      .select("*")
      .eq("submission_id", s.id);
    setMedia((prev) => ({ ...prev, [s.id]: mediaRows || [] }));

    const { data: reviewRows } = await supabase
      .from("lot_submission_reviews")
      .select("*")
      .eq("submission_id", s.id)
      .order("created_at", { ascending: true });
    setReviews(reviewRows || []);

    // Comparaison en lecture seule avec le moteur V4.1 — jamais modifié.
    if (s.suspected_manufacturer) {
      const { data: cmp } = await supabase.functions.invoke("search-lot-registry", {
        body: { action: "search", manufacturer: s.suspected_manufacturer, lotNumber: s.raw_marking },
      });
      setCompareResult(cmp || null);
    } else {
      setCompareResult(null);
    }
  };

  const recordDecision = async (decision, newStatus) => {
    if (!selected) return;
    setBusy(true);
    setFeedback("");
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const { error: reviewErr } = await supabase.from("lot_submission_reviews").insert({
        submission_id: selected.id,
        reviewer_id: session.user.id,
        decision,
        public_comment: publicComment.trim() || null,
        internal_notes: internalNotes.trim() || null,
      });
      if (reviewErr) throw reviewErr;

      const { error: updateErr } = await supabase
        .from("lot_submissions")
        .update({ status: newStatus })
        .eq("id", selected.id);
      if (updateErr) throw updateErr;

      setFeedback(isFr ? "Décision enregistrée." : "Decision recorded.");
      setSelected((prev) => ({ ...prev, status: newStatus }));
      await loadSubmissions();
      const { data: reviewRows } = await supabase
        .from("lot_submission_reviews")
        .select("*")
        .eq("submission_id", selected.id)
        .order("created_at", { ascending: true });
      setReviews(reviewRows || []);
    } catch (err) {
      setFeedback((isFr ? "Erreur : " : "Error: ") + err.message);
    } finally {
      setBusy(false);
    }
  };

  if (isAdmin === null) {
    return <div style={styles.container}>{isFr ? "Vérification des droits…" : "Checking access…"}</div>;
  }
  if (!isAdmin) {
    return (
      <div style={styles.container}>
        <div style={styles.deniedBox}>
          <ShieldAlert size={32} color={colors.error} />
          <p style={{ marginTop: 10 }}>
            {isFr
              ? "Accès réservé aux administrateurs autorisés."
              : "Access restricted to authorized administrators."}
          </p>
          <button style={styles.secondaryBtn} onClick={() => setScreen("lotsearch")}>
            {isFr ? "Retour" : "Back"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button style={styles.backBtn} onClick={() => setScreen("lotsearch")}>
          <ArrowLeft size={16} color={colors.textPrimary} />
        </button>
        <h1 style={styles.title}>{isFr ? "Modération des contributions" : "Contribution moderation"}</h1>
      </header>

      <div style={styles.toolbar}>
        <input
          style={styles.input}
          placeholder={isFr ? "Recherche par marquage…" : "Search by marking…"}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && loadSubmissions()}
        />
        <select style={styles.input} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">{isFr ? "Tous les statuts" : "All statuses"}</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button style={styles.secondaryBtn} onClick={loadSubmissions}>
          {isFr ? "Filtrer" : "Filter"}
        </button>
      </div>

      <div style={styles.layout}>
        <div style={styles.listPanel}>
          {submissions.map((s) => (
            <div
              key={s.id}
              style={{ ...styles.listItem, ...(selected?.id === s.id ? styles.listItemActive : {}) }}
              onClick={() => openSubmission(s)}
            >
              <span>{s.raw_marking}</span>
              <span style={styles.listStatus}>{s.status}</span>
            </div>
          ))}
          {submissions.length === 0 && <p style={styles.muted}>{isFr ? "Aucune contribution." : "No contribution."}</p>}
        </div>

        <div style={styles.detailPanel}>
          {!selected && <p style={styles.muted}>{isFr ? "Sélectionnez une contribution." : "Select a contribution."}</p>}
          {selected && (
            <>
              <h2 style={styles.detailTitle}>{selected.raw_marking}</h2>
              <p style={styles.meta}>
                {isFr ? "Fabricant supposé" : "Suspected manufacturer"}: {selected.suspected_manufacturer || "—"} ·{" "}
                {isFr ? "Modèle" : "Model"}: {selected.suspected_model || "—"}
              </p>
              {selected.provenance_declared && <p style={styles.meta}>{isFr ? "Provenance" : "Provenance"}: {selected.provenance_declared}</p>}
              {selected.comments && <p style={styles.meta}>{isFr ? "Commentaires" : "Comments"}: {selected.comments}</p>}
              {selected.documentary_references && (
                <p style={styles.meta}>{isFr ? "Sources proposées" : "Proposed sources"}: {selected.documentary_references}</p>
              )}

              <div style={styles.section}>
                <h3 style={styles.sectionTitle}>{isFr ? "Photographies" : "Photographs"}</h3>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {(media[selected.id] || []).map((m) => (
                    <img key={m.id} src={m.storage_url} alt={m.media_type} style={styles.thumb} />
                  ))}
                  {(media[selected.id] || []).length === 0 && <p style={styles.muted}>{isFr ? "Aucune" : "None"}</p>}
                </div>
              </div>

              <div style={styles.section}>
                <h3 style={styles.sectionTitle}>
                  {isFr ? "Comparaison avec le référentiel (moteur V4.1, lecture seule)" : "Comparison with the registry (V4.1 engine, read-only)"}
                </h3>
                <p style={styles.meta}>
                  {compareResult ? `${isFr ? "Statut" : "Status"}: ${compareResult.status}` : isFr ? "Aucun fabricant supposé renseigné." : "No suspected manufacturer provided."}
                </p>
              </div>

              <div style={styles.section}>
                <h3 style={styles.sectionTitle}>{isFr ? "Historique des décisions" : "Decision history"}</h3>
                {reviews.length === 0 && <p style={styles.muted}>{isFr ? "Aucune décision encore." : "No decision yet."}</p>}
                {reviews.map((r) => (
                  <div key={r.id} style={styles.reviewItem}>
                    <strong>{r.decision}</strong> — {new Date(r.created_at).toLocaleString()}
                    {r.public_comment && <p style={styles.meta}>{isFr ? "Public" : "Public"}: {r.public_comment}</p>}
                    {r.internal_notes && <p style={styles.meta}>{isFr ? "Interne" : "Internal"}: {r.internal_notes}</p>}
                  </div>
                ))}
              </div>

              <div style={styles.section}>
                <label style={styles.label}>
                  {isFr ? "Commentaire public (visible du contributeur)" : "Public comment (visible to the contributor)"}
                  <textarea style={styles.textarea} rows={2} value={publicComment} onChange={(e) => setPublicComment(e.target.value)} />
                </label>
                <label style={styles.label}>
                  {isFr ? "Notes internes (non visibles du contributeur)" : "Internal notes (not visible to the contributor)"}
                  <textarea style={styles.textarea} rows={2} value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} />
                </label>
                {feedback && <p style={styles.meta}>{feedback}</p>}
                <div style={styles.actionsRow}>
                  <button disabled={busy} style={styles.secondaryBtn} onClick={() => recordDecision("mise_en_attente", "en_cours_examen")}>
                    {isFr ? "Mettre en attente" : "Put on hold"}
                  </button>
                  <button disabled={busy} style={styles.secondaryBtn} onClick={() => recordDecision("infos_demandees", "infos_complementaires_demandees")}>
                    {isFr ? "Demander des infos" : "Request info"}
                  </button>
                  <button disabled={busy} style={styles.acceptBtn} onClick={() => recordDecision("acceptee", "acceptee")}>
                    {isFr ? "Accepter" : "Accept"}
                  </button>
                  <button disabled={busy} style={styles.rejectBtn} onClick={() => recordDecision("refusee", "refusee")}>
                    {isFr ? "Refuser" : "Reject"}
                  </button>
                  <button disabled={busy} style={styles.secondaryBtn} onClick={() => recordDecision("archivee", "archivee")}>
                    {isFr ? "Archiver" : "Archive"}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: "100vh", background: colors.background, padding: "24px 16px 60px", color: colors.textPrimary },
  header: { display: "flex", gap: 14, alignItems: "center", maxWidth: 1100, margin: "0 auto 16px" },
  backBtn: { background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: radii.md, padding: 8, cursor: "pointer" },
  title: { fontFamily: "Georgia, serif", fontSize: 22, margin: 0 },
  toolbar: { maxWidth: 1100, margin: "0 auto 16px", display: "flex", gap: 10 },
  input: { background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: radii.md, padding: "8px 10px", color: colors.textPrimary, fontSize: 13 },
  layout: { maxWidth: 1100, margin: "0 auto", display: "flex", gap: 16 },
  listPanel: { flex: "0 0 280px", display: "flex", flexDirection: "column", gap: 6 },
  listItem: { display: "flex", justifyContent: "space-between", background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: radii.sm, padding: "8px 10px", fontSize: 13, cursor: "pointer" },
  listItemActive: { borderColor: colors.accent },
  listStatus: { color: colors.textTertiary, fontSize: 11 },
  detailPanel: { flex: 1, background: colors.surfaceSecondary, border: `1px solid ${colors.border}`, borderRadius: radii.md, padding: 20 },
  detailTitle: { fontSize: 18, margin: "0 0 10px" },
  meta: { fontSize: 13, color: colors.textSecondary, margin: "4px 0" },
  section: { marginTop: 18, borderTop: `1px solid ${colors.border}`, paddingTop: 14 },
  sectionTitle: { fontSize: 13, textTransform: "uppercase", letterSpacing: 0.5, color: colors.textTertiary, margin: "0 0 8px" },
  thumb: { width: 80, height: 80, objectFit: "cover", borderRadius: radii.sm, border: `1px solid ${colors.border}` },
  reviewItem: { fontSize: 13, marginBottom: 8 },
  label: { display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: colors.textSecondary, marginBottom: 10 },
  textarea: { background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: radii.sm, padding: 8, color: colors.textPrimary, fontSize: 13 },
  actionsRow: { display: "flex", gap: 8, flexWrap: "wrap" },
  secondaryBtn: { background: colors.surface, color: colors.textPrimary, border: `1px solid ${colors.border}`, borderRadius: radii.md, padding: "8px 14px", cursor: "pointer", fontSize: 13 },
  acceptBtn: { background: colors.success, color: "#1a1a1a", border: "none", borderRadius: radii.md, padding: "8px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600 },
  rejectBtn: { background: colors.error, color: "#1a1a1a", border: "none", borderRadius: radii.md, padding: "8px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600 },
  muted: { color: colors.textTertiary, fontSize: 13 },
  deniedBox: { maxWidth: 400, margin: "100px auto", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" },
};

export default LotModeration;
