import React, { useState } from "react";
import { ArrowLeft, Upload, CheckCircle2 } from "lucide-react";
import { supabase } from "../supabaseClient";
import { colors, radii } from "../styles/tokens";
import { uploadSubmissionMedia } from "../utils/cloudinary";
import { logEvent } from "../utils/analytics";

// --- CONTRIBUTION D'UN COLLECTIONNEUR (Lot Search V5, Phase 3) ---
// Une soumission est TOUJOURS indépendante du référentiel officiel :
// aucune écriture n'a lieu ailleurs que dans lot_submissions /
// lot_submission_media. Aucune correction automatique n'est appliquée
// au marquage saisi.
const MAX_PHOTOS = 6;

const SubmitLotMarking = ({ setScreen, lang }) => {
  const isFr = lang === "fr";
  const [rawMarking, setRawMarking] = useState("");
  const [suspectedManufacturer, setSuspectedManufacturer] = useState("");
  const [suspectedModel, setSuspectedModel] = useState("");
  const [provenance, setProvenance] = useState("");
  const [comments, setComments] = useState("");
  const [documentaryReferences, setDocumentaryReferences] = useState("");
  const [markingPhotos, setMarkingPhotos] = useState([]);
  const [helmetPhotos, setHelmetPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const handleFiles = (setter, existing) => (e) => {
    const files = Array.from(e.target.files || []);
    setter([...existing, ...files].slice(0, MAX_PHOTOS));
  };

  const handleSubmit = async () => {
    setError("");
    if (!rawMarking.trim()) {
      setError(isFr ? "Le marquage exact est obligatoire." : "The exact marking is required.");
      return;
    }
    if (markingPhotos.length === 0) {
      setError(
        isFr
          ? "Au moins une photographie du marquage est obligatoire."
          : "At least one photograph of the marking is required."
      );
      return;
    }
    setSubmitting(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user) throw new Error("Utilisateur non authentifié.");

      // --- 1. Enregistrement de la soumission (statut "soumise") ---
      const { data: submission, error: insertErr } = await supabase
        .from("lot_submissions")
        .insert({
          submitted_by: user.id,
          raw_marking: rawMarking.trim(),
          suspected_manufacturer: suspectedManufacturer.trim() || null,
          suspected_model: suspectedModel.trim() || null,
          provenance_declared: provenance.trim() || null,
          comments: comments.trim() || null,
          documentary_references: documentaryReferences.trim() || null,
        })
        .select()
        .single();
      if (insertErr) throw insertErr;

      // --- 2. Upload des photographies, préfixe isolé lot-submissions/<id>/ ---
      const uploadAndRecord = async (file, mediaType) => {
        const { secureUrl, publicId, mimeType, sizeBytes } = await uploadSubmissionMedia(
          file,
          submission.id
        );
        const { error: mediaErr } = await supabase.from("lot_submission_media").insert({
          submission_id: submission.id,
          media_type: mediaType,
          storage_url: secureUrl,
          public_id: publicId,
          mime_type: mimeType,
          file_size_bytes: sizeBytes,
        });
        if (mediaErr) throw mediaErr;
      };

      for (const file of markingPhotos) {
        await uploadAndRecord(file, "marking_photo");
      }
      for (const file of helmetPhotos) {
        await uploadAndRecord(file, "helmet_photo");
      }

      logEvent("lot_submission_created", { has_manufacturer: !!suspectedManufacturer.trim() });
      setDone(true);
    } catch (err) {
      console.error(err);
      setError(
        isFr
          ? `Échec de l'envoi : ${err.message || "erreur inconnue"}.`
          : `Submission failed: ${err.message || "unknown error"}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div style={styles.container}>
        <div style={styles.confirmBox}>
          <CheckCircle2 size={40} color={colors.success} />
          <h2 style={styles.confirmTitle}>
            {isFr ? "Contribution envoyée" : "Contribution submitted"}
          </h2>
          <p style={styles.confirmText}>
            {isFr
              ? "Votre contribution a été enregistrée comme « soumise ». Elle sera examinée par un administrateur avant toute intégration. Elle n'est jamais ajoutée automatiquement à la base documentaire."
              : "Your contribution has been recorded as \"submitted\". It will be reviewed by an administrator before any integration. It is never added automatically to the documentary database."}
          </p>
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            <button style={styles.secondaryBtn} onClick={() => setScreen("mylotsubmissions")}>
              {isFr ? "Suivre mes contributions" : "Track my contributions"}
            </button>
            <button style={styles.primaryBtn} onClick={() => setScreen("lotsearch")}>
              {isFr ? "Retour à la recherche" : "Back to search"}
            </button>
          </div>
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
        <div>
          <h1 style={styles.title}>{isFr ? "Signaler un marquage manquant" : "Report a missing marking"}</h1>
          <p style={styles.subtitle}>
            {isFr
              ? "Votre contribution sera examinée par un administrateur avant toute intégration. Elle n'est jamais ajoutée automatiquement."
              : "Your contribution will be reviewed by an administrator before any integration. It is never added automatically."}
          </p>
        </div>
      </header>

      <div style={styles.form}>
        <label style={styles.label}>
          {isFr ? "Marquage exact *" : "Exact marking *"}
          <input
            style={styles.input}
            value={rawMarking}
            onChange={(e) => setRawMarking(e.target.value)}
            placeholder={isFr ? "Saisi tel que vu, sans correction" : "As seen, no correction"}
          />
        </label>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <label style={{ ...styles.label, flex: "1 1 200px", minWidth: 0 }}>
            {isFr ? "Fabricant supposé (facultatif)" : "Suspected manufacturer (optional)"}
            <input
              style={styles.input}
              value={suspectedManufacturer}
              onChange={(e) => setSuspectedManufacturer(e.target.value)}
            />
          </label>
          <label style={{ ...styles.label, flex: "1 1 200px", minWidth: 0 }}>
            {isFr ? "Modèle supposé (facultatif)" : "Suspected model (optional)"}
            <input
              style={styles.input}
              value={suspectedModel}
              onChange={(e) => setSuspectedModel(e.target.value)}
            />
          </label>
        </div>

        <label style={styles.label}>
          {isFr ? "Photographies du marquage * (au moins une)" : "Marking photographs * (at least one)"}
          <FilePicker
            files={markingPhotos}
            onChange={handleFiles(setMarkingPhotos, markingPhotos)}
            isFr={isFr}
          />
        </label>

        <label style={styles.label}>
          {isFr ? "Photographie générale du casque (facultative)" : "General helmet photograph (optional)"}
          <FilePicker files={helmetPhotos} onChange={handleFiles(setHelmetPhotos, helmetPhotos)} isFr={isFr} />
        </label>

        <label style={styles.label}>
          {isFr ? "Provenance déclarée (facultative)" : "Declared provenance (optional)"}
          <input style={styles.input} value={provenance} onChange={(e) => setProvenance(e.target.value)} />
        </label>

        <label style={styles.label}>
          {isFr ? "Commentaires" : "Comments"}
          <textarea
            style={styles.textarea}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            rows={3}
          />
        </label>

        <label style={styles.label}>
          {isFr ? "Références documentaires éventuelles" : "Any documentary references"}
          <textarea
            style={styles.textarea}
            value={documentaryReferences}
            onChange={(e) => setDocumentaryReferences(e.target.value)}
            rows={2}
          />
        </label>

        {error && <p style={styles.errorText}>{error}</p>}

        <button style={styles.primaryBtn} onClick={handleSubmit} disabled={submitting}>
          <Upload size={16} style={{ marginRight: 8 }} />
          {submitting ? (isFr ? "Envoi…" : "Submitting…") : isFr ? "Envoyer" : "Send"}
        </button>
      </div>
    </div>
  );
};

const FilePicker = ({ files, onChange, isFr }) => (
  <div style={styles.filePicker}>
    <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={onChange} />
    <p style={styles.fileCount}>
      {files.length} {isFr ? "fichier(s) sélectionné(s)" : "file(s) selected"}
    </p>
  </div>
);

const styles = {
  container: { minHeight: "100vh", background: colors.background, padding: "24px 16px 60px", color: colors.textPrimary },
  header: { display: "flex", gap: 14, alignItems: "flex-start", maxWidth: 640, margin: "0 auto 24px" },
  backBtn: { background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: radii.md, padding: 8, cursor: "pointer" },
  title: { fontFamily: "Georgia, serif", fontSize: 22, margin: 0 },
  subtitle: { color: colors.textSecondary, fontSize: 13, marginTop: 6 },
  form: { maxWidth: 640, margin: "0 auto", display: "flex", flexDirection: "column", gap: 16 },
  label: { display: "flex", flexDirection: "column", gap: 6, fontSize: 13, color: colors.textSecondary },
  input: { background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: radii.md, padding: "10px 12px", color: colors.textPrimary, fontSize: 14, width: "100%", boxSizing: "border-box" },
  textarea: { background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: radii.md, padding: "10px 12px", color: colors.textPrimary, fontSize: 14, resize: "vertical", width: "100%", boxSizing: "border-box" },
  filePicker: { background: colors.surfaceSecondary, border: `1px dashed ${colors.border}`, borderRadius: radii.md, padding: 12 },
  fileCount: { fontSize: 12, color: colors.textTertiary, marginTop: 6 },
  errorText: { color: colors.error, fontSize: 13 },
  primaryBtn: { background: colors.accent, color: "#1a1a1a", border: "none", borderRadius: radii.md, padding: "12px 20px", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },
  secondaryBtn: { background: colors.surface, color: colors.textPrimary, border: `1px solid ${colors.border}`, borderRadius: radii.md, padding: "12px 20px", cursor: "pointer" },
  confirmBox: { maxWidth: 480, margin: "80px auto", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 },
  confirmTitle: { fontFamily: "Georgia, serif", fontSize: 22, margin: 0 },
  confirmText: { color: colors.textSecondary, fontSize: 14, lineHeight: 1.5 },
};

export default SubmitLotMarking;
