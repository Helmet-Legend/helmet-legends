// ============================================================================
// MOTEUR DE RECHERCHE & BASE DE DONNÉES — CASQUES US
// Implémentation du cahier des charges "Spécifications Techniques : Base de
// Données & Moteur de Recherche Casques US" fourni par l'utilisateur :
// données statiques (zéro latence, hors-ligne), parsing intelligent
// (Heat Stamp McCord/Schlueter, Laundry Number, texte libre), dictionnaire
// de synonymes FR/EN, scoring pondéré.
// ============================================================================

export const SYNONYM_DICTIONARY = {
  "front seam": ["jonc avant", "fermeture avant", "soudure avant", "devant"],
  "rear seam": ["jonc arrière", "jonc arriere", "fermeture arrière", "soudure arrière"],
  "fixed bail": ["pontet fixe", "pontets fixes", "fixed bale", "attache fixe"],
  "swivel bail": ["pontet mobile", "pontets mobiles", "swivel bale", "attache mobile"],
  "d-bale": ["d-bail", "pontet en d", "para m2", "m2"],
  "liner": ["sous-casque", "sous casque", "interieur", "coiffe"],
  "cork": ["liege", "liège", "granite", "granité", "texture rugueuse"],
  "stainless": ["inox", "acier inoxydable", "jonc inox"],
  "manganese": ["manganese", "manganèse", "jonc manganese", "jonc acier"],
};

