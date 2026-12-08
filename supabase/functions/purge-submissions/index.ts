import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// --- LOT SEARCH V5 — PURGE SÉCURISÉE DES SOUMISSIONS EXPIRÉES ---
// Voir LOT_SEARCH_V5_ACTOR_ID_SECURITY_REPORT.md et
// LOT_SEARCH_V5_CLOUDINARY_PURGE_TESTS.md.
//
// NON DÉPLOYÉE. Écrite et testée en logique locale uniquement (voir
// LOT_SEARCH_V5_CLOUDINARY_PURGE_TESTS.md §"Tests non réalisables").
//
// PRINCIPE DE SÉCURITÉ CENTRAL : le "actor_id" transmis aux fonctions SQL
// n'est JAMAIS lu depuis le corps de la requête du navigateur. Il provient
// EXCLUSIVEMENT de la vérification serveur du jeton JWT de l'appelant
// (supabase.auth.getUser) puis d'une lecture service_role de admin_users.
// Un navigateur qui enverrait un autre uuid dans son JSON n'a aucun effet :
// ce champ n'est même pas lu.
//
// La clé service_role et les identifiants Cloudinary (API key/secret) ne
// sont lus que depuis les variables d'environnement de la fonction Edge
// (Deno.env) — jamais exposés au client, jamais renvoyés dans une réponse.

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const CLOUDINARY_CLOUD_NAME = Deno.env.get("CLOUDINARY_CLOUD_NAME") ?? "dmdoihdah";
const CLOUDINARY_API_KEY = Deno.env.get("CLOUDINARY_API_KEY")!;
const CLOUDINARY_API_SECRET = Deno.env.get("CLOUDINARY_API_SECRET")!;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

// Signature Cloudinary Admin API (destroy), calculée côté serveur avec le
// secret — jamais côté client. SHA-1 des paramètres triés + secret, format
// imposé par Cloudinary.
async function cloudinarySign(params: Record<string, string>): Promise<string> {
  const toSign =
    Object.keys(params)
      .sort()
      .map((k) => `${k}=${params[k]}`)
      .join("&") + CLOUDINARY_API_SECRET;
  const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(toSign));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Suppression d'UNE SEULE ressource Cloudinary par public_id. Ne prend
