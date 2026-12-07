import { supabase } from "../supabaseClient";

// --- INSTRUMENTATION DU TUNNEL D'ACTIVATION (Phase 3 V2) ---
// Écrit un événement dans public.app_events (write-only côté client,
// RLS impose auth.uid() = user_id). Ne doit jamais faire échouer ni
// ralentir l'écran appelant : erreurs avalées et journalisées en
// console seulement.
export const logEvent = async (eventName, metadata = {}) => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("app_events").insert({
      user_id: user.id,
      event_name: eventName,
      metadata,
    });
    if (error) console.warn("Événement analytics non enregistré :", eventName, error.message);
  } catch (error) {
    console.warn("Événement analytics non enregistré :", eventName, error);
  }
};