export const MODELS = [
  {
    id: "m1917", category: "model", name: "Casque M1917 (Brodie US)", era: ["WWI"],
    aliases: ["m1917", "m17", "kelly", "brodie us", "doughboy"],
    features: ["bord plat large", "rivet sur le dessus", "coiffe cuir/toile cerclage bois/acier"],
    manufacturers: ["Crosby (ZA)", "Worcester Pressed Steel (ZB)", "E.G. Budd (ZC)", "Columbian Enameling (ZJ)"],
    description: "Casque standard de l'armée américaine durant la Première Guerre mondiale, copié sur le Mk.I britannique.",
    authenticity_tips: "Vérifier l'absence de rivet fendu britannique sur la coiffe et la présence des tampons/lettres frappés à l'intérieur du bord (série Z).",
  },
  {
    id: "m1917a1", category: "model", name: "Casque M1917A1 (Kelly Helmet)", era: ["WWI", "WWII"],
    aliases: ["m1917a1", "kelly helmet", "m17a1"],
    features: ["coque M1917 reconditionnée ou neuve", "coiffe cuir type Riddell", "jugulaire toile épaisse boucle"],
    manufacturers: ["McCord Radiator & Mfg Co."],
    description: "Modernisation du M1917 utilisée entre les deux guerres et au tout début de la WWII (Pearl Harbor, Philippines, Guadalcanal).",
    authenticity_tips: "Présence d'une coiffe suspendue avec coussinets en cuir et d'un gros bouton de maintien au sommet.",
  },
  {
    id: "m1_ww2_early", category: "shell", name: "Casque M1 WWII - Jonc avant / Pontets fixes", era: ["WWII"],
    aliases: ["m1", "front seam", "fixed bail", "fixed bale", "jonc avant", "pontet fixe", "pontets fixes", "coque lourde"],
    features: ["jonc avant", "pontets fixes", "jonc inox", "peinture OD granulée liège"],
    production_period: "1941 - fin 1943",
    description: "Première génération de la coque lourde M1. Très recherchée par les collectionneurs pour son usage garanti durant la WWII (Afrique du Nord, Italie, Normandie, Pacifique).",
    authenticity_tips: "Le jonc inox ne réagit pas à l'aimant (ou très faiblement) et la peinture perd souvent son vert sur le rebord avant en laissant apparaître l'acier brillant.",
  },
  {
    id: "m1_ww2_mid", category: "shell", name: "Casque M1 WWII - Jonc avant / Pontets mobiles", era: ["WWII"],
    aliases: ["m1", "front seam", "swivel bail", "swivel bale", "jonc avant", "pontet mobile", "pontets mobiles"],
    features: ["jonc avant", "pontets mobiles", "jonc inox", "peinture OD granulée liège"],
    production_period: "fin 1943 - fin 1944",
    description: "Version standardisée lors de la campagne d'Europe (Normandie, Ardennes, Allemagne). Les pontets mobiles remplacent les fixes jugés trop fragiles.",
    authenticity_tips: "Contrôler le heat stamp sous la visière avant pour confirmer une production avant octobre 1944.",
  },
  {
    id: "m1_ww2_late", category: "shell", name: "Casque M1 WWII - Jonc arrière / Pontets mobiles", era: ["WWII", "Corée / Vietnam"],
    aliases: ["m1", "rear seam", "swivel bail", "jonc arrière", "pontet mobile"],
    features: ["jonc arrière", "pontets mobiles", "jonc acier manganèse", "peinture OD granulée liège"],
    production_period: "octobre 1944 - 1945 (WWII)",
    description: "Dernière évolution de la WWII. Le jonc passe à l'arrière et devient en acier au manganèse (ne brille plus à l'usure).",
    authenticity_tips: "Attention : la production d'après-guerre (Corée/Vietnam) conserve ce profil. Pour dater WWII, il faut vérifier le heat stamp (McCord jusqu'à ~1300) et le grain liège (remplacé par du sable/silice après 1951).",
  },
  {
    id: "m2_dbale", category: "model", name: "Casque Parachutiste M2 (D-Bale)", era: ["WWII"],
    aliases: ["m2", "d-bale", "d-bail", "para m2", "pontet en d", "parachutiste ww2"],
    features: ["jonc avant", "pontets fixes en forme de D", "jugulaire longue avec mentonnière cuir"],
    production_period: "1942 - 1943",
    description: "Premier casque M1 spécifiquement conçu pour les troupes aéroportées (Airborne). Extrêmement rare et très copié.",
    authenticity_tips: "Forte présence de copies/reproductions et de soudures refaites. Un authentique M2 a des heat stamps très spécifiques (souvent entre ~160 et ~400 chez McCord).",
  },
  {
    id: "m1c_para", category: "model", name: "Casque Parachutiste M1C", era: ["WWII", "Corée / Vietnam"],
    aliases: ["m1c", "para", "parachutiste", "airborne", "a-yoke", "a-straps"],
    features: ["pontets mobiles", "jugulaire longue avec bouton pression femelle pour le liner", "liner avec sangles en A (A-yoke)"],
    production_period: "1944 - Vietnam",
    description: "Successeur du M2, adopté à la fin de la WWII et très utilisé en Corée et au Vietnam.",
    authenticity_tips: "Le liner doit posséder des sangles en A rivetées (non amovibles sur les WWII) et des pressions de type 'United Carr'.",
  },
  {
    id: "m1938_tanker", category: "model", name: "Casque de Tankiste M1938 (Rawlings)", era: ["WWII"],
    aliases: ["m1938", "tankiste", "tanker", "rawlings", "wilson"],
    features: ["coque en fibre comprimée", "oreillettes cuir pour écouteurs", "trous d'aération circulaires"],
    manufacturers: ["Rawlings", "Wilson"],
    description: "Casque emblématique des équipages de chars américains de la Seconde Guerre mondiale.",
    authenticity_tips: "Vérifier l'étiquette fabricant cousue ou imprimée à l'intérieur et le marquage de taille (ex: 7 1/8).",
  },
  {
    id: "usn_mk2_talker", category: "model", name: "Casque US Navy Mk II (Talker)", era: ["WWII", "Corée / Vietnam"],
    aliases: ["mk2", "mk ii", "talker", "navy", "us navy", "ecouteur"],
    features: ["coque très large et profonde pour casques radio", "intérieur cuir rembourré", "peinture bleu-gris Navy"],
    description: "Casque destiné aux marins opérateurs de transmission sur le pont des navires de l'US Navy.",
  },
  {
    id: "m1_flak", category: "model", name: "Casques Flak USAAF (M3 / M4 / M5)", era: ["WWII"],
    aliases: ["m3", "m4", "m4a2", "m5", "flak", "usaaf", "pilote", "aviateur"],
    features: ["coque acier recouverte de tissu floqué vert", "rabats latéraux amovibles ou fixes"],
    description: "Casques de protection contre les éclats d'obus (flak) portés par les équipages de bombardiers USAAF.",
  },
  {
    id: "euroclone_m51", category: "euroclone", name: "Euroclone (Mle 51 FR, M51 BE, M53 NL, M58 AT)", era: ["Corée / Vietnam"],
    aliases: ["m51", "t51", "mle 51", "m53", "m58", "euroclone", "belge", "hollandais", "neerlandais", "autrichien", "danois", "francais"],
    features: ["forme quasi identique au M1", "absence de heat stamp McCord/Schlueter", "liner souvent estampillé avec une date ou un drapeau européen"],
    description: "Copies et fabrications d'après-guerre du M1 US pour les armées de l'OTAN. Très fréquentes sur les sites d'annonces sous l'étiquette 'Casque US'.",
    authenticity_tips: "Le Mle 51 français a une forme plus arrondie/haute et des pontets carrés caractéristiques. Les M51 belges/hollandais ont souvent des liners avec des lettres de fabricants européens (ex: VB, R.R.) et des jugulaires fixées différemment.",
  },
];