// jamais de préfixe ou de motif global — strictement un public_id exact,
// qui doit commencer par "lot-submissions/" (garde-fou défensif : même en
// cas d'erreur en amont, cette fonction ne peut jamais toucher aux médias
// des fiches de casques publiées, qui vivent sous un autre préfixe).
async function deleteCloudinaryResource(publicId: string): Promise<{ ok: boolean; error?: string }> {
  if (!publicId.startsWith("lot-submissions/")) {
    return { ok: false, error: `public_id hors périmètre refusé : ${publicId}` };
  }
  const timestamp = String(Math.floor(Date.now() / 1000));
  const params = { public_id: publicId, timestamp };
  const signature = await cloudinarySign(params);
  const body = new URLSearchParams({
    public_id: publicId,
    timestamp,
    api_key: CLOUDINARY_API_KEY,
    signature,
  });
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/destroy`,
    { method: "POST", body }
  );
  const data = await res.json().catch(() => ({}));
  if (data.result === "ok" || data.result === "not found") {
    // "not found" = déjà supprimé (idempotent) : traité comme un succès.
    return { ok: true };
  }
  return { ok: false, error: data.result ?? `HTTP ${res.status}` };
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);

  const authHeader = req.headers.get("authorization") ?? "";
  const jwt = authHeader.replace(/^Bearer\s+/i, "");
  if (!jwt) return json({ error: "jeton d'authentification manquant" }, 401);

  // 1. Vérification serveur de l'identité réelle de l'appelant — jamais
  //    déduite d'un champ du corps de la requête.
  const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${jwt}` } },
  });
  const { data: userData, error: userError } = await authClient.auth.getUser();
  if (userError || !userData?.user) {
    return json({ error: "session invalide ou expirée" }, 401);
  }
  const callerId: string = userData.user.id;

  // 2. Vérification serveur des droits d'administration (lecture directe,
  //    via service_role, de admin_users — pas une confiance aveugle dans
  //    un claim JWT qui pourrait être obsolète).
  const serviceClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  const { data: adminRow } = await serviceClient
    .from("admin_users")
    .select("user_id")
    .eq("user_id", callerId)
    .maybeSingle();
  if (!adminRow) {
    return json({ error: "droits administrateur requis" }, 403);
  }

  // callerId est maintenant une identité VÉRIFIÉE côté serveur. C'est la
  // SEULE valeur transmise comme actor_id aux fonctions SQL ci-dessous —
  // jamais une valeur lue depuis req.json().
  let body: { dryRun?: boolean; confirm?: boolean } = {};
  try {
    body = await req.json();
  } catch {
    // corps vide accepté, équivaut à dry-run par défaut
  }
  const dryRun = body.dryRun !== false; // dry-run par défaut, explicite pour sortir

  if (dryRun) {
    const { data, error } = await serviceClient.rpc("purge_expired_submissions", {
      dry_run: true,
      actor_id: callerId,
    });
    if (error) return json({ error: error.message }, 500);
    return json({ mode: "dry_run", actor_id: callerId, results: data });
  }

  if (!body.confirm) {
    return json({ error: "purge réelle : confirm:true requis explicitement" }, 400);
  }

  // Phase 1 : réserver les médias éligibles (idempotent, protégé contre le
  // double traitement par FOR UPDATE SKIP LOCKED côté SQL). Toute erreur RPC
  // ici est fatale pour cet appel : on ne poursuit jamais sur un résultat
  // incertain.
  const { data: eligibleMedia, error: eligibleError } = await serviceClient.rpc(
    "get_purge_eligible_media",
    { actor_id: callerId }
  );
  if (eligibleError) {
    return json({ error: `get_purge_eligible_media a échoué : ${eligibleError.message}` }, 500);
  }

  // Phase 2 : suppression Cloudinary un par un, compte-rendu systématique
  // (succès ou échec), jamais de suppression groupée. Le résultat de
  // mark_media_cloudinary_deleted est TOUJOURS contrôlé :
  //   - erreur RPC (ex : réseau, contrainte) -> le média reste dans l'état
  //     où la tentative Cloudinary l'a laissé (DELETED/FAILED selon le cas
  //     réel côté Cloudinary), MAIS le compte-rendu SQL n'est pas confirmé
  //     -> on ne le considère PAS comme traité, et on l'exclut explicitement
  //     de ce qui pourra être purgé à la phase 3 en le gardant signalé en
  //     erreur, jamais en le faisant passer pour réussi par défaut.
  //   - RPC réussie mais applied=false (réservation reprise par un autre
  //     appel, jeton différent) -> on ne compte PAS ce média comme traité
  //     par CET appel ; il sera repris par celui qui détient la réservation
  //     actuelle, pas par celui-ci. On ne réessaie jamais à l'intérieur du
  //     même appel (éviterait justement le double traitement que le jeton
  //     est censé empêcher).
  const mediaResults: Array<{
    mediaId: string;
    publicId: string;
    cloudinaryOk: boolean;
    cloudinaryError?: string;
    rpcConfirmed: boolean;
    rpcError?: string;
  }> = [];
  let anyRpcFailure = false;

  for (const media of eligibleMedia ?? []) {
    const result = await deleteCloudinaryResource(media.public_id);
    const { data: applied, error: markError } = await serviceClient.rpc(
      "mark_media_cloudinary_deleted",
      {
        p_media_id: media.media_id,
        p_success: result.ok,
        p_error_message: result.error ?? null,
        p_actor_id: callerId,
        p_reservation_token: media.reservation_token,
      }
    );

    if (markError) {
      // Ne JAMAIS poursuivre silencieusement : la suppression Cloudinary a
      // pu réussir côté Cloudinary, mais sans confirmation SQL validée, ce
      // média ne doit jamais être considéré comme confirmé supprimé — il
      // reste gelé en CLOUDINARY_DELETION_IN_PROGRESS côté base (purge_
      // expired_submissions l'exclura donc de toute suppression tant que
      // l'incident n'est pas résolu), et une erreur explicite est renvoyée
      // à l'appelant plutôt que d'être avalée.
      anyRpcFailure = true;
      mediaResults.push({
        mediaId: media.media_id,
        publicId: media.public_id,
        cloudinaryOk: result.ok,
        cloudinaryError: result.error,
        rpcConfirmed: false,
        rpcError: markError.message,
      });
      continue;
    }

    mediaResults.push({
      mediaId: media.media_id,
      publicId: media.public_id,
      cloudinaryOk: result.ok,
      cloudinaryError: result.error,
      rpcConfirmed: applied === true,
    });
  }

  // Phase 3 : suppression SQL, gatée par l'état Cloudinary de chaque média
  // (voir LOT_SEARCH_V5_SECURITY_FIX_FINAL.sql §3 — une soumission avec un
  // média encore FAILED/IN_PROGRESS est explicitement ignorée, pas supprimée).
  // Si une confirmation RPC de la phase 2 a échoué, on exécute quand même
  // cette phase (elle est de toute façon gatée par l'état réel des médias :
  // un média non confirmé reste IN_PROGRESS ou FAILED, donc bloquant), mais
  // on le signale explicitement dans la réponse plutôt que de prétendre que
  // tout s'est bien passé.
  const { data: purgeResults, error: purgeError } = await serviceClient.rpc(
    "purge_expired_submissions",
    { dry_run: false, actor_id: callerId }
  );
  if (purgeError) {
    return json({
      error: `purge_expired_submissions a échoué : ${purgeError.message}`,
      media_results: mediaResults,
    }, 500);
  }

  return json({
    mode: "real_purge",
    actor_id: callerId,
    partial_rpc_failure: anyRpcFailure,
    media_results: mediaResults,
    submission_results: purgeResults,
  });
});
