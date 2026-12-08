import React, { useEffect, useRef, useState } from "react";
import {
  X,
  ArrowLeft,
  MessageCircle,
  Send,
  HardHat,
  ShieldAlert,
  Loader2,
  Paperclip,
  MoreVertical,
  UserX,
  UserCheck,
  Flag,
} from "lucide-react";
import { supabase } from "../supabaseClient";
import { uploadToCloudinary } from "../utils/cloudinary";
import { colors } from "../styles/tokens";
import EmptyState from "../components/EmptyState";

// Messagerie entre membres sécurisés. Une seule conversation par paire
// d'utilisateurs (comme une vraie messagerie), les nouveaux messages
// arrivent en direct via Supabase Realtime -- pas besoin de rafraîchir.
export default function Messages({
  setScreen,
  lang,
  authUserId,
  initialConversationId,
  onConsumedInitial,
}) {
  const isFr = lang === "fr";
  const [view, setView] = useState("inbox"); // inbox | thread
  const [conversations, setConversations] = useState([]);
  const [loadingInbox, setLoadingInbox] = useState(true);
  const [activeConv, setActiveConv] = useState(null); // { id, other_username, helmet_model, helmet_image }
  const [messages, setMessages] = useState([]);
  const [loadingThread, setLoadingThread] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showTip, setShowTip] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [blocking, setBlocking] = useState(false);
  const [reporting, setReporting] = useState(false);
  const scrollRef = useRef(null);

  const loadInbox = async () => {
    setLoadingInbox(true);
    const { data, error } = await supabase.rpc("get_my_conversations");
    if (!error) setConversations(data || []);
    setLoadingInbox(false);
  };

  useEffect(() => {
    loadInbox();
    // eslint-disable-next-line
  }, []);

  const openThread = async (conv) => {
    setActiveConv(conv);
    setView("thread");
    setLoadingThread(true);
    setShowTip(true);
    setShowMenu(false);
    setShowReportForm(false);
    setReportReason("");
    // Entrée d'historique dédiée pour que le geste "retour" ramène à la
    // liste des conversations plutôt que de quitter la messagerie.
    window.history.pushState({ screen: "messages", view: "thread" }, "");

    const { data } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", conv.id)
      .order("created_at", { ascending: true });
    setMessages(data || []);
    setLoadingThread(false);

    await supabase.rpc("mark_conversation_read", { p_conversation_id: conv.id });
    loadInbox();
  };

  // Ouvre directement le fil venant d'un bouton "Contacter" ailleurs
  // dans l'app (Galerie / Vente & Échange).
  useEffect(() => {
    if (!initialConversationId) return;
    (async () => {
      const { data } = await supabase.rpc("get_my_conversations");
      const conv = (data || []).find((c) => c.id === initialConversationId);
      if (conv) await openThread(conv);
      onConsumedInitial?.();
    })();
    // eslint-disable-next-line
  }, [initialConversationId]);

  // Geste "retour" (ou bouton retour navigateur) depuis un fil ouvert :
  // revient à la liste des conversations plutôt que de quitter la
  // messagerie, en cohérence avec l'entrée d'historique poussée par
  // openThread().
  useEffect(() => {
    const onPopState = (event) => {
      if (event.state?.screen === "messages" && event.state?.view !== "thread") {
        setView("inbox");
        setActiveConv(null);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Temps réel : les nouveaux messages du fil ouvert apparaissent sans
  // avoir besoin de rafraîchir.
  useEffect(() => {
    if (!activeConv) return;
    const channel = supabase
      .channel(`messages-${activeConv.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${activeConv.id}`,
        },
        (payload) => {
          setMessages((prev) =>
            prev.some((m) => m.id === payload.new.id) ? prev : [...prev, payload.new]
          );
          if (payload.new.sender_id !== authUserId) {
            supabase.rpc("mark_conversation_read", {
              p_conversation_id: activeConv.id,
            });
          }
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeConv, authUserId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body || !activeConv) return;
    setSending(true);
    setDraft("");
    const { error } = await supabase.from("messages").insert({
      conversation_id: activeConv.id,
      sender_id: authUserId,
      body,
    });
    setSending(false);
    if (error) {
      alert(
        error.code === "42501"
          ? isFr
            ? "Impossible d'envoyer ce message."
            : "This message could not be sent."
          : "Erreur : " + error.message
      );
      setDraft(body);
    }
  };

  const handleAttach = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file || !activeConv) return;
    setUploadingImage(true);
    try {
      const url = await uploadToCloudinary(file);
      const { error } = await supabase.from("messages").insert({
        conversation_id: activeConv.id,
        sender_id: authUserId,
        image_url: url,
      });
      if (error) throw error;
    } catch (err) {
      alert((isFr ? "Erreur d'envoi de la photo : " : "Error sending photo: ") + err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleToggleBlock = async () => {
    if (!activeConv) return;
    setBlocking(true);
    setShowMenu(false);
    if (activeConv.i_blocked_them) {
      const { error } = await supabase
        .from("blocked_users")
        .delete()
        .eq("blocker_id", authUserId)
        .eq("blocked_id", activeConv.other_user_id);
      if (!error) {
        setActiveConv((c) => ({ ...c, i_blocked_them: false }));
      }
    } else {
      const { error } = await supabase.from("blocked_users").insert({
        blocker_id: authUserId,
        blocked_id: activeConv.other_user_id,
      });
      if (!error) {
        setActiveConv((c) => ({ ...c, i_blocked_them: true }));
      }
    }
    setBlocking(false);
    loadInbox();
  };

  const handleReport = async (e) => {
    e.preventDefault();
    if (!activeConv || !reportReason.trim()) return;
    setReporting(true);
    const { error } = await supabase.from("reports").insert({
      reporter_id: authUserId,
      reported_id: activeConv.other_user_id,
      conversation_id: activeConv.id,
      reason: reportReason.trim(),
    });
    setReporting(false);
    if (error) {
      alert("Erreur : " + error.message);
      return;
    }
    setShowReportForm(false);
    setReportReason("");
    alert(isFr ? "Signalement envoyé. Merci." : "Report sent. Thank you.");
  };

  return (
    <div
      className="h-screen overflow-y-auto flex flex-col"
      style={{ background: colors.background, color: colors.textPrimary, fontFamily: colors.fontSans }}
    >
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 20px",
          borderBottom: `1px solid ${colors.border}`,
          background: colors.background,
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          {view === "thread" ? (
            <button type="button" onClick={() => window.history.back()} style={{ color: colors.accent }}>
              <ArrowLeft size={20} />
            </button>
          ) : (
            <MessageCircle color={colors.accent} size={22} />
          )}
          <h2 style={{ fontFamily: colors.fontSerif, fontSize: "20px", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {view === "thread" ? activeConv?.other_username : isFr ? "Messagerie" : "Messages"}
          </h2>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          {view === "thread" && (
            <div style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setShowMenu((v) => !v)}
                style={{ width: 34, height: 34, borderRadius: "50%", background: colors.surface, border: `1px solid ${colors.border}`, display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                <MoreVertical size={16} color={colors.textPrimary} />
              </button>
              {showMenu && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "100%",
                    marginTop: 8,
                    width: 200,
                    background: colors.surface,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 12,
                    overflow: "hidden",
                    zIndex: 30,
                  }}
                >
                  <button
                    type="button"
                    onClick={handleToggleBlock}
                    disabled={blocking}
                    style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", fontSize: "12.5px", fontWeight: 600, textAlign: "left", opacity: blocking ? 0.4 : 1 }}
                  >
                    {activeConv?.i_blocked_them ? <UserCheck size={14} /> : <UserX size={14} />}
                    {activeConv?.i_blocked_them ? (isFr ? "Débloquer" : "Unblock") : isFr ? "Bloquer" : "Block"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      setShowReportForm(true);
                    }}
                    style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", fontSize: "12.5px", fontWeight: 600, textAlign: "left", color: colors.error }}
                  >
                    <Flag size={14} />
                    {isFr ? "Signaler" : "Report"}
                  </button>
                </div>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={() => setScreen("home")}
            style={{ width: 34, height: 34, borderRadius: "50%", background: colors.surface, border: `1px solid ${colors.border}`, display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <X size={16} color={colors.textPrimary} />
          </button>
        </div>
      </div>

      {view === "inbox" && (
        <div className="max-w-2xl mx-auto w-full" style={{ padding: 20, flex: 1 }}>
          {loadingInbox && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "96px 0", color: colors.textSecondary }}>
              <Loader2 size={28} className="animate-spin" style={{ marginBottom: 12 }} />
              <p style={{ fontSize: "12.5px" }}>{isFr ? "Chargement..." : "Loading..."}</p>
            </div>
          )}

          {!loadingInbox && conversations.length === 0 && (
            <EmptyState
              icon={MessageCircle}
              title={isFr ? "Aucune conversation" : "No conversations"}
              description={
                isFr
                  ? "Contacte un membre depuis la Galerie ou Vente & Échange pour démarrer."
                  : "Contact a member from the Gallery or Buy & Trade to get started."
              }
            />
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {conversations.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => openThread(c)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  background: colors.surface,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 14,
                  padding: 14,
                  textAlign: "left",
                }}
              >
                <div style={{ width: 52, height: 52, borderRadius: 12, background: colors.surfaceSecondary, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, overflow: "hidden" }}>
                  {c.helmet_image ? (
                    <img src={c.helmet_image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <HardHat size={22} color={colors.textTertiary} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <p style={{ fontWeight: 700, color: colors.accent, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.other_username}</p>
                    {c.unread_count > 0 && (
                      <span style={{ background: colors.error, color: "#fff", fontSize: "10px", fontWeight: 700, minWidth: 20, height: 20, padding: "0 5px", borderRadius: "9999px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        {c.unread_count > 9 ? "9+" : c.unread_count}
                      </span>
                    )}
                  </div>
                  {c.helmet_model && (
                    <p style={{ fontSize: "9.5px", textTransform: "uppercase", fontWeight: 700, color: colors.textTertiary, letterSpacing: "0.05em" }}>{c.helmet_model}</p>
                  )}
                  <p
                    style={{
                      fontSize: "12.5px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      color: c.unread_count > 0 ? colors.textPrimary : colors.textSecondary,
                      fontWeight: c.unread_count > 0 ? 700 : 400,
                      fontStyle: c.unread_count > 0 ? "normal" : "italic",
                    }}
                  >
                    {c.last_message || (isFr ? "Aucun message" : "No message yet")}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {view === "thread" && (
        <div className="max-w-2xl mx-auto w-full" style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {activeConv?.helmet_model && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", borderBottom: `1px solid ${colors.border}`, flexShrink: 0 }}>
              {activeConv.helmet_image && (
                <img src={activeConv.helmet_image} alt="" style={{ width: 34, height: 34, borderRadius: 8, objectFit: "cover" }} />
              )}
              <p style={{ fontSize: "10.5px", textTransform: "uppercase", fontWeight: 700, color: colors.accent, letterSpacing: "0.05em" }}>
                {isFr ? "À propos de : " : "About: "}
                {activeConv.helmet_model}
              </p>
            </div>
          )}

          {showTip && (
            <div style={{ margin: "12px 16px 0", padding: 12, background: colors.warningBg, border: `1px solid ${colors.warningBorder}`, borderRadius: 12, display: "flex", gap: 10, alignItems: "flex-start", flexShrink: 0 }}>
              <ShieldAlert size={16} color={colors.warning} style={{ flexShrink: 0, marginTop: 2 }} />
              <p style={{ fontSize: "11px", lineHeight: 1.6, color: colors.warning, flex: 1 }}>
                {isFr
                  ? "Ne paie jamais avant d'avoir reçu ou inspecté la pièce, méfie-toi des offres trop urgentes, et utilise la fiche vérifiée pour t'assurer que l'annonce correspond bien à une pièce enregistrée sur l'app."
                  : "Never pay before receiving or inspecting the piece, be wary of urgent pressure, and use the verified record to make sure the listing matches a piece registered on the app."}
              </p>
              <button type="button" onClick={() => setShowTip(false)} style={{ color: colors.warning, opacity: 0.7, flexShrink: 0 }}>
                <X size={14} />
              </button>
            </div>
          )}

          {showReportForm && (
            <form
              onSubmit={handleReport}
              style={{ margin: "12px 16px 0", padding: 12, background: colors.errorBg, border: `1px solid ${colors.errorBorder}`, borderRadius: 12, flexShrink: 0, display: "flex", flexDirection: "column", gap: 8 }}
            >
              <p style={{ fontSize: "10.5px", textTransform: "uppercase", fontWeight: 700, color: colors.error, letterSpacing: "0.05em" }}>
                {isFr ? "Signaler ce membre" : "Report this member"}
              </p>
              <textarea
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder={isFr ? "Explique le problème..." : "Describe the issue..."}
                rows={3}
                style={{ width: "100%", boxSizing: "border-box", background: colors.surface, border: `1px solid ${colors.errorBorder}`, borderRadius: 10, padding: "8px 12px", fontSize: "12.5px", color: colors.textPrimary, outline: "none", resize: "none" }}
              />
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setShowReportForm(false)}
                  style={{ flex: 1, padding: "10px 0", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: colors.textSecondary }}
                >
                  {isFr ? "Annuler" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={reporting || !reportReason.trim()}
                  style={{ flex: 1, padding: "10px 0", background: colors.errorBg, border: `1px solid ${colors.errorBorder}`, color: colors.error, borderRadius: 10, fontSize: "11px", fontWeight: 700, textTransform: "uppercase", opacity: reporting || !reportReason.trim() ? 0.4 : 1 }}
                >
                  {reporting ? (isFr ? "Envoi..." : "Sending...") : isFr ? "Envoyer" : "Send"}
                </button>
              </div>
            </form>
          )}

          <div className="custom-scrollbar" style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
            {loadingThread && (
              <div style={{ display: "flex", justifyContent: "center", padding: "40px 0", opacity: 0.5 }}>
                <Loader2 size={22} className="animate-spin" />
              </div>
            )}
            {!loadingThread &&
              messages.map((m) => {
                const mine = m.sender_id === authUserId;
                return (
                  <div key={m.id} style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start" }}>
                    <div
                      style={{
                        maxWidth: "75%",
                        borderRadius: 16,
                        overflow: "hidden",
                        background: mine ? colors.accent : colors.surface,
                        border: mine ? "none" : `1px solid ${colors.border}`,
                        borderBottomRightRadius: mine ? 4 : 16,
                        borderBottomLeftRadius: mine ? 16 : 4,
                      }}
                    >
                      {m.image_url && (
                        <a href={m.image_url} target="_blank" rel="noopener noreferrer">
                          <img src={m.image_url} alt="" style={{ maxWidth: "100%", maxHeight: 256, objectFit: "cover", display: "block" }} />
                        </a>
                      )}
                      {m.body && (
                        <p style={{ padding: "10px 14px", fontSize: "13.5px", lineHeight: 1.5, color: mine ? colors.background : colors.textPrimary }}>
                          {m.body}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            <div ref={scrollRef} />
          </div>

          {activeConv?.i_blocked_them ? (
            <div style={{ padding: 16, borderTop: `1px solid ${colors.border}`, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <p style={{ fontSize: "12.5px", fontStyle: "italic", color: colors.textSecondary }}>
                {isFr ? "Tu as bloqué ce membre." : "You've blocked this member."}
              </p>
              <button
                type="button"
                onClick={handleToggleBlock}
                disabled={blocking}
                style={{ padding: "8px 16px", border: `1px solid ${colors.accent}`, color: colors.accent, borderRadius: "9999px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", flexShrink: 0 }}
              >
                {isFr ? "Débloquer" : "Unblock"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSend} style={{ padding: 16, borderTop: `1px solid ${colors.border}`, display: "flex", gap: 8, flexShrink: 0 }}>
              <label
                style={{
                  padding: 12,
                  background: colors.surface,
                  border: `1px solid ${colors.border}`,
                  borderRadius: "9999px",
                  flexShrink: 0,
                  color: colors.accent,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {uploadingImage ? <Loader2 size={17} className="animate-spin" /> : <Paperclip size={17} />}
                <input type="file" accept="image/*" style={{ display: "none" }} disabled={uploadingImage} onChange={handleAttach} />
              </label>
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={isFr ? "Écris un message..." : "Write a message..."}
                style={{ flex: 1, minWidth: 0, boxSizing: "border-box", background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: "9999px", padding: "12px 16px", fontSize: "13.5px", color: colors.textPrimary, outline: "none" }}
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                style={{
                  padding: 12,
                  background: colors.accent,
                  color: colors.background,
                  border: "none",
                  borderRadius: "9999px",
                  flexShrink: 0,
                  opacity: sending || !draft.trim() ? 0.4 : 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Send size={17} />
              </button>
            </form>
          )}
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(185, 138, 80, 0.3); border-radius: 10px; }
      `}</style>
    </div>
  );
}
