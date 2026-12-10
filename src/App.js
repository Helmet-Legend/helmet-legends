import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
import { supabase } from "./supabaseClient";
import { logEvent } from "./utils/analytics";
import Home from "./screens/Home";
import ErrorBoundary from "./components/ErrorBoundary";
const Registry = lazy(() => import("./screens/Registry"));
const Stats = lazy(() => import("./screens/Stats"));
const AddHelmet = lazy(() => import("./screens/AddHelmet"));
const Details = lazy(() => import("./screens/Details"));
const Expert = lazy(() => import("./screens/Expert"));
const Compare = lazy(() => import("./screens/Compare"));
const Handbook = lazy(() => import("./screens/Handbook"));
const LotSearch = lazy(() => import("./screens/LotSearch"));
const SubmitLotMarking = lazy(() => import("./screens/SubmitLotMarking"));
const MyLotSubmissions = lazy(() => import("./screens/MyLotSubmissions"));
const LotModeration = lazy(() => import("./screens/LotModeration"));
const Account = lazy(() => import("./screens/Account"));
const Gallery = lazy(() => import("./screens/Gallery"));
const Listings = lazy(() => import("./screens/Listings"));
const Messages = lazy(() => import("./screens/Messages"));
const Links = lazy(() => import("./screens/Links"));
const Dashboard = lazy(() => import("./screens/Dashboard"));

const VALID_HASH_SCREENS = new Set([
  "home",
  "registry",
  "add",
  "stats",
  "expert",
  "compare",
  "handbook",
  "lotsearch",
  "submitlotmarking",
  "mylotsubmissions",
  "lotmoderation",
  "account",
  "gallery",
  "listings",
  "messages",
  "links",
  "dashboard",
]);