export const SHELL_MANUFACTURERS = [
  {
    id: "mccord", name: "McCord Radiator & Mfg Co.",
    markings: "Numéro de lot seul (1 à 1300+) suivi de 0 à 2 lettres (ex: 145A, 980B)",
    volume: "~20 millions de coques WWII",
    heat_stamp_ranges: [
      { min: 1, max: 60, period: "1941 - début 1942", config: "Jonc avant / Pontets fixes" },
      { min: 61, max: 350, period: "1942", config: "Jonc avant / Pontets fixes" },
      { min: 351, max: 700, period: "1943", config: "Jonc avant / Pontets fixes (transition mobiles fin 43)" },
      { min: 701, max: 1000, period: "début 1944 - oct. 1944", config: "Jonc avant / Pontets mobiles" },
      { min: 1001, max: 1300, period: "oct. 1944 - fin 1945", config: "Jonc arrière / Pontets mobiles" },
    ],
  },
  {
    id: "schlueter", name: "Schlueter Mfg Co.",
    markings: "Lettre 'S' sous ou à côté du numéro de lot (ex: 120A S ou S 350)",
    volume: "~2 millions de coques WWII (10% du total, recherché)",
    heat_stamp_ranges: [
      { min: 1, max: 150, period: "1943", config: "Jonc avant / Pontets fixes" },
      { min: 151, max: 350, period: "fin 1943 - oct. 1944", config: "Jonc avant / Pontets mobiles" },
      { min: 351, max: 580, period: "oct. 1944 - 1945", config: "Jonc arrière / Pontets mobiles" },
    ],
  },
  {
    id: "parish", name: "Parish Pressed Steel",
    markings: "Marquage 'P-' frappé sur le côté (ex: P-12)",
    volume: "Production très tardive (1945)",
    heat_stamp_ranges: [
      { min: 0, max: 999, period: "1945 (très rare)", config: "Jonc arrière / Pontets mobiles" },
    ],
  },
];

