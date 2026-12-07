import React, { useState } from "react";
import { Flag, Loader2 } from "lucide-react";
import { supabase } from "../supabaseClient";

// --- SIGNALEMENT D'UNE PUBLICATION (Phase 10.1 / 10.2) ---
// Jusqu'ici, seuls les admins pouvaient retirer une pièce de la
// Galerie/des Annonces (handleHide) : aucun moyen pour un utilisateur
// normal de signaler un contenu. Délègue à la RPC `report_helmet`, qui
// résout le propriétaire côté serveur (jamais exposé au client).
export default function ReportButton({ helmetId, lang }) {
  const isFr = lang === "fr";
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) return;
    setSending(true);
    const { error } = await supabase.rpc("report_helmet", {
      p_helmet_id: helmetId,
      p_reason: reason.trim(),
    });
    setSending(false);
    if (error) {
      alert((isFr ? "Erreur : " : "Error: ") + error.message);
      return;
    }
    setSent(true);
    setOpen(false);
    setReason("");
  };

  if (sent) {
    return (
      <p className="mt-2 text-[10px] italic text-center opacity-50">
        {isFr ? "Signalement envoyé. Merci." : "Report sent. Thank you."}
      </p>
    );
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mt-2 w-full flex items-center justify-center gap-2 py-2 text-[10px] font-black uppercase tracking-widest text-amber-200/40 hover:text-red-400 transition-colors"
      >
        <Flag size={12} />
        {isFr ? "Signaler" : "Report"}
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-2 space-y-2">
      <textarea
        rows="2"
        required
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder={isFr ? "Motif du signalement..." : "Reason for reporting..."}
        className="w-full bg-black/60 border border-red-900/30 rounded-lg px-3 py-2 text-xs outline-none focus:border-red-500"
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="flex-1 py-2 text-[10px] font-black uppercase tracking-widest opacity-60"
        >
          {isFr ? "Annuler" : "Cancel"}
        </button>
        <button
          type="submit"
          disabled={sending || !reason.trim()}
          className="flex-1 py-2 bg-red-900/40 border border-red-700/50 text-red-300 rounded-lg text-[10px] font-black uppercase tracking-widest disabled:opacity-40"
        >
          {sending ? <Loader2 size={12} className="animate-spin mx-auto" /> : isFr ? "Envoyer" : "Send"}
        </button>
      </div>
    </form>
  );
}