function getInitialScreenFromHash() {
  if (typeof window === "undefined") return "home";
  const raw = (window.location.hash || "").replace(/^#\/?/, "").trim().toLowerCase();
  return VALID_HASH_SCREENS.has(raw) ? raw : "home";
}

export default function App() {
  const [screen, setScreenState] = useState(getInitialScreenFromHash);
  const [selectedHelmet, setSelectedHelmet] = useState(null);
  const [lang, setLang] = useState("fr");
  const [collection, setCollection] = useState([]);
  const [authUser, setAuthUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [pendingConversationId, setPendingConversationId] = useState(null);
  const isUpgraded = !!authUser && authUser.is_anonymous === false;

  // --- AJOUTER UN NOUVEAU CASQUE DEPUIS L'ACCUEIL (CTA premier casque) ---
  // Réinitialise explicitement la sélection : sans ça, un ancien
  // selectedHelmet (laissé par une précédente édition) ferait atterrir
  // sur une modification au lieu d'une nouvelle fiche vierge.
  const handleAddNew = () => {
    setSelectedHelmet(null);
    setScreen("add");
  };

  // --- NAVIGATION AVEC HISTORIQUE NATIF (geste "retour" mobile) ---
  // Chaque écran devient une entrée d'historique, pour que le geste de
  // balayage retour d'Android (ou le bouton retour du navigateur) navigue
  // entre les écrans de l'app au lieu de la fermer.
  const setScreen = (next) => {
    setScreenState(next);
    const targetHash = VALID_HASH_SCREENS.has(next) ? `#${next}` : "#home";
    if (window.location.hash !== targetHash) {
      window.history.pushState({ screen: next }, "", targetHash);
    } else {
      window.history.pushState({ screen: next }, "");
    }
    try { if (typeof window.scrollTo === "function") window.scrollTo(0, 0); } catch {}
  };

  useEffect(() => {
    const initial = getInitialScreenFromHash();
    window.history.replaceState({ screen: initial }, "", `#${initial}`);
    const onPopState = (event) => {
      setScreenState(event.state?.screen || getInitialScreenFromHash());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // --- CONTACTER LE PROPRIÉTAIRE D'UNE PIÈCE (galerie / annonces) ---
  const handleContact = async (helmetId) => {
    const { data, error } = await supabase.rpc("start_conversation_about_helmet", {
      p_helmet_id: helmetId,
    });
    if (error) {
      alert("Erreur : " + error.message);
      return;
    }
    setPendingConversationId(data);
    setScreen("messages");
  };

  // --- 1. RÉCUPÉRATION DE LA COLLECTION ---
  const fetchCollection = async () => {
    const { data, error } = await supabase
      .from("helmets")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erreur fetch:", error.message);
    } else {
      setCollection(data || []);
    }
  };

  // --- 1bis. PROFIL (pseudo) LIÉ AU COMPTE ---
  const fetchProfile = async (userId) => {
    if (!userId) {
      setProfile(null);
      return;
    }
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    setProfile(data || null);
  };

  // --- 1ter. SESSION : anonyme par défaut, réactif à la connexion/déconnexion ---
  // Un compte "sécurisé" (email + mot de passe) est une conversion de la
  // session anonyme existante (auth.updateUser), donc le même user_id et
  // la même collection sont conservés. Se déconnecter d'un tel compte
  // recrée automatiquement une session anonyme fraîche (l'app doit
  // toujours avoir une session pour fonctionner, RLS oblige).
  const hasLoggedOpenRef = useRef(false);
  useEffect(() => {
    let mounted = true;
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session) {
        setAuthUser(session.user);
        fetchCollection();
        fetchProfile(session.user.id);
        // --- TUNNEL D'ACTIVATION : ouverture de l'app (une fois par session) ---
        if (!hasLoggedOpenRef.current) {
          hasLoggedOpenRef.current = true;
          logEvent("app_opened", { is_upgraded: session.user.is_anonymous === false });
        }
      } else {
        setAuthUser(null);
        setCollection([]);
        setProfile(null);
        supabase.auth.signInAnonymously();
      }
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // --- 2. SAUVEGARDE ---
  const handleSave = async (helmetData) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const payload = {
      user_id: user?.id,
      model: helmetData.model,
      manufacturer: helmetData.manufacturer,
      branch: helmetData.branch,
      lot_number: helmetData.lotNumber,
      description: helmetData.description,
      shell_size: helmetData.shellSize,
      liner_size: helmetData.linerSize,
      paint_condition: helmetData.paintCondition,
      liner_condition: helmetData.linerCondition,
      chinstrap_state: helmetData.chinstrapState,
      decals: helmetData.decals,
      expertise_message: helmetData.expertiseMessage,
      image_url_main: helmetData.images?.main,
      image_url_front: helmetData.images?.front,
      image_url_left: helmetData.images?.left,
      image_url_right: helmetData.images?.right,
      image_url_interior: helmetData.images?.interior,
    };

    let error;

    if (helmetData.id) {
      ({ error } = await supabase
        .from("helmets")
        .update(payload)
        .eq("id", helmetData.id));
    } else {
      ({ error } = await supabase.from("helmets").insert(payload));
    }

    if (error) {
      // --- INDICATEUR HEBDOMADAIRE (Phase 15.2) : erreurs réelles ---
      logEvent("helmet_save_error", { is_new: !helmetData.id });
      throw new Error(error.message);
    }
    // --- TUNNEL D'ACTIVATION : premier casque vs. modification ---
    logEvent("helmet_saved", {
      is_first_helmet: !helmetData.id && collection.length === 0,
      is_new: !helmetData.id,
    });
    await fetchCollection();
  };

  // --- 3. SUPPRESSION ---
  const handleDelete = async (id) => {
    const { error } = await supabase.from("helmets").delete().eq("id", id);
    if (error) {
      alert("Erreur suppression : " + error.message);
    } else {
      fetchCollection();
    }
  };

  // --- 3bis. PUBLICATION DANS LA GALERIE / VENTE & ÉCHANGE (compte
  // sécurisé requis, imposé aussi côté serveur par des contraintes) ---
  // status: "none" | "showcase" | "sale" | "trade"
  const handleUpdateListing = async (id, status, extra = {}) => {
    const updates = {
      is_public: status !== "none",
      listing_type:
        status === "sale" ? "vente" : status === "trade" ? "echange" : null,
      listing_price: status === "sale" ? extra.price || null : null,
      listing_wanted: status === "trade" ? extra.wanted || null : null,
    };
    const { error } = await supabase.from("helmets").update(updates).eq("id", id);
    if (error) {
      alert("Erreur : " + error.message);
      return;
    }
    setSelectedHelmet((prev) => (prev && prev.id === id ? { ...prev, ...updates } : prev));
    await fetchCollection();
  };

  // --- 4. CONVERSION snake_case → camelCase pour édition ---
  const toEditFormat = (h) => {
    if (!h) return null;
    return {
      id: h.id,
      model: h.model,
      manufacturer: h.manufacturer,
      branch: h.branch,
      lotNumber: h.lot_number,
      description: h.description,
      shellSize: h.shell_size,
      linerSize: h.liner_size,
      paintCondition: h.paint_condition,
      linerCondition: h.liner_condition,
      chinstrapState: h.chinstrap_state,
      decals: h.decals,
      images: {
        main: h.image_url_main || null,
        front: h.image_url_front || null,
        left: h.image_url_left || null,
        right: h.image_url_right || null,
        interior: h.image_url_interior || null,
      },
    };
  };

  const renderScreen = () => {
    switch (screen) {
      case "home":
        return (
          <Home
            setScreen={setScreen}
            lang={lang}
            setLang={setLang}
            isUpgraded={isUpgraded}
            isAdmin={!!profile?.is_admin}
            collectionCount={collection.length}
            collection={collection}
            onAddHelmet={handleAddNew}
          />
        );

      case "registry":
        return (
          <Registry
            setScreen={setScreen}
            lang={lang}
            helmets={collection}
            onDelete={handleDelete}
            onEdit={(h) => {
              setSelectedHelmet(h);
              setScreen(h ? "details" : "add");
            }}
          />
        );

      case "add":
        return (
          <AddHelmet
            setScreen={setScreen}
            onSave={handleSave}
            helmet={toEditFormat(selectedHelmet)}
            lang={lang}
          />
        );

      case "details":
        return (
          <Details
            setScreen={setScreen}
            helmet={selectedHelmet}
            onEdit={() => {
              setScreen("add");
            }}
            lang={lang}
            isUpgraded={isUpgraded}
            onUpdateListing={handleUpdateListing}
          />
        );

      case "stats":
        return (
          <Stats setScreen={setScreen} helmets={collection} lang={lang} />
        );

      case "expert":
        return (
          <Expert
            setScreen={setScreen}
            setSelectedHelmet={setSelectedHelmet}
            lang={lang}
          />
        );

      case "compare":
        return <Compare setScreen={setScreen} lang={lang} />;

      case "handbook":
        return <Handbook setScreen={setScreen} lang={lang} />;

      case "lotsearch":
        return <LotSearch setScreen={setScreen} lang={lang} />;

      case "submitlotmarking":
        return <SubmitLotMarking setScreen={setScreen} lang={lang} />;

      case "mylotsubmissions":
        return <MyLotSubmissions setScreen={setScreen} lang={lang} />;

      case "lotmoderation":
        return <LotModeration setScreen={setScreen} lang={lang} />;

      case "account":
        return (
          <Account
            setScreen={setScreen}
            lang={lang}
            setLang={setLang}
            user={authUser}
            profile={profile}
            onChanged={async () => {
              const {
                data: { session },
              } = await supabase.auth.getSession();
              setAuthUser(session?.user || null);
              await fetchProfile(session?.user?.id);
            }}
          />
        );

      case "gallery":
        return (
          <Gallery
            setScreen={setScreen}
            lang={lang}
            isAdmin={!!profile?.is_admin}
            onContact={handleContact}
          />
        );

      case "listings":
        return (
          <Listings
            setScreen={setScreen}
            lang={lang}
            isAdmin={!!profile?.is_admin}
            onContact={handleContact}
          />
        );

      case "messages":
        return (
          <Messages
            setScreen={setScreen}
            lang={lang}
            authUserId={authUser?.id}
            initialConversationId={pendingConversationId}
            onConsumedInitial={() => setPendingConversationId(null)}
          />
        );

      case "links":
        return <Links setScreen={setScreen} lang={lang} />;

      case "dashboard":
        return <Dashboard setScreen={setScreen} lang={lang} />;

      default:
        return (
          <Home
            setScreen={setScreen}
            lang={lang}
            setLang={setLang}
            isUpgraded={isUpgraded}
            isAdmin={!!profile?.is_admin}
            collectionCount={collection.length}
            collection={collection}
            onAddHelmet={handleAddNew}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#2a2822]">
      <ErrorBoundary>
      <Suspense
        fallback={
          <div
            style={{
              minHeight: "100vh",
              background: "#171714",
              color: "#d2a66b",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: 13,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Chargement…
          </div>
        }
      >
        {renderScreen()}
      </Suspense>
      </ErrorBoundary>
    </div>
  );
}