export const LINER_MANUFACTURERS = [
  { id: "hawley", name: "Hawley Products Co.", markings: "Pas de logo en relief (parfois tampon encreur 'HAWLEY' ou numéro)", type: "Carton compressé / Fibre (Low Pressure précoce)", era: ["WWII"], production_period: "1941 - début 1943", notes: "Très fragile et très recherché. S'effrite facilement à l'humidité." },
  { id: "westinghouse", name: "Westinghouse Electric & Mfg Co.", markings: "Lettre 'W' soulignée dans un cercle", type: "Haute pression (High Pressure)", era: ["WWII", "Corée / Vietnam"], production_period: "1942 - 1945 (et contrats Corée 1951-53)", notes: "Le plus gros producteur de liners de la guerre. Pour confirmer WWII : contre-rivets en laiton ou acier peint et sangles coton OD3 (vert clair/jaune)." },
  { id: "firestone", name: "Firestone Tire & Rubber Co.", markings: "Lettre 'F' stylisée (parfois dans un écusson)", type: "Haute pression (High Pressure)", era: ["WWII", "Corée / Vietnam"], production_period: "1942 - 1945", notes: "Deuxième plus gros fabricant WWII. Très bonne qualité de moulage." },
  { id: "capac", name: "Capac Mfg Co.", markings: "Croix de Malte / Trèfle avec 'CAPAC' ou 'C'", type: "Haute pression (High Pressure)", era: ["WWII", "Corée / Vietnam"], production_period: "1943 - 1945 (et contrats Corée)", notes: "Les modèles WWII ont souvent un trou frontal (grommet) et des sangles OD3." },
  { id: "inland", name: "Inland Mfg Div. (General Motors)", markings: "Lettres 'INLAND' avec un petit chiffre de moule", type: "Haute pression (High Pressure)", era: ["WWII"], production_period: "1942 - 1943", notes: "Producteur majeur de liners para (A-yoke) très prisés." },
  { id: "seaman", name: "Seaman Paper Co.", markings: "Lettre 'S' entrelacée dans un losange ou carré", type: "Haute pression (High Pressure)", era: ["WWII"], production_period: "1942 - 1945", notes: "Production modérée, très belle qualité." },
  { id: "msa", name: "Mine Safety Appliances Co.", markings: "Lettres 'MSA' dans un cercle ou sans cercle", type: "Haute pression (High Pressure)", era: ["WWII"], production_period: "1942 - 1945", notes: "Spécialiste des casques de sécurité miniers et industriels." },
  { id: "imp", name: "International Molded Plastics", markings: "Lettres 'IMP' en triangle", type: "Haute pression (High Pressure)", era: ["WWII"], production_period: "1943 - 1945", notes: "Production plus restreinte, souvent recherché pour compléter des coques de fin de guerre." },
  { id: "st_clair", name: "St. Clair Rubber Co.", markings: "Lettres 'SC' dans un ovale", type: "Basse pression (Low Pressure)", era: ["WWII"], production_period: "1942 - 1943", notes: "Liner rare à texture interne souvent plus rugueuse (toile aparente)." },
  { id: "hood_rubber", name: "Hood Rubber Co.", markings: "Lettres 'HR' dans un rectangle ou sans contour", type: "Basse pression (Low Pressure)", era: ["WWII"], production_period: "1942 - 1943", notes: "Liner rare, similaire en concept au St. Clair." },
];

// ---------------------------------------------------------------------------
// Moteur de recherche
// ---------------------------------------------------------------------------

export function normalize(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// Identifie le type de saisie : laundry number, heat stamp (McCord/Schlueter),
// ou texte libre — suivant exactement l'ordre de test du cahier des charges.
export function identifyInput(rawInput) {
  const raw = String(rawInput || "").trim();
  if (!raw) return null;
  const compact = raw.replace(/[\s-]+/g, "").toUpperCase();

  // Test 1 : Laundry Number (lettre + exactement 4 chiffres)
  const laundryMatch = /^([A-Z])(\d{4})$/i.exec(compact);
  if (laundryMatch) {
    return { type: "laundry", letter: laundryMatch[1].toUpperCase(), digits: laundryMatch[2] };
  }

  // Test 2 : Heat Stamp Schlueter (nombre+S ou S+nombre, 1 à 3 chiffres)
  const schlueterA = /^(\d{1,3})([A-Z]?)S$/i.exec(compact);
  const schlueterB = /^S(\d{1,3})([A-Z]?)$/i.exec(compact);
  if (schlueterA || schlueterB) {
    const lot = parseInt(schlueterA ? schlueterA[1] : schlueterB[1], 10);
    return { type: "heatstamp", manufacturerId: "schlueter", lot };
  }

  // Test 3 : Heat Stamp McCord (1 à 4 chiffres + 0 à 2 lettres)
  const mccordMatch = /^(\d{1,4})([A-Z]{0,2})$/.exec(compact);
  if (mccordMatch) {
    return { type: "heatstamp", manufacturerId: "mccord", lot: parseInt(mccordMatch[1], 10) };
  }

  // Test 4 : texte libre
  return { type: "text", query: raw };
}

export function getHeatStampResult(manufacturerId, lot) {
  const mfr = SHELL_MANUFACTURERS.find((m) => m.id === manufacturerId);
  if (!mfr) return null;
  const range = mfr.heat_stamp_ranges.find((r) => lot >= r.min && lot <= r.max);
  return { manufacturer: mfr, lot, range: range || null };
}

// Recherche texte libre pondérée, avec expansion de synonymes FR/EN, sur
// l'ensemble modèles + fabricants de coques + fabricants de liners.
export function searchCorpus(query, { category = "all" } = {}) {
  const q = normalize(query);
  if (!q) return [];

  let expanded = q;
  for (const [canonical, aliases] of Object.entries(SYNONYM_DICTIONARY)) {
    if (aliases.some((a) => q.includes(normalize(a))) || q.includes(normalize(canonical))) {
      expanded += ` ${canonical} ${aliases.join(" ")}`;
    }
  }
  const terms = Array.from(new Set(expanded.split(/\s+/).filter(Boolean)));

  const corpus = [
    ...MODELS.map((m) => ({ kind: m.category, ref: m })),
    ...(category === "all" || category === "shell"
      ? SHELL_MANUFACTURERS.map((m) => ({
          kind: "shell-manufacturer",
          ref: { id: m.id, name: m.name, aliases: [m.id, m.name], features: [m.markings], description: m.volume, era: ["WWII"] },
        }))
      : []),
    ...(category === "all" || category === "liner"
      ? LINER_MANUFACTURERS.map((m) => ({
          kind: "liner-manufacturer",
          ref: { id: m.id, name: m.name, aliases: [m.id, m.name], features: [m.markings, m.type], description: m.notes, era: m.era, production_period: m.production_period },
        }))
      : []),
  ];

  const scored = corpus
    .map(({ kind, ref }) => {
      const idN = normalize(ref.id);
      const aliasesN = (ref.aliases || []).map(normalize);
      const nameN = normalize(ref.name);
      const featuresN = (ref.features || []).map(normalize).join(" ");
      const descN = normalize(ref.description || "");
      let score = 0;
      terms.forEach((t) => {
        if (idN === t || aliasesN.includes(t)) score += 100;
        else if (idN.includes(t) || aliasesN.some((a) => a.includes(t))) score += 50;
        if (nameN.includes(t)) score += 50;
        if (featuresN.includes(t) || descN.includes(t)) score += 20;
      });
      return { kind, ref, score };
    })
    .filter((r) => r.score > 0);

  const filtered = category === "all" ? scored : scored.filter((r) => {
    if (category === "shell") return r.kind === "shell" || r.kind === "shell-manufacturer";
    if (category === "liner") return r.kind === "liner-manufacturer";
    if (category === "model") return r.kind === "model";
    if (category === "euroclone") return r.kind === "euroclone";
    return true;
  });

  return filtered.sort((a, b) => b.score - a.score).map(({ kind, ref }) => ({ kind, ref }));
}
