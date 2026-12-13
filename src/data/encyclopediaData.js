// ============================================================================
// ENCYCLOPÉDIE ET SYNTHÈSE D'EXPERTISE DES CASQUES ALLEMANDS (1934 – 1945)
// Source consolidée intégrale : Chapitres 1 à 14, Annexes A, B, C,
// moteur d'alertes contextuelles, décodeur RBNr, test Toning vs KM et quiz.
// ============================================================================

export const ENCYCLOPEDIA_CATEGORIES = [
  { id: "all", labelFr: "Tous (15 ch.)", labelEn: "All (15 ch.)" },
  { id: "coques", labelFr: "Coques & Usines", labelEn: "Shells & Factories" },
  { id: "insignes", labelFr: "Insignes & Branches", labelEn: "Decals & Branches" },
  { id: "equipement", labelFr: "Intérieurs & Camo", labelEn: "Liners & Camo" },
  { id: "forensique", labelFr: "Forensique & Science", labelEn: "Forensics & Science" },
];

export const ENCYCLOPEDIA_CHAPTERS = [
  {
    "id": "ch1",
    "number": "Chapitre 1",
    "category": "coques",
    "title": "Le Modèle M35 : la renaissance de l'acier",
    "titleEn": "Model M35: The Rebirth of Steel",
    "summary": "Adopté le 25 juin 1935 (Pr Friedrich Schwerd & ET Thale). Acier nickel-chrome-molybdène (1,1–1,2 mm), bordure roulée à chaud (5 mm), évents rapportés sertis, intérieur M31 en aluminium et configuration Zweiemblem.",
    "summaryEn": "Officially adopted 25 June 1935 (Prof. Friedrich Schwerd & ET Thale). Nickel-chrome-molybdenum steel (1.1–1.2 mm), hot-rolled rim (5 mm), riveted inset vents, aluminium M31 liner and Zweiemblem (double-decal) configuration.",
    "tldr": [
      "Adoption officielle : 25 juin 1935 (conception Pr F. Schwerd + usine ET Thale).",
      "Bordure roulée (Bördelung) de ~5 mm repliée à chaud (250 °C) puis à froid.",
      "Évents rapportés (œillets creux sertis) : ligne de séparation visible à la loupe x10.",
      "Peinture cuite au four, lisse et satinée, livrée en double insigne (Zweiemblem).",
      "Point de contrôle ultime : le Dome Stamp (Beschaffungsamt) au fond de la voûte."
    ],
    "tldrEn": [
      "Official adoption: 25 June 1935 (design by Prof. F. Schwerd + ET Thale factory).",
      "Rolled rim (Bördelung) ~5 mm, folded hot (250 °C) then cold.",
      "Riveted vents (crimped hollow eyelets): seam line visible under 10x magnification.",
      "Oven-baked, smooth, satin paint, shipped in double-decal (Zweiemblem) configuration.",
      "Ultimate checkpoint: the Dome Stamp (Beschaffungsamt) at the bottom of the shell's dome."
    ],
    "sectionsEn": [
      {
        "heading": "1.1 — Advanced architecture and metallurgy",
        "points": [
          "Elite alloy: nickel-chrome-molybdenum steel 1.1 to 1.2 mm thick, offering excellent ballistic resilience for a reduced weight.",
          "Rolled rim (Bördelung): lower edge folded inward (~5 mm) to stiffen the skirt.",
          "Vents (Lüftungslöcher): on the M35, a separate hollow eyelet inserted from the outside and crimped from the inside (seam visible at 10x). On the M40/M42, the vent is stamped directly into the shell's mass (a \"donut\" or \"volcano\")."
        ]
      },
      {
        "heading": "1.2 — Shell markings & the M42 Quist case",
        "points": [
          "Inner left flank (near the ear): manufacturer code + shell size (e.g. ET64).",
          "Inner rear neck guard: foundry lot number (Losnummer), very low or alphanumeric on early M35s.",
          "Special M42 Quist case: extremely rare (1944-1945), satellite codes \"qvl\" or \"bvl\", delivered neutral (\"No Decal\")."
        ]
      },
      {
        "heading": "1.3 — M31 liner system (Innenausstattung 31)",
        "points": [
          "Headband: double aluminium ring (smooth 1935-1937, reinforced with leaf springs from 1938), then zinc-plated steel from 1940.",
          "Leather: light calfskin or sheepskin cut into 8 or 9 \"wolf's teeth\" tongues (before the coarser late-war pigskin with follicles grouped in threes).",
          "Original chinstrap: thick leather, aluminium buckle (square at first, then rounded)."
        ]
      },
      {
        "heading": "1.4 — Factory finishes & the Zweiemblem rule",
        "table": {
          "headers": [
            "Branch",
            "Factory paint (RAL)",
            "Left side",
            "Right side"
          ],
          "rows": [
            [
              "Heer",
              "Apple Green (Apfelgrün) — RAL 6003",
              "Silver heraldic eagle",
              "Tricolour national shield"
            ],
            [
              "Luftwaffe",
              "Blue-Grey (Blaugrau) — RAL 7016",
              "Flying eagle (1st then 2nd type)",
              "Tricolour national shield"
            ],
            [
              "Waffen-SS",
              "Smooth Field Grey (Feldgrau)",
              "Red Party shield",
              "Silver SS runes shield"
            ]
          ]
        }
      },
      {
        "heading": "1.5 — The Dome Stamp",
        "points": [
          "Oval ink stamp from the Procurement Office (Beschaffungsamt, e.g. B.A.I. for Berlin + year) at the bottom of the dome.",
          "Absolute consistency rule: the Dome Stamp's year must match the date struck on the aluminium headband and the type of decals."
        ]
      }
    ],
    "sections": [
      {
        "heading": "1.1 — Architecture et métallurgie de pointe",
        "points": [
          "Alliage d'élite : acier au nickel-chrome-molybdène d'une épaisseur de 1,1 à 1,2 mm, offrant une excellente résilience balistique pour un poids réduit.",
          "Bordure roulée (Bördelung) : bord inférieur replié vers l'intérieur (~5 mm) pour rigidifier la jupe.",
          "Évents d'aération (Lüftungslöcher) : sur M35, œillet creux distinct rapporté de l'extérieur et serti par l'intérieur (jonction visible x10). Sur M40/M42, évent embouti directement dans la masse (« beignet » ou « volcan »)."
        ]
      },
      {
        "heading": "1.2 — État civil de la coque & M42 Quist",
        "points": [
          "Flanc intérieur gauche (près de l'oreille) : code fabricant + taille de coque (ex. ET64).",
          "Nuquière arrière intérieure : numéro de lot de fonderie (Losnummer), très bas ou alphanumérique sur les premiers M35.",
          "Cas particulier M42 Quist : extrêmement rares (1944-1945), codes satellites « qvl » ou « bvl », livrés neutres (« No Decal »)."
        ]
      },
      {
        "heading": "1.3 — Système intérieur M31 (Innenausstattung 31)",
        "points": [
          "Cerclage : double anneau en aluminium (lisse 1935-1937, renforcé par ressorts à lames dès 1938), puis acier zingué à partir de 1940.",
          "Cuir : basane de veau ou mouton claire découpée en 8 ou 9 « dents de loup » (avant le cuir de porc de fin de guerre aux follicules groupés par trois).",
          "Jugulaire d'origine : cuir épais, boucle aluminium (carrée au tout début puis arrondie)."
        ]
      },
      {
        "heading": "1.4 — Finitions d'usine & règle du Zweiemblem",
        "table": {
          "headers": [
            "Branche",
            "Peinture d'usine (RAL)",
            "Flanc gauche",
            "Flanc droit"
          ],
          "rows": [
            [
              "Heer",
              "Vert Pomme (Apfelgrün) — RAL 6003",
              "Aigle héraldique argenté",
              "Écusson national tricolore"
            ],
            [
              "Luftwaffe",
              "Bleu-Gris (Blaugrau) — RAL 7016",
              "Aigle en vol (1er puis 2nd type)",
              "Écusson national tricolore"
            ],
            [
              "Waffen-SS",
              "Gris de Campagne (Feldgrau) lisse",
              "Écusson rouge du Parti",
              "Bouclier aux runes SS argentées"
            ]
          ]
        }
      },
      {
        "heading": "1.5 — Le Dome Stamp",
        "points": [
          "Tampon à l'encre ovale du Bureau d'approvisionnement (Beschaffungsamt, ex. B.A.I. pour Berlin + année) au fond de la voûte.",
          "Règle de cohérence absolue : le millésime du Dome Stamp doit correspondre à la date frappée sur le cerclage aluminium et au type de décalcomanies."
        ]
      }
    ],
    "callout": {
      "type": "warning",
      "title": "Attention à la règle d'inversion SS",
      "text": "Contrairement à la Wehrmacht, la SS apposait ses runes sur le côté DROIT et l'écusson du Parti à GAUCHE. Toute inversion sur un M35 standard indique un casque SD/Police, un volontaire étranger ou une contrefaçon."
    },
    "calloutEn": {
      "type": "warning",
      "title": "Watch the SS reversal rule",
      "text": "Unlike the Wehrmacht, the SS placed its runes on the RIGHT side and the Party shield on the LEFT. Any reversal on a standard M35 points to an SD/Police helmet, a foreign volunteer, or a fake."
    }
  },
  {
    "id": "ch2",
    "number": "Chapitre 2",
    "category": "coques",
    "title": "Cartographie détaillée des cinq usines historiques",
    "titleEn": "Mapping the Five Historical Factories",
    "summary": "ET/ckl (Thale), Q (Esslingen), SE/hkp (Lauter), NS (Schwerte) et EF (Fulda) : signatures morphologiques, profils des évents (bushings), codes satellites et histoire post-1945.",
    "summaryEn": "ET/ckl (Thale), Q (Esslingen), SE/hkp (Lauter), NS (Schwerte) and EF (Fulda): morphological signatures, vent (bushing) profiles, satellite codes and post-1945 history.",
    "tldr": [
      "ET / ckl (Thale) : concepteur du M35, transition visière/jupe très fluide, évent M40 plat.",
      "Q (Quist, Esslingen) : acier dense/lourd, profil évasé, évents M40 proéminents (« donuts »), a refusé le M42 jusqu'en 1944/45.",
      "SE / hkp (Lauter) : proche d'ET, vernis maîtrisés, évent M40 en « petit volcan net ».",
      "NS (Schwerte) : visière plus tombante/pointue, arrière vertical, bushings M35 très plats.",
      "EF (Fulda) : fréquent en petites tailles (60), peinture M42 très rugueuse (« papier de verre »)."
    ],
    "tldrEn": [
      "ET / ckl (Thale): designer of the M35, very smooth visor/skirt transition, flat M40 vent.",
      "Q (Quist, Esslingen): dense/heavy steel, flared profile, prominent M40 vents (\"donuts\"), refused the M42 until 1944/45.",
      "SE / hkp (Lauter): close to ET, well-mastered varnishes, M40 vent as a \"neat little volcano\".",
      "NS (Schwerte): visor more drooping/pointed, more vertical rear, very flat M35 bushings.",
      "EF (Fulda): frequent on small sizes (60), very rough M42 paint (\"sandpaper\")."
    ],
    "sectionsEn": [
      {
        "heading": "Matrix of the five manufacturers",
        "table": {
          "headers": [
            "Code",
            "Manufacturer & City",
            "Morphological signatures"
          ],
          "rows": [
            [
              "ET / ckl",
              "Eisenhüttenwerke, Thale",
              "Main designer of the M35. Smooth visor/skirt transition. Flat M40 vent with a gentle transition."
            ],
            [
              "Q",
              "F.W. Quist, Esslingen",
              "Dense, heavier steel. Flared profile. Produced the M40 until 1944/45 (rare \"qvl\"/\"bvl\" M42s with no decal). Prominent M40 vents (\"donuts\")."
            ],
            [
              "SE / hkp",
              "Sächsische Emaillier- und Stanzwerke, Lauter",
              "Close to ET. Excellent varnish mastery. M40 vent as a neat little volcano."
            ],
            [
              "NS",
              "Vereinigte Deutsche Nickelwerke, Schwerte",
              "Slightly more drooping, pointed visor. More vertical rear shell. Flatter M40 vents."
            ],
            [
              "EF",
              "Emaillierwerke A.G., Fulda",
              "Often associated with small sizes (60). Very rough aluminium-oxide M42 paint (\"sandpaper\")."
            ]
          ]
        }
      },
      {
        "heading": "Micro-signatures of M35 vents (bushings) & sizes",
        "points": [
          "Quist (Q): wider vent outer diameter with a narrower ventilation hole than ET.",
          "Schwerte (NS): very flat bushings, almost flush with the shell.",
          "Fulda (EF): aeration rivets sometimes more irregular (less careful machining than ET/SE).",
          "Common sizes: 62 and 64; sizes 68 and 70 markedly rarer."
        ]
      }
    ],
    "sections": [
      {
        "heading": "Matrice des cinq fabricants",
        "table": {
          "headers": [
            "Code",
            "Fabricant & Ville",
            "Signatures morphologiques"
          ],
          "rows": [
            [
              "ET / ckl",
              "Eisenhüttenwerke, Thale",
              "Concepteur principal du M35. Transition visière/jupe fluide. Évent M40 plat à transition douce."
            ],
            [
              "Q",
              "F.W. Quist, Esslingen",
              "Acier dense et plus lourd. Profil évasé. Produit le M40 jusqu'en 1944/45 (rares M42 « qvl »/« bvl » sans insigne). Évents M40 proéminents (« donuts »)."
            ],
            [
              "SE / hkp",
              "Sächsische Emaillier- und Stanzwerke, Lauter",
              "Proche d'ET. Excellente maîtrise des vernis. Évent M40 en petit volcan net."
            ],
            [
              "NS",
              "Vereinigte Deutsche Nickelwerke, Schwerte",
              "Visière légèrement plus tombante et pointue. Coque arrière plus verticale. Évents M40 plus plats."
            ],
            [
              "EF",
              "Emaillierwerke A.G., Fulda",
              "Souvent associé aux petites tailles (60). Peinture M42 à l'oxyde d'aluminium très rugueuse (« papier de verre »)."
            ]
          ]
        }
      },
      {
        "heading": "Micro-signatures des évents M35 (bushings) & tailles",
        "points": [
          "Quist (Q) : diamètre extérieur d'évent plus large avec trou de ventilation plus étroit qu'ET.",
          "Schwerte (NS) : bushings très plats, presque affleurants à la coque.",
          "Fulda (EF) : rivets d'aération parfois plus irréguliers (usinage moins soigné qu'ET/SE).",
          "Tailles courantes : 62 et 64 ; tailles 68 et 70 nettement plus rares."
        ]
      }
    ],
    "callout": {
      "type": "info",
      "title": "Note historique : ET (Thale) après 1945",
      "text": "Un rapport américain déclassifié de janvier 1947 (zone soviétique) atteste que l'usine de Thale a poursuivi sa production d'acier après-guerre (~5 000 ouvriers), expliquant certains réemplois ou reconditionnements tardifs."
    },
    "calloutEn": {
      "type": "info",
      "title": "Historical note: ET (Thale) after 1945",
      "text": "A declassified January 1947 American intelligence report (Soviet zone) confirms that the Thale factory continued steel production after the war (~5,000 workers), explaining some later reuse or reconditioning."
    }
  },
  {
    "id": "ch2bis",
    "number": "Chapitre 2 bis",
    "category": "coques",
    "title": "Synthèse comparative : M35, M40 et M42",
    "titleEn": "Comparative Matrix: M35, M40 & M42",
    "summary": "Trois étapes d'un même objet façonnées par l'économie de guerre : bordure, évents, texture de peinture, chronologie des décalcomanies, cerclages et pièges propres aux M40/M42.",
    "summaryEn": "Three stages of the same object shaped by the war economy: rim, vents, paint texture, decal chronology, headbands and M40/M42-specific pitfalls.",
    "tldr": [
      "M35 : bord roulé (5 mm) + évent rapporté serti + peinture lisse + double insigne.",
      "M40 : bord roulé (5 mm) + évent embouti dans la masse + peinture texturée + insigne simple (après mars 1940).",
      "M42 : bord brut non replié + évent embouti + peinture texturée + neutre d'usine dès le 28 août 1943.",
      "Impossibilités absolues : évent rapporté sur M42 ; double insigne (Zweiemblem) sur M42."
    ],
    "tldrEn": [
      "M35: rolled rim (5 mm) + crimped riveted vent + smooth paint + double decal.",
      "M40: rolled rim (5 mm) + vent stamped into the mass + textured paint + single decal (after March 1940).",
      "M42: raw unfolded rim + stamped vent + textured paint + factory-neutral from 28 August 1943.",
      "Absolute impossibilities: riveted vent on an M42; double decal (Zweiemblem) on an M42."
    ],
    "sectionsEn": [
      {
        "heading": "Comparative matrix M35 / M40 / M42",
        "table": {
          "headers": [
            "Criterion",
            "M35",
            "M40",
            "M42"
          ],
          "rows": [
            [
              "Rim (Bördelung)",
              "Rolled (~5 mm)",
              "Rolled (~5 mm)",
              "Raw edges (war economy)"
            ],
            [
              "Vents",
              "Riveted crimped eyelet",
              "Stamped into the mass",
              "Stamped (identical to M40)"
            ],
            [
              "Paint / texture",
              "Smooth satin (oven-baked)",
              "Textured aluminium oxide",
              "Textured (very rough at EF)"
            ],
            [
              "Standard decals",
              "Double decal (Zweiemblem)",
              "Single after HM 40 (21 March 1940)",
              "Neutral from 28 Aug. 1943"
            ],
            [
              "M31 headband",
              "Flat aluminium (35-38) then reinforced (38-40)",
              "Transition to zinc-plated steel (1940+)",
              "Systematically zinc-plated steel"
            ]
          ]
        }
      },
      {
        "heading": "Dating cues & M40/M42 pitfalls",
        "points": [
          "Double decal (Zweiemblem): production prior to March 1940 (except Police).",
          "Single decal: production between March 1940 and 28 August 1943.",
          "Neutral shell (No Decal): after 28 August 1943 (or the Quist exception).",
          "Fatigue tear (M40): micro-cracks (1-2 mm) at the vent edge from worn dies = genuine factory defect.",
          "Skirt asymmetry (late M42): sheet decentring under the press = authentic period industrial marker.",
          "SS helmet covers: 1st type M37/M40 (Platanen/Palmen) vs 2nd type M42 with loops (Eichenlaub/Erbsen)."
        ]
      }
    ],
    "sections": [
      {
        "heading": "Matrice comparative M35 / M40 / M42",
        "table": {
          "headers": [
            "Critère",
            "M35",
            "M40",
            "M42"
          ],
          "rows": [
            [
              "Bordure (Bördelung)",
              "Repliée (~5 mm)",
              "Repliée (~5 mm)",
              "Bords bruts (économie de guerre)"
            ],
            [
              "Évents d'aération",
              "Œillet rapporté serti",
              "Embouti dans la masse",
              "Embouti (identique M40)"
            ],
            [
              "Peinture / texture",
              "Lisse satinée (cuite au four)",
              "Texturée oxyde d'aluminium",
              "Texturée (très rugueuse chez EF)"
            ],
            [
              "Insignes standard",
              "Double insigne (Zweiemblem)",
              "Simple après HM 40 (21 mars 1940)",
              "Neutre dès le 10 oct. 1943"
            ],
            [
              "Cerclage M31",
              "Alu plat (35-38) puis renforcé (38-40)",
              "Transition acier zingué (1940+)",
              "Acier zingué systématique"
            ]
          ]
        }
      },
      {
        "heading": "Repères de datation & pièges M40/M42",
        "points": [
          "Double insigne (Zweiemblem) : production antérieure à mars 1940 (sauf Police).",
          "Insigne simple : production entre mars 1940 et le 28 août 1943.",
          "Coque neutre (No Decal) : postérieure au 28 août 1943 (ou exception Quist).",
          "Déchirure de fatigue (M40) : micro-fissures (1-2 mm) au bord de l'évent dues aux matrices usées = défaut d'origine authentique.",
          "Asymétrie de jupe (M42 tardif) : décentrage de tôle sous presse = marqueur industriel d'époque.",
          "Couvre-casques SS : 1er type M37/M40 (Platanen/Palmen) vs 2nd type M42 à passants (Eichenlaub/Erbsen)."
        ]
      }
    ],
    "callout": {
      "type": "error",
      "title": "Impossibilités industrielles absolues",
      "text": "Un évent rapporté (M35) sur une coque aux bords bruts (M42) n'a jamais existé en usine. De même, un double insigne (Zweiemblem) de la Wehrmacht sur un M42 est un anachronisme total."
    },
    "calloutEn": {
      "type": "error",
      "title": "Absolute industrial impossibilities",
      "text": "A riveted vent (M35) on a raw-edged shell (M42) never existed at the factory. Likewise, a Wehrmacht double decal (Zweiemblem) on an M42 is a complete anachronism."
    }
  },
  {
    "id": "ch3",
    "number": "Chapitre 3",
    "category": "equipement",
    "title": "Intérieurs, rivets, système M31 & casques M34",
    "titleEn": "Liners, Split Pins, M31 System & M34",
    "summary": "Chronologie des cerclages M31, examen des rivets (Splint Pins), couture en zigzag, fabricants de cerclages, spécificités M34 Police/Feuerschutzpolizei et test UV.",
    "summaryEn": "Chronology of M31 headbands, examination of split pin rivets, zigzag stitching, headband manufacturers, M34 Police/Feuerschutzpolizei specifics and the UV test.",
    "tldr": [
      "1935–début 1938 : cerclage alu non renforcé ; 1938–1940 : alu renforcé ; 1940+ : acier zingué.",
      "Rivets « untouched » : patine identique à la coque, zéro jeu sous la tête, pliage mécanique net sans marques de pince.",
      "Couture du cuir : zigzag serré en fil de lin (ne fond pas à la flamme, reste mat sous UV).",
      "M34 Feuerschutzpolizei : aérations en « poivrière » (7 ou 9 trous), peinture noire d'usine, cimier alu (4 trous si retiré) et ergots de protège-nuque."
    ],
    "tldrEn": [
      "1935–early 1938: unreinforced aluminium headband; 1938–1940: reinforced aluminium; 1940+: zinc-plated steel.",
      "\"Untouched\" rivets: patina identical to the shell, zero gap under the head, clean mechanical fold with no pliers marks.",
      "Leather stitching: tight zigzag in linen thread (does not melt in flame, stays matte under UV).",
      "M34 Feuerschutzpolizei: \"pepper-pot\" vents (7 or 9 holes), factory black paint, aluminium crest (4 holes if removed) and neck-guard lugs."
    ],
    "sectionsEn": [
      {
        "heading": "3.1 — M31 headband chronology",
        "table": {
          "headers": [
            "Period",
            "Headband type"
          ],
          "rows": [
            [
              "1935 – early 1938",
              "Unreinforced aluminium (flat outer band, prone to deforming)."
            ],
            [
              "1938 – 1940",
              "Reinforced aluminium (addition of leaf springs and a stamped stiffener)."
            ],
            [
              "From 1940",
              "Galvanised zinc-plated steel (aluminium reserved for aviation)."
            ]
          ]
        }
      },
      {
        "heading": "3.2 & 3.3 — Rivets (Split Pins), stitching and manufacturers",
        "points": [
          "Flattened legs: a clean press fold at the factory; pliers marks or an asymmetric fold betray a disassembled/reassembled \"parts helmet\".",
          "Gap under the head: a fingernail should not fit underneath; a halo of UV-unexposed paint around the rivet betrays disassembly.",
          "Hidden markings: year and manufacturer (D.S.C., Ika...) cold-struck on the legs — check chronological consistency.",
          "Headband manufacturers: Schuberth-Werk (Braunschweig), Biedermann & Czarnikow (Berlin), Werner Zahn + consistent double sizing (e.g. 64nA / 57).",
          "UV test: linen/cotton threads stay matte; synthetic threads, glues and modern retouches glow fluorescent white."
        ]
      },
      {
        "heading": "3.4 — M34 helmets (Police & Feuerschutzpolizei)",
        "points": [
          "\"Pepper-pot\" vents: circular groups of 7 or 9 small holes on each side.",
          "Aluminium crest (cimier) painted black (4 small holes on the dome if removed) and rear lugs for a leather neck guard.",
          "Factory black paint with standard Polizei decals: never confuse with the Allgemeine-SS."
        ]
      }
    ],
    "sections": [
      {
        "heading": "3.1 — Chronologie du cerclage M31",
        "table": {
          "headers": [
            "Période",
            "Type de cerclage"
          ],
          "rows": [
            [
              "1935 – début 1938",
              "Aluminium non renforcé (cerclage extérieur plat, fragile)."
            ],
            [
              "1938 – 1940",
              "Aluminium renforcé (ajout de ressorts à lames / leaf springs et renfort embouti)."
            ],
            [
              "À partir de 1940",
              "Acier zingué galvanisé (aluminium réservé à l'aéronautique)."
            ]
          ]
        }
      },
      {
        "heading": "3.2 & 3.3 — Rivets (Splint Pins), coutures et fabricants",
        "points": [
          "Aplatissement des pattes : pliage net à la presse en usine ; des marques de pince ou un pliage asymétrique trahissent un démontage/remontage (« parts helmet »).",
          "Espace sous la tête : l'ongle ne doit pas passer ; un halo de peinture non exposée aux UV autour du rivet trahit un démontage.",
          "Marquages cachés : année et fabricant (D.S.C., Ika...) frappés à froid sur les pattes — vérifier la cohérence chronologique.",
          "Fabricants de cerclages : Schuberth-Werk (Braunschweig), Biedermann & Czarnikow (Berlin), Werner Zahn + double taille cohérente (ex. 64nA / 57).",
          "Test UV : les fils de lin/coton restent mats ; les fils synthétiques, colles et retouches modernes brillent d'un blanc fluorescent."
        ]
      },
      {
        "heading": "3.4 — Casques M34 (Police & Feuerschutzpolizei)",
        "points": [
          "Aérations en « poivrière » : groupes circulaires de 7 ou 9 petits trous de chaque côté.",
          "Crête sommitale (cimier) en aluminium peint en noir (4 petits trous sur le dôme si démontée) et ergots arrière pour protège-nuque en cuir.",
          "Peinture noire d'usine avec insignes Polizei standard : ne jamais confondre avec l'Allgemeine-SS."
        ]
      }
    ],
    "callout": {
      "type": "warning",
      "title": "Point de contrôle chronologique",
      "text": "Un M40 (apparu en 1940) équipé d'un cerclage en aluminium non renforcé (type 1936) est statistiquement un remontage composite."
    },
    "calloutEn": {
      "type": "warning",
      "title": "Chronological checkpoint",
      "text": "An M40 (which first appeared in 1940) fitted with an unreinforced aluminium headband (1936 type) is statistically a composite reassembly."
    }
  },
  {
    "id": "ch4",
    "number": "Chapitre 4",
    "category": "insignes",
    "title": "La Heer : l'aigle de l'armée de terre",
    "titleEn": "Heer: The Army Eagle",
    "summary": "Chronologie réglementaire (1934–1943), chimie du Pulver d'aluminium, vernis d'usine et matrice graphique des 5 fabricants (ET-Style, Big Foot, Pocher, Thin Wing, SE Spidering).",
    "summaryEn": "Regulatory chronology (1934–1943), the chemistry of aluminium Pulver, factory varnishes and the graphic matrix of the 5 manufacturers (ET-Style, Big Foot, Pocher, Thin Wing, SE Spidering).",
    "tldr": [
      "Mars 1934–1940 : Double insigne ; 21 mars 1940 (HM 40) : suppression du tricolore ; 10 oct. 1943 : suppression totale.",
      "Secret du Pulver : véritable poudre d'aluminium (scintillement naturel + patine « champagne »), jamais d'encre grise terne.",
      "ET/SE : liseré noir en relief (Ridge) + « The Dot » sur la serre droite ; craquelures (Spidering) typiques chez SE.",
      "Q : « Big Foot » (tête plate, serres massives) ; NS : Pocher (traits fins, aile gauche pointue) ; EF : Huber Jordan « Thin Wing » (fort Toning jaune)."
    ],
    "tldrEn": [
      "March 1934–1940: Double decal; 21 March 1940 (HM 40): removal of the tricolour; 28 Aug. 1943: total removal.",
      "The Pulver secret: genuine aluminium powder (natural sparkle + \"champagne\" patina), never dull grey ink.",
      "ET/SE: raised black outline (Ridge) + \"The Dot\" on the right claw; crazing (Spidering) typical at SE.",
      "Q: \"Big Foot\" (flat head, massive claws); NS: Pocher (fine lines, pointed left wing); EF: Huber Jordan \"Thin Wing\" (strong yellow Toning)."
    ],
    "sectionsEn": [
      {
        "heading": "4.1 & 4.2 — Chronology & transfer chemistry",
        "points": [
          "5 April 1934: tricolour shield on WWI transition helmets; 1935–March 1940: M35 Double Decal.",
          "21 March 1940 (HM 40 Order): removal of the right-side tricolour shield; 28 August 1943: total factory removal.",
          "Protective varnish (1935–1937): thin amber coat overrunning the decal by 1 to 2 mm (halo).",
          "Organic integration: a genuine transfer fuses with the paint and crazes (Spidering) without ever peeling off in plasticky flakes."
        ]
      },
      {
        "heading": "4.3 — Graphic signatures by factory",
        "table": {
          "headers": [
            "Factory",
            "Eagle style",
            "Diagnostic signature"
          ],
          "rows": [
            [
              "ET (Thale)",
              "ET-Style",
              "Raised black outline (Ridge) + black dot (\"The Dot\") on the right claw."
            ],
            [
              "SE (Lauter)",
              "ET-Style",
              "Head sometimes more compact; strong tendency toward crazing (Spidering)."
            ],
            [
              "Q (Esslingen)",
              "Big Foot",
              "Flat head, pointed wings, enormous claws, strong Pulver sparkle. \"Wilhelm Abels\" variant (scaled breast)."
            ],
            [
              "NS (Schwerte)",
              "C.A. Pocher",
              "Ultra-fine lines (floating effect), angular head, pointed left wing tip. Tricolour with a rounder point."
            ],
            [
              "EF (Fulda)",
              "Huber Jordan (Thin Wing)",
              "Narrow wings, short strongly curved beak, fine left claw, generally no Ridge. Strong UV yellowing (Toning)."
            ]
          ]
        }
      }
    ],
    "sections": [
      {
        "heading": "4.1 & 4.2 — Chronologie & chimie du transfert",
        "points": [
          "5 avril 1934 : écusson tricolore sur casques de transition WWI ; 1935–mars 1940 : M35 Double Insigne.",
          "21 mars 1940 (Ordre HM 40) : suppression de l'écusson tricolore droit ; 28 août 1943 : arrêt total en usine.",
          "Vernis de protection (1935–1937) : fine couche ambrée débordant de 1 à 2 mm autour de l'insigne (halo).",
          "Intégration organique : un vrai transfert fusionne avec la peinture et se craquelle (Spidering) sans jamais se décoller par plaques plastifiées."
        ]
      },
      {
        "heading": "4.3 — Signatures graphiques par usine",
        "table": {
          "headers": [
            "Usine",
            "Style d'aigle",
            "Signature diagnostique"
          ],
          "rows": [
            [
              "ET (Thale)",
              "ET-Style",
              "Liseré noir en relief (Ridge) + point noir (« The Dot ») sur serre droite."
            ],
            [
              "SE (Lauter)",
              "ET-Style",
              "Tête parfois plus ramassée ; forte propension aux craquelures (Crazing / Spidering)."
            ],
            [
              "Q (Esslingen)",
              "Big Foot",
              "Tête plate, ailes pointues, serres énormes, fort Pulver. Variante Wilhelm Abels (écailles)."
            ],
            [
              "NS (Schwerte)",
              "C.A. Pocher",
              "Traits ultra-fins (effet flottant), tête anguleuse, sommet d'aile gauche pointu. Tricolore à pointe arrondie."
            ],
            [
              "EF (Fulda)",
              "Huber Jordan (Thin Wing)",
              "Ailes étroites, bec court recourbé, serre gauche fine, pas de Ridge. Fort jaunissement UV (Toning)."
            ]
          ]
        }
      }
    ],
    "callout": {
      "type": "warning",
      "title": "Le piège du Toning (faux Kriegsmarine)",
      "text": "Le vernis utilisé par EF (Huber Jordan) jaunit violemment aux UV, donnant une teinte or à un aigle Heer argenté. À la loupe x20, si des « grains de poivre » argentés réapparaissent sous l'usure, c'est un Heer jauni."
    },
    "calloutEn": {
      "type": "warning",
      "title": "The Toning trap (fake Kriegsmarine)",
      "text": "The varnish used by EF (Huber Jordan) yellows violently under UV, turning a silver Heer eagle golden. Under 20x magnification, if silvery \"pepper grains\" reappear under wear, it is a yellowed Heer."
    }
  },
  {
    "id": "ch5",
    "number": "Chapitre 5",
    "category": "insignes",
    "title": "La Luftwaffe : l'aigle en vol",
    "titleEn": "Luftwaffe: The Flying Eagle",
    "summary": "1er modèle Droop Tail (Straight Leg vs Snake Leg, 1935-1937), 2nd modèle (ET, NS Hovering Claw & Curved Back, EF) et spécificités des parachutistes Fallschirmjäger M38.",
    "summaryEn": "1st model Droop Tail (Straight Leg vs Snake Leg, 1935-1937), 2nd model (ET, NS Hovering Claw & Curved Back, EF) and specifics of the Fallschirmjäger M38 paratrooper helmet.",
    "tldr": [
      "1er type Droop Tail (1935-1937) : Straight Leg (SE) vs Snake Leg (ET/Quist). Toujours en double insigne sur M35 précoce/M38.",
      "2nd type (1937+) : queue évasée horizontale — standard ET/SE/Q.",
      "NS Pattern : serre supérieure flottante (« Hovering Claw »), fort jaunissement « Golden Tone » et dos voûté (« Curved Back ») sur M42.",
      "EF Pattern (M40/M42) : tête et bec plus massifs, vigilance sur le « silvering » des peintures très rugueuses."
    ],
    "tldrEn": [
      "1st type Droop Tail (1935-1937): Straight Leg (SE) vs Snake Leg (ET/Quist). Always double-decal on early M35/M38.",
      "2nd type (1937+): horizontally flared tail — standard at ET/SE/Q.",
      "NS Pattern: floating upper claw (\"Hovering Claw\"), strong \"Golden Tone\" yellowing and arched back (\"Curved Back\") on M42.",
      "EF Pattern (M40/M42): more massive head and beak, watch for \"silvering\" on very rough paint."
    ],
    "sectionsEn": [
      {
        "heading": "5.1 — 1st model \"Droop Tail\" (1935-1937)",
        "points": [
          "Straight Leg: the left leg is straight — a typical signature of SE (Lauter).",
          "Snake Leg: the left leg is wavy — common at ET and Quist, absent/very rare at NS.",
          "Major inconsistency: a Droop Tail on an M40 or M42 shell is an absolute anachronism (fake)."
        ]
      },
      {
        "heading": "5.2 & 5.3 — 2nd model (1937+) & Paratroopers M38",
        "points": [
          "ET, SE, Q (ET Pattern): claws tightly gripping the cross, thick emulsion that holds up well on textured paint.",
          "NS (Schwerte): \"Hovering Claw\" (gap between the upper claw and the cross), \"Golden Tone\" (yellowed varnish, never a general's variant) and \"Curved Back\" on the M42 (wet-transfer stretching = proof of period application).",
          "EF (Fulda): more structured/massive head and beak on M40/M42.",
          "Fallschirmjäger M38: extended use of Droop Tail stock on early M38s (notably ET), then 2nd model on late M38s without the tricolour."
        ]
      }
    ],
    "sections": [
      {
        "heading": "5.1 — 1er modèle « Droop Tail » (1935-1937)",
        "points": [
          "Straight Leg (jambe droite) : patte gauche rectiligne — signature typique de SE (Lauter).",
          "Snake Leg (jambe de serpent) : patte gauche ondulante — fréquent chez ET et Quist, absent/rarissime sur NS.",
          "Incohérence majeure : un Droop Tail sur une coque M40 ou M42 est un anachronisme absolu (faux)."
        ]
      },
      {
        "heading": "5.2 & 5.3 — 2nd modèle (1937+) & Parachutistes M38",
        "points": [
          "ET, SE, Q (ET Pattern) : serres jointives sur la croix, émulsion épaisse résistant bien aux peintures texturées.",
          "NS (Schwerte) : « Hovering Claw » (espace vide entre serre supérieure et croix), « Golden Tone » (vernis jauni, jamais une variante de général) et « Curved Back » sur M42 (étirement humide = preuve de pose d'époque).",
          "EF (Fulda) : tête et bec plus charpentés/massifs sur M40/M42.",
          "Fallschirmjäger M38 : emploi prolongé de stocks Droop Tail sur les premiers M38 (notamment ET), puis 2nd modèle sur M38 tardifs sans tricolore."
        ]
      }
    ],
    "callout": {
      "type": "info",
      "title": "Distorsion « Curved Back » sur M42 NS",
      "text": "Un dos anormalement voûté sur un aigle Luftwaffe posé sur un M42 NS n'est pas un défaut de copie : il résulte de l'étirement du transfert humide sur la peinture rugueuse en usine — un fort indicateur d'authenticité contextuelle."
    },
    "calloutEn": {
      "type": "info",
      "title": "\"Curved Back\" distortion on M42 NS",
      "text": "An abnormally arched back on a Luftwaffe eagle applied to an M42 NS is not a copying flaw: it results from the wet transfer stretching over the rough factory paint — a strong contextual indicator of authenticity."
    }
  },
  {
    "id": "ch6",
    "number": "Chapitre 6",
    "category": "insignes",
    "title": "La Kriegsmarine : l'or de la flotte",
    "titleEn": "Kriegsmarine: Gold of the Fleet",
    "summary": "Archétypes ET (liseré Ridge) et HJ&K (Thin Wing), matrice d'exclusion industrielle, protocole microscope x20 contre le Toning et vérité sur la peinture navale.",
    "summaryEn": "ET (Ridge outline) and HJ&K (Thin Wing) archetypes, the industrial exclusion matrix, the 20x microscope protocol against Toning, and the truth about naval paint.",
    "tldr": [
      "Deux archétypes : ET (or profond homogène + liseré noir Ridge) et HJ&K sur EF (aile fine Thin Wing, sans Ridge).",
      "Exclusion industrielle : AUCUNE production KM chez NS ; SE uniquement sur M35 ; Quist rare sur M40 (jamais en Big Foot doré).",
      "Protocole x20 : un vrai KM reste doré dans la masse ; un Heer jauni montre des « grains de poivre » argentés sous l'usure.",
      "Peinture d'usine identique à la Heer (Feldgrau) ; le « Gris Cuirassé » est une repeinture tactique de bord."
    ],
    "tldrEn": [
      "Two archetypes: ET (deep, even gold + black Ridge outline) and HJ&K at EF (thin wing, no Ridge).",
      "Industrial exclusion: NO KM production at NS; SE only on the M35; Quist rare on the M40 (never a gold Big Foot).",
      "20x protocol: a genuine KM stays gold throughout; a yellowed Heer shows silvery \"pepper grains\" under wear.",
      "Factory paint identical to the Heer's (Feldgrau); \"Battleship Grey\" is a tactical on-board repaint."
    ],
    "sectionsEn": [
      {
        "heading": "6.1 & 6.2 — Kriegsmarine industrial matrix",
        "table": {
          "headers": [
            "Manufacturer",
            "KM production?",
            "Models",
            "Decal type"
          ],
          "rows": [
            [
              "ET / ckl (Thale)",
              "Yes (main)",
              "M35, M40, M42",
              "ET style (with Ridge outline)"
            ],
            [
              "SE / hkp (Lauter)",
              "Yes (very limited)",
              "M35 only",
              "ET style (with Ridge outline)"
            ],
            [
              "EF (Fulda)",
              "Yes",
              "Mainly M40, M42",
              "HJ&K style (Thin Wing, no Ridge)"
            ],
            [
              "Q (Quist)",
              "Yes (rare)",
              "M40 only",
              "ET style — never a gold Big Foot"
            ],
            [
              "NS (Schwerte)",
              "NO",
              "None",
              "Any gold NS = fake or yellowed Heer"
            ]
          ]
        }
      },
      {
        "heading": "6.3 & 6.4 — The 20x protocol & the Battleship Grey myth",
        "points": [
          "20x microscope: look for a homogeneous solid gold leaf. Any reappearance of white/silvery flecks (\"pepper grains\") in scratches proves a yellowed Heer (Toning).",
          "Factory paint: identical to the Heer's Feldgrau (smooth M35, textured M40/M42). \"Battleship Grey\" is a maintenance paint applied aboard ship."
        ]
      }
    ],
    "sections": [
      {
        "heading": "6.1 & 6.2 — Matrice industrielle Kriegsmarine",
        "table": {
          "headers": [
            "Fabricant",
            "Production KM ?",
            "Modèles",
            "Type d'insigne"
          ],
          "rows": [
            [
              "ET / ckl (Thale)",
              "Oui (principal)",
              "M35, M40, M42",
              "Style ET (avec liseré Ridge)"
            ],
            [
              "SE / hkp (Lauter)",
              "Oui (très limité)",
              "M35 uniquement",
              "Style ET (avec liseré Ridge)"
            ],
            [
              "EF (Fulda)",
              "Oui",
              "M40, M42 principalement",
              "Style HJ&K (Thin Wing, sans Ridge)"
            ],
            [
              "Q (Quist)",
              "Oui (rare)",
              "M40 uniquement",
              "Style ET — jamais de Big Foot doré"
            ],
            [
              "NS (Schwerte)",
              "NON",
              "Aucun",
              "Tout NS doré = faux ou Heer jauni"
            ]
          ]
        }
      },
      {
        "heading": "6.3 & 6.4 — Protocole x20 & mythe du Gris Cuirassé",
        "points": [
          "Microscope x20 : rechercher l'homogénéité de la feuille d'or solide. Toute réapparition de paillettes blanches/argentées (« grains de poivre ») dans les rayures prouve un Heer jauni (Toning).",
          "Peinture d'usine : identique au Feldgrau de la Heer (lisse M35, texturé M40/M42). Le « Battleship Grey » est une peinture d'entretien appliquée à bord des navires."
        ]
      }
    ],
    "callout": {
      "type": "error",
      "title": "Règle d'exclusion immédiate",
      "text": "Rejeter d'office toute coque NS vendue comme Kriegsmarine, tout SE M40/M42 doré et tout aigle Quist « Big Foot » doré."
    },
    "calloutEn": {
      "type": "error",
      "title": "Immediate exclusion rule",
      "text": "Reject outright any NS shell sold as Kriegsmarine, any gold SE M40/M42, and any gold Quist \"Big Foot\" eagle."
    }
  },
  {
    "id": "ch7",
    "number": "Chapitre 7",
    "category": "insignes",
    "title": "La Schutzstaffel (SS) : l'énigme des runes",
    "titleEn": "Schutzstaffel (SS): The Rune Enigma",
    "summary": "Allgemeine-SS (1933-1935), standardisation (Pocher vs 2nd type), règle d'inversion, matrice industrielle (ET, EF, Q uniquement), dossier Champagne Runes et variantes rares.",
    "summaryEn": "Allgemeine-SS (1933-1935), standardisation (Pocher vs 2nd type), the reversal rule, the industrial matrix (ET, EF, Q only), the Champagne Runes case file and rare variants.",
    "tldr": [
      "Placement standard : Runes à DROITE, écusson du Parti à GAUCHE (inverse de la Wehrmacht).",
      "1er modèle (C.A. Pocher) : aluminium finement grenelé, vernis Ducolux ; 2nd modèle (1937+) : runes plus massives (« blocky »).",
      "Usines autorisées : ET (principal), EF (cassure géométrique « break » sur l'éclair) et Q (massif, M35/M40 uniquement).",
      "NS et SE/hkp : AUCUN contrat usine SS. Les « Champagne Runes » sur M42 NS/SE sont aujourd'hui considérées comme hautement suspectes / fausses."
    ],
    "tldrEn": [
      "Standard placement: runes on the RIGHT, Party shield on the LEFT (reverse of the Wehrmacht).",
      "1st model (C.A. Pocher): finely grained aluminium, Ducolux varnish; 2nd model (1937+): more massive (\"blocky\") runes.",
      "Authorised factories: ET (main supplier), EF (geometric \"break\" on the lightning bolt) and Q (massive, M35/M40 only).",
      "NS and SE/hkp: NO SS factory contract. \"Champagne Runes\" on M42s are now considered highly suspect / fake."
    ],
    "sectionsEn": [
      {
        "heading": "7.1 & 7.2 — Transition (1933-35) & Standardisation",
        "points": [
          "Allgemeine-SS: WWI shells (M16/M18) or M34s painted satin black, shields hand/stencil-painted (sometimes scalloped at the top), death's head for SS-TV/VT.",
          "1st model (August 1935, C.A. Pocher): fine, crisp runes on grained aluminium, Ducolux varnish that can slightly gild over time.",
          "2nd model (1937+): thicker (\"blocky\") runes, wider black border; on the Party shield to the left, the white circle is often slightly off-centre to the right."
        ]
      },
      {
        "heading": "7.3 — SS industrial matrix",
        "table": {
          "headers": [
            "Manufacturer",
            "Associated runes",
            "Expert observations"
          ],
          "rows": [
            [
              "ET / ckl (Thale)",
              "ET-Style runes",
              "Main supplier. Pointed, harmonious, well-proportioned runes."
            ],
            [
              "EF (Fulda)",
              "EF runes",
              "Second major supplier (notably M42). Clean geometric \"break\" on the lightning bolt."
            ],
            [
              "Q (Quist)",
              "Quist runes",
              "Very massive design running low into the shield's point. Exclusive to M35 and M40."
            ],
            [
              "NS (Schwerte)",
              "NO CONTRACT",
              "No SS factory contract. Only documented exception: depot reconditioning by printer C.A. Pocher (never a factory application)."
            ],
            [
              "SE / hkp (Lauter)",
              "NO CONTRACT",
              "No SS factory contract, with no known exception. Any rune on an SE shell is a statistical fake."
            ]
          ]
        }
      },
      {
        "heading": "7.4 — Rare variants & documented anomalies",
        "points": [
          "Reversed Decals (runes on the left, Party on the right): typical of the Sicherheitsdienst (SD) aligned on Police practice (often on M34).",
          "Double rune decal: rare field cases (e.g. LAH in Russia) or a repaint covering the former shield.",
          "Mirror Runes (mirrored lightning bolts): extremely rare, seen on foreign volunteers (e.g. Langemarck), heavily reproduced.",
          "SD / Police overlays: runes applied over a former police decal."
        ]
      }
    ],
    "sections": [
      {
        "heading": "7.1 & 7.2 — Transition (1933-35) & Standardisation",
        "points": [
          "Allgemeine-SS : coques WWI (M16/M18) ou M34 peintes en noir satiné, boucliers peints au pochoir/main (parfois échancrés « scalloped »), tête de mort pour SS-TV/VT.",
          "1er modèle (août 1935, C.A. Pocher) : runes fines et nettes sur aluminium grenelé, vernis Ducolux pouvant légèrement dorer avec le temps.",
          "2nd modèle (1937+) : runes plus épaisses (« blocky »), bordure noire plus large ; sur le Parti à gauche, le cercle blanc est souvent légèrement décentré vers la droite."
        ]
      },
      {
        "heading": "7.3 — Matrice industrielle SS",
        "table": {
          "headers": [
            "Fabricant",
            "Runes associées",
            "Observations d'expertise"
          ],
          "rows": [
            [
              "ET / ckl (Thale)",
              "Runes ET-Style",
              "Fournisseur principal. Runes pointues, harmonieuses et proportionnées."
            ],
            [
              "EF (Fulda)",
              "Runes EF",
              "Second grand fournisseur (notamment M42). Point de cassure géométrique net (« break ») sur l'éclair."
            ],
            [
              "Q (Quist)",
              "Runes Quist",
              "Design très massif descendant bas dans la pointe. Exclusif aux M35 et M40."
            ],
            [
              "NS (Schwerte)",
              "AUCUN CONTRAT",
              "Pas de contrat usine SS. Seule exception documentée : reconditionnement en dépôt par l'imprimeur C.A. Pocher (jamais une pose d'usine)."
            ],
            [
              "SE / hkp (Lauter)",
              "AUCUN CONTRAT",
              "Pas de contrat usine SS, sans exception connue. Toute rune sur coque SE est un faux statistique."
            ]
          ]
        }
      },
      {
        "heading": "7.4 — Variantes rares & anomalies documentées",
        "points": [
          "Reversed Decals (runes à gauche, Parti à droite) : typique du Sicherheitsdienst (SD) aligné sur la Polizei (souvent sur M34).",
          "Double insigne runique : rares cas terrain (ex. LAH en Russie) ou re-peinture recouvrant l'ancien écusson.",
          "Mirror Runes (éclairs inversés en miroir) : rarissime, observé chez des volontaires étrangers (ex. Langemarck), très copié.",
          "Superpositions SD / Police : runes appliquées par-dessus un ancien insigne de police."
        ]
      }
    ],
    "callout": {
      "type": "error",
      "title": "Dossier « Champagne Runes » (M42 NS, hkp, ckl/ET et EF)",
      "text": "Considérées comme authentiques dans les années 2000, ces runes aux teintes rosées/champagne — documentées sur des M42 frappés NS, hkp (SE), mais aussi ckl (ET) et EF — sont depuis 2011-2015 largement reconnues par les spécialistes comme des pochoirs d'après-guerre appliqués sur des coques neutres (le débat n'a toutefois jamais été formellement tranché par une analyse XRF indépendante publiée). Traiter tout M42 affichant cette teinte, quelle que soit l'usine, comme hautement suspect."
    },
    "calloutEn": {
      "type": "error",
      "title": "The \"Champagne Runes\" case file (M42 NS, hkp, ckl/ET and EF)",
      "text": "Considered authentic in the 2000s, these pinkish/champagne-toned runes — documented on M42 shells stamped NS, hkp (SE), but also ckl (ET) and EF — have since 2011-2015 been widely recognised by specialists as post-war stencils applied to neutral shells (the debate has nonetheless never been formally settled by a published independent XRF analysis). Treat any M42 showing this hue, whatever the factory, as highly suspect."
    }
  },
  {
    "id": "ch8",
    "number": "Chapitre 8",
    "category": "insignes",
    "title": "Police, SD et formations spécialisées",
    "titleEn": "Police, SD & Specialized Formations",
    "summary": "Polizei (double insigne maintenu toute la guerre, Borderless vs Bordered, anomalie SE M40 vert lisse lot 7187), SD Reversed Decals, Luftschutz, RLB, RAD et Bahnschutz.",
    "summaryEn": "Polizei (double decal kept throughout the war, Borderless vs Bordered, the SE M40 smooth-green lot 7187 anomaly), SD Reversed Decals, Luftschutz, RLB, RAD and Bahnschutz.",
    "tldr": [
      "Polizei : double insigne (aigle à gauche, Parti à droite) conservé sur M35, M40 ET M42.",
      "Borderless (précoce ET/Q/NS — serres très nettes chez NS) vs Bordered (liseré argenté, standard SE/EF).",
      "Exception SE M40 (autour du lot 7187) : peinture vert moyen lisse (Smooth Medium Green) authentique.",
      "SD : Reversed Decals (runes à gauche, Parti à droite) par alignement sur le règlement policier."
    ],
    "tldrEn": [
      "Polizei: double decal (eagle on the left, Party on the right) kept on the M35, M40 AND M42.",
      "Borderless (early ET/Q/NS — very crisp claws at NS) vs Bordered (silver outline, standard at SE/EF).",
      "SE M40 exception (around lot 7187): genuine smooth medium-green paint (Smooth Medium Green).",
      "SD: Reversed Decals (runes on the left, Party on the right), a real but not formally proven SD-specific attribution."
    ],
    "sectionsEn": [
      {
        "heading": "8.1 & 8.2 — Polizei & Sicherheitsdienst (SD)",
        "points": [
          "Polizei: stylised eagle in an oak-leaf wreath on a black shield to the left, Party shield to the right, kept until the end of the war.",
          "NS Borderless: a notable variant with a row of crisp, individually drawn claws (versus a blurrier rendering at ET).",
          "SD (Sicherheitsdienst): no decal was ever specific to the SD. Its personnel wore standard SS, Police, or neutral shells; the \"Reversed Decals\" phenomenon (runes left, Party right) is real and documented but its attribution to the SD specifically remains a plausible, not formally proven, collector convention — a genuine SD helmet can only be confirmed by nominative identification (name/unit in the neck guard)."
        ]
      },
      {
        "heading": "8.3 — Civilian and paramilitary formations (Gladiator, M34)",
        "table": {
          "headers": [
            "Organisation",
            "Characteristic decal"
          ],
          "rows": [
            [
              "Luftschutz",
              "Large frontal decal: wings surrounding a swastika (multicoloured early on, then white/silver)."
            ],
            [
              "RLB (Reichsluftschutzbund)",
              "Stylised eagle, embroidered or printed, on a distinctive dark blue background."
            ],
            [
              "RAD (Reichsarbeitsdienst)",
              "Spade pointing upward, flanked by ears of wheat."
            ],
            [
              "Bahnschutz (railway police)",
              "Eagle over a winged wheel (transition shells or light Edelstahl steel)."
            ]
          ]
        }
      }
    ],
    "sections": [
      {
        "heading": "8.1 & 8.2 — Polizei & Sicherheitsdienst (SD)",
        "points": [
          "Polizei : aigle stylisé dans une couronne de chêne sur écu noir à gauche, écusson du Parti à droite, maintenus jusqu'en fin de guerre.",
          "NS Borderless : variante remarquable à la rangée de serres nettes et individuellement dessinées (contre un rendu plus flou sur ET).",
          "« Reversed Decals » (runes SS à gauche, Parti à droite) : phénomène réel et documenté, souvent sur des casques Police M40/M42 reconditionnés en cours de guerre. Son attribution spécifique au SD reste une convention de collectionneurs plausible mais non formellement démontrée — seule une identification nominative (nom/unité inscrits dans la nuquière) permet de confirmer un véritable casque de SD."
        ]
      },
      {
        "heading": "8.3 — Formations civiles et paramilitaires (Gladiator, M34)",
        "table": {
          "headers": [
            "Organisation",
            "Insigne caractéristique"
          ],
          "rows": [
            [
              "Luftschutz",
              "Large insigne frontal : ailes entourant une swastika (multicolore au début, puis blanc/argent)."
            ],
            [
              "RLB (Reichsluftschutzbund)",
              "Aigle stylisé brodé ou imprimé sur fond bleu sombre distinctif."
            ],
            [
              "RAD (Reichsarbeitsdienst)",
              "Pelle de cantonnier pointant vers le haut, flanquée d'épis de blé."
            ],
            [
              "Bahnschutz (Police ferroviaire)",
              "Aigle surmontant une roue ailée (coques de transition ou acier léger Edelstahl)."
            ]
          ]
        }
      }
    ],
    "callout": {
      "type": "info",
      "title": "Anomalie documentée : SE M40 Police « Vert Lisse »",
      "text": "L'usine SE a produit un lot spécifique de M40 Police (autour du lot 7187) en vert moyen lisse (Smooth Medium Green), distinct du vert pomme M35. Un M40 lisse double insigne Police chez SE n'est donc pas forcément un faux."
    },
    "calloutEn": {
      "type": "info",
      "title": "Documented anomaly: SE M40 Police \"Smooth Green\"",
      "text": "The SE factory produced a specific lot of M40 Police shells (around lot 7187) in smooth medium green, distinct from the M35's apple green. A smooth, double-decal Police M40 from SE is therefore not necessarily a fake."
    }
  },
  {
    "id": "ch9",
    "number": "Chapitre 9",
    "category": "equipement",
    "title": "Analyse forensique avancée des jugulaires (Kinnriemen)",
    "titleEn": "Forensic Analysis of Chinstraps",
    "summary": "Dimensions réglementaires (435 mm / 110 mm / 15 mm / 13 trous), évolution cuir & boucles, cryptage RBNr dès fin 1942, Pressstoff/toile web et pièges (Humpback, Norvège).",
    "summaryEn": "Regulation dimensions (435 mm / 110 mm / 15 mm / 13 holes), leather & buckle evolution, RBNr encryption from late 1942, Pressstoff/web tape, and pitfalls (Humpback, Norway).",
    "tldr": [
      "Dimensions strictes : sangle longue ~435 mm (13 trous espacés de 15 mm), largeur 15 mm (copies souvent en 14 ou 16 mm), segment court ~110 mm.",
      "1935-40 : vachette + alu ; 1940-43 : vachette + acier peint/zingué ; 1943-45 : cuir de porc (3 follicules en triangle) + acier phosphaté/ardillon fin.",
      "Traçabilité : nom/ville/année en clair avant fin 1942, puis code crypté RBNr (0/XXXX/YYYY).",
      "Pièges : copie tchèque « Humpback » (bosse sur la boucle), ardillon flottant asiatique, cuir norvégien teint rouge-bordeaux sous le noir."
    ],
    "tldrEn": [
      "Strict dimensions: long strap ~435 mm (13 holes spaced 15 mm apart), 15 mm width (copies often 14 or 16 mm), short segment ~110 mm.",
      "1935-40: cowhide + aluminium; 1940-43: cowhide + painted/zinc-plated steel; 1943-45: pigskin (3 follicles in a triangle) + phosphated steel/thin prong.",
      "Traceability: name/city/year in clear text before late 1942, then the encrypted RBNr code (0/XXXX/YYYY).",
      "Pitfalls: Czech \"Humpback\" copy (bump on the buckle), loose Asian prong, Norwegian leather dyed red-maroon under the black."
    ],
    "sectionsEn": [
      {
        "heading": "9.1 & 9.2 — Dimensions & material evolution",
        "table": {
          "headers": [
            "Period",
            "Leather / substitute",
            "Buckle & studs"
          ],
          "rows": [
            [
              "1935 – 1940",
              "Fine-grain cowhide (black or brown for early Luftwaffe). Name in clear text.",
              "Non-magnetic aluminium (white powder), square then rounded buckle."
            ],
            [
              "1940 – 1943",
              "Standard cowhide maintained.",
              "Painted Feldgrau / zinc-plated steel (magnetic, rusts red)."
            ],
            [
              "1943 – 1945",
              "Pigskin (follicles in threes); Pressstoff (boiled cardboard) or web tape in 44-45.",
              "Brushed/phosphated steel, thin wire prong. RBNr code."
            ]
          ]
        }
      },
      {
        "heading": "9.3 & 9.4 — Decoding the RBNr & market pitfalls",
        "points": [
          "RBNr structure (late 1942+): 0/XXXX/YYYY — \"0\" = leather/textile sector, \"XXXX\" = regional code (Bezirk), \"YYYY\" = factory. An RBNr dated 1940 is an absolute fake.",
          "Czech \"Humpback\" copy (1990s): a small abnormal bump on the buckle's upper profile + white-edged leather.",
          "Floating prong (Asian copies): the prong's eye is too loose around the bar.",
          "Norwegian reuse: leather treated with a fungicide turning it red-maroon, then redyed black by forgers. Test: lightly scratch the edge — if red appears, the piece is post-1945."
        ]
      }
    ],
    "sections": [
      {
        "heading": "9.1 & 9.2 — Dimensions & évolution des matériaux",
        "table": {
          "headers": [
            "Période",
            "Cuir / substitut",
            "Boucle & boutons (studs)"
          ],
          "rows": [
            [
              "1935 – 1940",
              "Vachette grain fin (noir ou brun Luftwaffe précoce). Nom en clair.",
              "Aluminium amagnétique (poudre blanche), boucle carrée puis arrondie."
            ],
            [
              "1940 – 1943",
              "Vachette standard maintenu.",
              "Acier peint Feldgrau / zingué (magnétique, s'oxyde en rouille rouge)."
            ],
            [
              "1943 – 1945",
              "Cuir de porc (follicules par 3) ; Pressstoff (carton bouilli) ou toile web en 44-45.",
              "Acier brossé/phosphaté, ardillon frêle en fil de fer. Code RBNr."
            ]
          ]
        }
      },
      {
        "heading": "9.3 & 9.4 — Décodage RBNr & pièges du marché",
        "points": [
          "Structure RBNr (fin 1942+) : 0/XXXX/YYYY — « 0 » = secteur cuir/textile, « XXXX » = code régional (Bezirk), « YYYY » = usine. Un RBNr daté de 1940 est un faux absolu.",
          "Copie tchèque « Humpback » (années 90) : petite bosse anormale sur le profil supérieur de la boucle + tranche du cuir blanche.",
          "Ardillon flottant (copies asiatiques) : œil de l'ardillon trop lâche autour de la barre.",
          "Réutilisation norvégienne : cuir traité fongicide rouge-bordeaux puis reteint en noir par les faussaires. Test : gratter légèrement la tranche — si du rouge apparaît, pièce post-1945."
        ]
      }
    ],
    "callout": {
      "type": "error",
      "title": "La règle de l'anachronisme",
      "text": "Des boutons (studs) ou une boucle en aluminium sur une jugulaire datée 1943 ou 1944, ou un code RBNr accompagné d'une date de 1940, trahissent immédiatement un remontage ou une copie."
    },
    "calloutEn": {
      "type": "error",
      "title": "The anachronism rule",
      "text": "Aluminium studs or a buckle on a chinstrap dated 1943 or 1944, or an RBNr code paired with a 1940 date, immediately betray a reassembly or a copy."
    }
  },
  {
    "id": "ch10",
    "number": "Chapitre 10",
    "category": "equipement",
    "title": "Couvre-casques, camouflages textiles & M38",
    "titleEn": "Helmet Covers, Textile Camo & M38",
    "summary": "Housses Wehrmacht (Zeltbahn Splittermuster 31, modèle réglementaire 42-43), housses Waffen-SS à crochets ressorts (1er & 2nd type) et architecture des parachutistes M38.",
    "summaryEn": "Wehrmacht covers (Zeltbahn Splittermuster 31, the regulation 42-43 model), spring-hook Waffen-SS covers (1st & 2nd type), and the M38 paratrooper architecture.",
    "tldr": [
      "Wehrmacht : moyens de fortune (Zeltbahn Splittermuster 31, chambres à air, draps blancs), puis housse réglementaire réversible à cordon (1942-43).",
      "Waffen-SS : 3 crochets métalliques sur ressorts, motifs réversibles Printemps/Automne.",
      "SS 1er type (M37/M40) : Platanenmuster, Palmenmuster ; 2nd type (M42 à passants) : Eichenlaubmuster, Erbsenmuster.",
      "Fallschirmjäger M38 : coque sans bords larges, boulons d'aération, mousse jaune (précoce) puis noire (tardive), jugulaire 4 points."
    ],
    "tldrEn": [
      "Wehrmacht: makeshift means (Zeltbahn Splittermuster 31, inner tubes, white sheets), then a regulation reversible drawstring cover (1942-43).",
      "Waffen-SS: 3 spring-mounted metal hooks, reversible Spring/Autumn patterns.",
      "SS 1st type (M37/M40): Platanenmuster, Palmenmuster; 2nd type (M42 with loops): Eichenlaubmuster, Erbsenmuster.",
      "Fallschirmjäger M38: shell without wide edges, aeration bolts, yellow foam (early) then black (late), 4-point chinstrap."
    ],
    "sectionsEn": [
      {
        "heading": "10.1 & 10.2 — Wehrmacht & Waffen-SS covers",
        "points": [
          "Expertise of SS covers: check the metallurgy of the 3 tempered-steel hooks, the fabric's weave grain, and the total UV inertness of the linen-thread stitching.",
          "Chronological consistency: a 2nd-type SS cover (M42 with loops) on an early M35/M40 shell calls for rigorous verification."
        ]
      },
      {
        "heading": "10.3 — Paratroopers (Fallschirmjäger M38)",
        "points": [
          "A specific shell without a visor or wide skirt, held by specific aeration bolts.",
          "Rubber foam cushioning liner (yellow on the earliest series, black late-war) under quality leather.",
          "Complex 4-point harness/chinstrap with quick-release buckles or a friction slot."
        ]
      }
    ],
    "sections": [
      {
        "heading": "10.1 & 10.2 — Housses Wehrmacht & Waffen-SS",
        "points": [
          "Expertise des housses SS : contrôler la métallurgie des 3 crochets en acier trempé, le grain de tissage de la toile et l'inertie totale aux UV des coutures en fil de lin.",
          "Cohérence chronologique : une housse SS 2nd type (M42 avec passants) sur une coque M35/M40 précoce appelle une vérification rigoureuse."
        ]
      },
      {
        "heading": "10.3 — Parachutistes (Fallschirmjäger M38)",
        "points": [
          "Coque spécifique sans visière ni jupe large, fixée par des boulons d'aération spécifiques.",
          "Coiffe amortissante en mousse de caoutchouc (jaune sur les premières séries, noire en fin de guerre) sous un cuir de qualité.",
          "Harnais/jugulaire complexe à 4 points avec boucles à déclenchement rapide ou fente de friction."
        ]
      }
    ],
    "callout": {
      "type": "info",
      "title": "Test UV sur housses textiles",
      "text": "Comme pour les coiffes, les fils de lin d'époque des housses Waffen-SS restent totalement mats sous lampe UV (365 nm). Tout fil fluorescent trahit une couture ou une fabrication moderne."
    },
    "calloutEn": {
      "type": "info",
      "title": "UV test on textile covers",
      "text": "As with liners, period linen threads on Waffen-SS covers stay completely matte under UV (365 nm) light. Any fluorescent thread betrays modern stitching or manufacture."
    }
  },
  {
    "id": "ch11",
    "number": "Chapitre 11",
    "category": "forensique",
    "title": "Guide d'achat et traque des faux (Judging Originality)",
    "titleEn": "Buyer's Guide & Fake Detection",
    "summary": "Checklist opérationnelle de terrain avant acquisition : scintillement Pulver, comportement au choc, test UV/odeur et convergence obligatoire de faisceaux d'indices.",
    "summaryEn": "An operational field checklist before purchase: Pulver sparkle, impact behaviour, UV/smell test, and the mandatory convergence of independent clues.",
    "tldr": [
      "Scintillement solaire : poudre d'aluminium (Pulver) brillante vs faux plastiques ternes.",
      "Comportement au choc : celluloïd d'époque s'écaille sec ; faux moderne se recourbe ou se décolle en bloc.",
      "Odeur & UV : zéro solvant/peinture fraîche ; fils de lin mats sous lampe noire.",
      "Convergence : jamais d'authentification sur un critère unique — croiser coque, décal, intérieur, jugulaire et lot."
    ],
    "tldrEn": [
      "Sunlight sparkle: shiny aluminium powder (Pulver) vs dull plastic fakes.",
      "Impact behaviour: period celluloid flakes off dry; a modern fake curls or peels off in one block.",
      "Smell & UV: zero solvent/fresh paint smell; linen threads stay matte under a black light.",
      "Convergence: never authenticate on a single criterion — cross-check shell, decal, liner, chinstrap and lot."
    ],
    "sectionsEn": [
      {
        "heading": "11.1 & 11.2 — Cross-validation methodology",
        "points": [
          "Topographic and temporal consistency: a new shell paired with a shredded liner (or the reverse) is a deal-breaker.",
          "Systematically cross-check: 1) shell morphology × manufacturer, 2) the decal's graphic & chemical matrix, 3) Dome Stamp dating × headband × rivets, 4) chinstrap & cover.",
          "Use the interactive checklist in the \"Field Tools\" tab to assess a piece before purchase."
        ]
      }
    ],
    "sections": [
      {
        "heading": "11.1 & 11.2 — Méthodologie de validation croisée",
        "points": [
          "Cohérence topographique et temporelle : une coque neuve associée à un cuir en lambeaux (ou l'inverse) est rédhibitoire.",
          "Croiser systématiquement : 1) Morphologie coque × fabricant, 2) Matrice graphique & chimique du décal, 3) Datation Dome Stamp × cerclage × rivets, 4) Jugulaire & housse.",
          "Utilisez la Checklist interactive dans l'onglet « Outils Terrain » pour évaluer une pièce avant achat."
        ]
      }
    ],
    "callout": {
      "type": "warning",
      "title": "Principe d'or",
      "text": "L'authentification ne repose jamais sur un indice isolé ou un simple « vieux look », mais sur la convergence de plusieurs faisceaux d'indices indépendants."
    },
    "calloutEn": {
      "type": "warning",
      "title": "The golden rule",
      "text": "Authentication never rests on a single clue or a mere \"old look\", but on the convergence of several independent bodies of evidence."
    }
  },
  {
    "id": "ch12",
    "number": "Chapitre 12",
    "category": "forensique",
    "title": "Investigation forensique de pointe",
    "titleEn": "Advanced Forensic Investigation",
    "summary": "Lecture thermique des M34 pompiers, chimie médico-légale (sébum, corrosion galvanique, Zaponlack UV 365 nm), anomalies de fonderie (Fehlprägungen) et logistique SS-BW / RBNr.",
    "summaryEn": "Thermal reading of fireman's M34 helmets, forensic chemistry (sebum, galvanic corrosion, Zaponlack under 365 nm UV), foundry anomalies (Fehlprägungen), and SS-BW / RBNr logistics.",
    "tldr": [
      "M34 Feuerschutzpolizei : laque d'époque cloquée/friable au feu (vs peinture moderne qui fond/noircit) et protège-nuque « cartonné » par les cycles eau/chaleur.",
      "Chimie : l'acidité du sébum ronge le fil de lin en 80 ans ; la sueur crée une poudre blanche galvanique entre rivets et cerclage acier (M40).",
      "Zaponlack UV (365 nm) : inerte (vert olive/ambré terne) vs vernis acryliques/polyuréthanes modernes qui « flashent » bleu/blanc.",
      "Anomalies de fonderie (Fehlprägungen) : déchirure d'évent M40 (1-2 mm), double frappe, oubli de lettre, asymétrie M42 = fortes preuves d'origine."
    ],
    "tldrEn": [
      "M34 Feuerschutzpolizei: period lacquer blisters/becomes friable under fire (vs modern paint which melts/blackens), and the neck guard \"cardboards\" from water/heat cycles.",
      "Chemistry: sebum acidity eats through linen thread over 80 years; sweat creates a white galvanic powder between rivets and the steel headband (M40).",
      "Zaponlack under UV (365 nm): inert (dull olive-green/amber) vs modern acrylic/polyurethane varnishes that \"flash\" blue/white.",
      "Foundry anomalies (Fehlprägungen): M40 vent tear (1-2 mm), double strike, missing letter, M42 asymmetry = strong proof of origin."
    ],
    "sectionsEn": [
      {
        "heading": "12.1 — Thermal analysis of the fireman's M34",
        "points": [
          "Radiant heat flux: period black lacquer forms dried micro-blisters that shrink and flake in a friable way (modern paint under a blowtorch melts and blackens).",
          "Leather & Nackenschutz: wetting/drying cycles harden the cushions and \"cardboard\" the neck guard in a way impossible to simulate chemically.",
          "Crest (Kamm): breaks the impact of falling debris and channels hot water away from the neck."
        ]
      },
      {
        "heading": "12.2 — Forensic chemistry",
        "points": [
          "Sebum imprint: brand-new thread running through sweat-saturated leather is a biological and chemical impossibility.",
          "Galvanic corrosion (M40): a compact white powder between brass/aluminium rivets and the zinc-plated steel headband, caused by the electrolytic effect of sweat.",
          "UV signature of Zaponlack (365 nm): inert factory cellulose varnish (dull olive-green/amber) vs fluorescent blue/milky-white modern varnishes."
        ]
      },
      {
        "heading": "12.3 & 12.4 — Foundry anomalies & logistics",
        "points": [
          "Fehlprägungen: micro-tears (1-2 mm) from vent stamping on the M40, double strikes or reversed lot digits, a missing factory code (e.g. \"64\"), M42 skirt asymmetry.",
          "The SS-BW (SS-Bekleidungswerke) network: separate subcontracting (Dachau, Ravensbrück) with internal stamps different from the Heer's Beschaffungsamt.",
          "The \"brand-new helmet\" trap: intact captured arsenal stocks do exist — pristine condition is neither proof of authenticity nor grounds for exclusion, it simply calls for deeper cross-checking."
        ]
      }
    ],
    "sections": [
      {
        "heading": "12.1 — Analyse thermique du M34 des pompiers",
        "points": [
          "Flux radiant : la laque noire d'époque forme des micro-bulles asséchées qui se rétractent et s'écaillent de manière friable (une peinture moderne au chalumeau fond et noircit).",
          "Cuirs & Nackenschutz : les cycles mouillage/séchage durcissent les coussinets et « cartonnent » le protège-nuque de façon impossible à simuler chimiquement.",
          "Cimier (Kamm) : brise l'impact des débris et canalise l'eau chaude loin de la nuque."
        ]
      },
      {
        "heading": "12.2 — Chimie médico-légale",
        "points": [
          "Empreinte du sébum : un fil flambant neuf traversant un cuir saturé de sueur est une impossibilité biologique et chimique.",
          "Corrosion galvanique (M40) : poudre blanche compacte entre rivets laiton/alu et cerclage acier zingué sous l'effet électrolytique de la sueur.",
          "Signature UV du Zaponlack (365 nm) : vernis cellulosique d'usine inerte (vert olive/ambré terne) vs vernis modernes fluorescents bleu/blanc laiteux."
        ]
      },
      {
        "heading": "12.3 & 12.4 — Anomalies de fonderie & logistique",
        "points": [
          "Fehlprägungen : micro-déchirures (1-2 mm) d'emboutissage d'évent sur M40, doubles frappes ou chiffres inversés de lot, oubli du code usine (ex. « 64 »), asymétrie de jupe M42.",
          "Réseau SS-BW (SS-Bekleidungswerke) : sous-traitance distincte (Dachau, Ravensbrück) avec tampons internes différents du Beschaffungsamt Heer.",
          "Piège du « casque neuf » : les stocks d'arsenal capturés intacts existent — un état neuf n'est ni une preuve ni une exclusion, il impose juste une vérification croisée poussée."
        ]
      }
    ],
    "callout": {
      "type": "info",
      "title": "Test lampe UV 365 nm",
      "text": "Un contrôle rapide à 365 nm distingue instantanément le Zaponlack cellulosique d'époque (terne/olive) des vernis acryliques ou polyuréthanes modernes (flash bleu ou blanc laiteux)."
    },
    "calloutEn": {
      "type": "info",
      "title": "365 nm UV lamp test",
      "text": "A quick check at 365 nm instantly distinguishes period cellulose Zaponlack (dull/olive) from modern acrylic or polyurethane varnishes (a blue or milky-white flash)."
    }
  },
  {
    "id": "ch13",
    "number": "Chapitre 13",
    "category": "forensique",
    "title": "Faux camouflages de terrain & reconditionnés d'après-guerre",
    "titleEn": "Fake Field Camo & Post-War Reissues",
    "summary": "Granulométrie Rauh-Tarnung, camouflage hivernal (Wintertarnung), preuve par le « Ghosting » des grillages et détection des coques norvégiennes et tchécoslovaques re-nazifiées.",
    "summaryEn": "Rauh-Tarnung grain, winter camouflage (Wintertarnung), proof by wire-mesh \"Ghosting\", and detecting re-Nazified Norwegian and Czechoslovak shells.",
    "tldr": [
      "Rauh-Tarnung : grains de sable/sciure enrobés DANS l'épaisseur de la peinture (un sable saupoudré en surface s'écaille sous l'ongle).",
      "Wintertarnung : blanc d'Espagne sec et crayeux, usure naturelle sur le dôme et les arêtes d'évents révélant le Feldgrau dessous.",
      "Ghosting des grillages : un vrai grillage laisse une empreinte d'oxydation/frottement sur la peinture. Grillage rouillé sur peinture intacte = ajout moderne.",
      "Norvège & Tchécoslovaquie : coques M42 décapées et re-nazifiées — la faille est le cuir teint en rouge-bordeaux sous le noir."
    ],
    "tldrEn": [
      "Rauh-Tarnung: sand/sawdust grains embedded WITHIN the paint's thickness (sand merely dusted on top flakes off under a fingernail).",
      "Wintertarnung: dry, chalky whiting, natural wear on the dome and vent edges revealing the Feldgrau underneath.",
      "Wire-mesh Ghosting: genuine mesh leaves an oxidation/rubbing imprint on the paint. Rusty mesh over intact paint = a modern addition.",
      "Norway & Czechoslovakia: stripped and re-Nazified M42 shells — the tell is leather dyed red-maroon under the black."
    ],
    "sectionsEn": [
      {
        "heading": "13.1 & 13.2 — Rough camo, winter camo & wire mesh",
        "points": [
          "Grain: soldiers mixed foundry sand, mud or sawdust directly into the paint (deep embedding), unlike dusted-on fake \"Normandy\" camouflage.",
          "Winter camouflage: chalky water-based paint wearing naturally at friction points (top of the dome, edges).",
          "Ghosting: vibration creates a network of wear and oxidation exactly matching the wire or chicken-wire mesh."
        ]
      },
      {
        "heading": "13.3 — Unmasking Norwegian & Czech shells",
        "points": [
          "Norway: M42s repainted bright olive green with Norwegian decals and leather treated with a red-maroon fungicide.",
          "Czechoslovakia (firemen): combat shells painted black with added crests and leather dyed dark brown/maroon.",
          "Key test: forgers strip the steel and repaint it Feldgrau/SS, but often redye the old leather black. Discreetly scratch the edge: any red-maroon trace exposes a post-1945 reuse."
        ]
      }
    ],
    "sections": [
      {
        "heading": "13.1 & 13.2 — Camouflages rugueux, hivernaux & grillages",
        "points": [
          "Granulométrie : les soldats mélangeaient sable de fonderie, boue ou sciure directement dans la peinture (enrobage profond), contrairement aux faux camouflages « Normandie » saupoudrés.",
          "Camouflage hivernal : peinture à l'eau crayeuse s'estompant naturellement sur les zones de frottement (sommet du dôme, rebords).",
          "Ghosting : les vibrations créent un réseau d'usure et d'oxydation épousant exactement le fil de fer ou le grillage à poule."
        ]
      },
      {
        "heading": "13.3 — Démasquer les coques norvégiennes & tchèques",
        "points": [
          "Norvège : M42 repeints vert olive vif avec décals norvégiens et cuirs traités au fongicide rouge-bordeaux.",
          "Tchécoslovaquie (pompiers) : casques de combat peints en noir avec cimiers ajoutés et cuirs teints en marron foncé/bordeaux.",
          "Test clé : les faussaires décapent l'acier et repeignent en Feldgrau/SS, mais reteignent souvent le vieux cuir en noir. Gratter discrètement la tranche : toute trace rouge-bordeaux démasque un réemploi post-1945."
        ]
      }
    ],
    "callout": {
      "type": "warning",
      "title": "La preuve par le « Ghosting »",
      "text": "Si un grillage de camouflage est fortement rouillé mais que la peinture de la coque juste en dessous est intacte et sans empreinte de frottement, il s'agit d'un montage d'après-guerre."
    },
    "calloutEn": {
      "type": "warning",
      "title": "Proof by \"Ghosting\"",
      "text": "If a camouflage wire mesh is heavily rusted but the paint of the shell right underneath is intact and shows no rubbing imprint, it is a post-war assembly."
    }
  },
  {
    "id": "ch14",
    "number": "Chapitre 14",
    "category": "forensique",
    "title": "La thermographie infrarouge : frontière scientifique",
    "titleEn": "Infrared Thermography: Scientific Frontier",
    "summary": "Travaux du Politecnico di Milano (Salerno & Colombo, 2023) : thermographie infrarouge pulsée (bande 3-5 µm) pour révéler les décalcomanies cachées sous camouflage, cas d'étude et limites.",
    "summaryEn": "Research from the Politecnico di Milano (Salerno & Colombo, 2023): pulsed infrared thermography (3-5 µm band) to reveal decals hidden under camouflage, case studies and limits.",
    "tldr": [
      "Principe : flash thermique bref + caméra IR (bande 3-5 µm) mesurant la dissipation de chaleur pour révéler les décals sous peinture.",
      "Heer vs Kriegsmarine sous peinture : le procédé multicouche naval (marche « step » + fine couche conductrice) génère un contraste thermique distinct.",
      "Cas d'étude : M40 SE66 « gris marine » révélé Luftwaffe 2nd type ; M35 ET64 DAK révélé Luftwaffe ; M40 ET64 au mortier confirmé Luftwaffe.",
      "Limite : les camouflages épais chargés de sable, sciure ou copeaux de bois (woodchip) peuvent masquer le décal même en thermographie."
    ],
    "tldrEn": [
      "Principle: a brief thermal flash + an IR camera (3-5 µm band) measuring heat dissipation to reveal decals under paint.",
      "Heer vs Kriegsmarine under paint: the multilayer naval process (a \"step\" + a thin conductive layer) produces a distinct thermal contrast.",
      "Case studies: M40 SE66 \"navy grey\" revealed as a 2nd-type Luftwaffe eagle; M35 ET64 DAK revealed Luftwaffe; mortar-plastered M40 ET64 confirmed Luftwaffe.",
      "Limit: thick camouflage loaded with sand, sawdust or wood chips can mask the decal even under thermography."
    ],
    "sectionsEn": [
      {
        "heading": "14.1 & 14.2 — Physical principle & Heer/KM distinction",
        "points": [
          "Non-destructive method (A. Salerno & C. Colombo, Politecnico di Milano, 2023): the thickness and composition of an underlying decal alters local thermal diffusion.",
          "Under a thin, even coat, the Kriegsmarine decal's multilayer structure (with a raised step and a conductive intermediate layer) is theoretically distinguishable from a Heer decal."
        ]
      },
      {
        "heading": "14.3 & 14.4 — Notable case studies & limits",
        "points": [
          "M40 SE66 \"shipboard grey\" (Norway), presumed KM → revealed a 2nd-type Luftwaffe eagle.",
          "M35 ET64 Afrika Korps (DAK) → 2nd-type Luftwaffe eagle + damage predating the camouflage, proving long field use.",
          "M35 ET64 woodchip (Sjoa, Norway) → the thick wood-chip texture masked the Heer/KM distinction even under IR.",
          "M40 ET64 with mortar plates (Norway) → a 2nd-type Luftwaffe eagle visible between the plates, supporting authenticity.",
          "M35 ET62 \"shipboard grey\" → paint optically transparent in the 3-5 µm band, directly revealing the eagle and swastika."
        ]
      }
    ],
    "sections": [
      {
        "heading": "14.1 & 14.2 — Principe physique & distinction Heer/KM",
        "points": [
          "Méthode non destructive (A. Salerno & C. Colombo, Politecnico di Milano, 2023) : l'épaisseur et la composition d'un décal sous-jacent modifient la diffusion thermique locale.",
          "Sous une couche fine et homogène, la structure multicouche du décal Kriegsmarine (avec marche en relief et couche intermédiaire conductrice) se distingue théoriquement d'un décal Heer."
        ]
      },
      {
        "heading": "14.3 & 14.4 — Cas d'étude marquants & limites",
        "points": [
          "M40 SE66 « shipboard grey » (Norvège) présumé KM → révélé Luftwaffe 2nd type.",
          "M35 ET64 Afrikakorps (DAK) → aigle Luftwaffe 2nd type + dommages antérieurs au camouflage prouvant un long usage terrain.",
          "M35 ET64 woodchip (Sjoa, Norvège) → texture épaisse aux copeaux de bois masquant la distinction Heer/KM même en IR.",
          "M40 ET64 à plaques de mortier (Norvège) → aigle Luftwaffe 2nd type visible entre les plaques, appuyant l'authenticité.",
          "M35 ET62 « bord de mer » → peinture optiquement transparente dans la bande 3-5 µm, révélant directement l'aigle et la croix gammée."
        ]
      }
    ],
    "callout": {
      "type": "info",
      "title": "Portée pratique",
      "text": "Réservée aux laboratoires et musées, cette méthode prouve qu'un camouflage lourdement texturé (sable, copeaux) peut masquer des indices qu'aucune technique non destructive ne restitue avec certitude."
    },
    "calloutEn": {
      "type": "info",
      "title": "Practical scope",
      "text": "Reserved for laboratories and museums, this method proves that heavily textured camouflage (sand, wood chips) can hide evidence that no non-destructive technique can retrieve with certainty."
    }
  }
];

export const ANNEX_A_HEER = [
  {
    "id": "annex-a-et",
    "code": "ET / ckl",
    "factory": "Eisenhüttenwerke, Thale",
    "style": "ET-Style (Classique)",
    "branch": "Heer",
    "assetKey": "etHeerImg",
    "eye": "Fin liseré noir en relief (Ridge) contournant tout le motif + minuscule point noir (« The Dot ») souvent visible sur la serre droite du pied droit.",
    "eyeEn": "A fine raised black outline (Ridge) running around the whole motif + a tiny black dot (\"The Dot\") often visible on the right claw.",
    "specs": [
      [
        "Modèles compatibles",
        "M35, M40, M42 (jusqu'au 28 août 1943)"
      ],
      [
        "Teintes associées",
        "Vert pomme lisse (M35) ; Feldgrau texturé (M40/M42)"
      ],
      [
        "Fournisseur supposé",
        "Ed Strache / production interne ET"
      ],
      [
        "Variante connue",
        "Variante tardive (1937-1942) au trait légèrement affiné"
      ]
    ],
    "specsEn": [
      [
        "Compatible models",
        "M35, M40, M42 (until 28 August 1943)"
      ],
      [
        "Associated colours",
        "Smooth apple green (M35); textured Feldgrau (M40/M42)"
      ],
      [
        "Presumed supplier",
        "Ed Strache / in-house ET production"
      ],
      [
        "Known variant",
        "A late variant (1937-1942) with slightly refined lines"
      ]
    ]
  },
  {
    "id": "annex-a-q",
    "code": "Q",
    "factory": "F.W. Quist, Esslingen",
    "style": "Big Foot (Gros Pieds)",
    "branch": "Heer",
    "assetKey": "bigfootImg",
    "eye": "Tête plate (Flat Head) au front bas, serres énormes et disproportionnées, ailes très pointues et fort éclat de poudre d'aluminium (Pulver).",
    "eyeEn": "A flat head with a low forehead, enormous disproportionate claws, very pointed wings, and a strong aluminium-powder (Pulver) sparkle.",
    "specs": [
      [
        "Modèles compatibles",
        "M35, M40 (application tardive sur M40)"
      ],
      [
        "Teintes associées",
        "Vert pomme (M35) et Feldgrau rugueux (M40)"
      ],
      [
        "Exception critique",
        "Un « Big Foot » sur coque EF ou NS est une aberration historique (faux/remontage)"
      ],
      [
        "Variante connue",
        "« Wilhelm Abels » : plumes du poitrail en écailles géométriques"
      ]
    ],
    "specsEn": [
      [
        "Compatible models",
        "M35, M40 (late application on the M40)"
      ],
      [
        "Associated colours",
        "Apple green (M35) and rough Feldgrau (M40)"
      ],
      [
        "Critical exception",
        "A \"Big Foot\" on an EF or NS shell is a historical aberration (fake/reassembly)"
      ],
      [
        "Known variant",
        "\"Wilhelm Abels\": breast feathers in a geometric scale pattern"
      ]
    ]
  },
  {
    "id": "annex-a-ef",
    "code": "EF",
    "factory": "Emaillierwerke A.G., Fulda",
    "style": "Huber Jordan (Thin Wing)",
    "branch": "Heer",
    "assetKey": "etHeerImg",
    "eye": "Ailes étroites (« Thin Wing »), serre gauche plus fine que la droite, bec court et fortement recourbé, absence générale de liseré Ridge.",
    "eyeEn": "Narrow wings (\"Thin Wing\"), left claw finer than the right, a short strongly curved beak, and generally no Ridge outline.",
    "specs": [
      [
        "Modèles compatibles",
        "M35, M40, M42 (arrêt strict le 28 août 1943)"
      ],
      [
        "Teintes associées",
        "Vert pomme clair (M35) ; gris ardoise/Feldgrau très rugueux (M42)"
      ],
      [
        "Fournisseur principal",
        "Huber Jordan & Koerner (Nuremberg)"
      ],
      [
        "Piège courant",
        "Fort jaunissement UV (Toning) imitant l'or de la Kriegsmarine"
      ]
    ],
    "specsEn": [
      [
        "Compatible models",
        "M35, M40, M42 (strict cutoff 28 August 1943)"
      ],
      [
        "Associated colours",
        "Light apple green (M35); very rough slate grey/Feldgrau (M42)"
      ],
      [
        "Main supplier",
        "Huber Jordan & Koerner (Nuremberg)"
      ],
      [
        "Common pitfall",
        "Strong UV yellowing (Toning) imitating Kriegsmarine gold"
      ]
    ]
  },
  {
    "id": "annex-a-ns",
    "code": "NS",
    "factory": "Vereinigte Deutsche Nickelwerke, Schwerte",
    "style": "C.A. Pocher",
    "branch": "Heer",
    "assetKey": "quistHeerImg",
    "eye": "Tête fine et anguleuse, bec pointu, sommet de l'aile gauche en angle pointu ; traits si fins que l'aigle semble « flotter » sur l'écu noir.",
    "eyeEn": "A fine, angular head, a pointed beak, a sharply pointed left wing tip; lines so fine the eagle seems to \"float\" on the black shield.",
    "specs": [
      [
        "Modèles compatibles",
        "M35, M40, M42 (arrêt strict le 28 août 1943)"
      ],
      [
        "Fournisseur principal",
        "C.A. Pocher (et Huber Jordan en milieu de conflit)"
      ],
      [
        "Écusson tricolore",
        "Sur M35, pointe inférieure plus arrondie (« blunter point ») qu'ET"
      ],
      [
        "Indice d'authenticité",
        "Coque NS + décal Pocher intact. Un « Big Foot » sur NS = faux"
      ]
    ],
    "specsEn": [
      [
        "Compatible models",
        "M35, M40, M42 (strict cutoff 28 August 1943)"
      ],
      [
        "Main supplier",
        "C.A. Pocher (and Huber Jordan mid-conflict)"
      ],
      [
        "Tricolour shield",
        "On the M35, a blunter lower point than ET's"
      ],
      [
        "Authenticity clue",
        "NS shell + intact Pocher decal. A \"Big Foot\" on NS = fake"
      ]
    ]
  },
  {
    "id": "annex-a-se",
    "code": "SE / hkp",
    "factory": "Sächsische Emaillier- und Stanzwerke, Lauter",
    "style": "ET-Style (Laque Spidering)",
    "branch": "Heer",
    "assetKey": "etHeerImg",
    "eye": "Design identique à ET (tête parfois plus ramassée), mais forte propension au réseau de fines craquelures (Crazing / Spidering) sur le fond noir.",
    "eyeEn": "A design identical to ET's (head sometimes more compact), but a strong tendency toward a network of fine crazing (Spidering) on the black field.",
    "specs": [
      [
        "Modèles compatibles",
        "M35, M40, M42 (sous code « hkp »)"
      ],
      [
        "Type d'aigle dominant",
        "ET-Style (ailes asymétriques, liseré en relief)"
      ],
      [
        "Spécificité chimique",
        "Oxydation photochimique (Toning) et craquelures naturelles de la laque"
      ],
      [
        "Rareté KM",
        "Quasi aucune production KM sauf quelques M35 (tout M40/M42 SE doré = faux ou Heer jauni)"
      ]
    ],
    "specsEn": [
      [
        "Compatible models",
        "M35, M40, M42 (under the \"hkp\" code)"
      ],
      [
        "Dominant eagle type",
        "ET-Style (asymmetric wings, raised outline)"
      ],
      [
        "Chemical specificity",
        "Photochemical oxidation (Toning) and natural lacquer crazing"
      ],
      [
        "KM rarity",
        "Almost no KM production except a few M35s (any gold M40/M42 SE = fake or yellowed Heer)"
      ]
    ]
  }
];

export const ANNEX_B_LUFTWAFFE = [
  {
    "id": "annex-b-straight",
    "code": "SE (dominant)",
    "factory": "1er Modèle Droop Tail (1935-1937)",
    "style": "Straight Leg (Jambe droite)",
    "branch": "Luftwaffe",
    "assetKey": "luftDroptailImg",
    "eye": "Queue pointant vers le bas et patte gauche de l'aigle (à droite pour l'observateur) descendant de manière parfaitement rectiligne sur la croix.",
    "eyeEn": "A tail pointing downward and the eagle's left leg (on the right for the viewer) descending in a perfectly straight line onto the cross.",
    "specs": [
      [
        "Fabricant associé",
        "Signature spécifique des productions précoces SE (Lauter)"
      ],
      [
        "Modèles compatibles",
        "Transition (M16/M18), M35 très précoces, premiers M38 parachutistes"
      ],
      [
        "Teinte associée",
        "Bleu-Gris (Blaugrau) lisse de parade"
      ],
      [
        "Configuration",
        "Toujours en double insigne (avec tricolore à droite)"
      ]
    ],
    "specsEn": [
      [
        "Associated manufacturer",
        "A specific signature of early SE (Lauter) production"
      ],
      [
        "Compatible models",
        "Transition (M16/M18), very early M35s, first M38 paratrooper helmets"
      ],
      [
        "Associated colour",
        "Smooth parade Blue-Grey (Blaugrau)"
      ],
      [
        "Configuration",
        "Always double decal (with the tricolour on the right)"
      ]
    ]
  },
  {
    "id": "annex-b-snake",
    "code": "ET & Q",
    "factory": "1er Modèle Droop Tail (1935-1937)",
    "style": "Snake Leg (Jambe de serpent)",
    "branch": "Luftwaffe",
    "assetKey": "luftDroptailImg",
    "eye": "Queue tombante et patte gauche ondulant de façon sinueuse ; poudre d'aluminium très présente souvent sous vernis ambré épais.",
    "eyeEn": "A drooping tail and a left leg undulating sinuously; aluminium powder very present, often under a thick amber varnish.",
    "specs": [
      [
        "Fabricants associés",
        "ET (Thale) et Q (Esslingen) — rarissime/absent sur NS"
      ],
      [
        "Modèles compatibles",
        "Transition, M35 précoces (1935-1937), M38 1er type"
      ],
      [
        "Incohérence majeure",
        "Tout Droop Tail sur M40 ou M42 est un anachronisme absolu (faux)"
      ]
    ],
    "specsEn": [
      [
        "Associated manufacturers",
        "ET (Thale) and Q (Esslingen) — extremely rare/absent at NS"
      ],
      [
        "Compatible models",
        "Transition, early M35s (1935-1937), M38 1st type"
      ],
      [
        "Major inconsistency",
        "Any Droop Tail on an M40 or M42 is an absolute anachronism (fake)"
      ]
    ]
  },
  {
    "id": "annex-b-et2",
    "code": "ET / SE / Q",
    "factory": "2nd Modèle Standard (dès 1937)",
    "style": "ET Pattern",
    "branch": "Luftwaffe",
    "assetKey": "luftNSImg",
    "eye": "Queue évasée horizontalement, serres fermement jointives sur la croix gammée, plumage dense et émulsion épaisse résistant aux peintures texturées.",
    "eyeEn": "A horizontally flared tail, claws firmly gripping the swastika, dense plumage, and a thick emulsion that holds up well on textured paint.",
    "specs": [
      [
        "Fabricants associés",
        "ET/ckl, SE/hkp et Q"
      ],
      [
        "Modèles compatibles",
        "M35 tardifs, M40, M42 (jusqu'au 28 août 1943), M38 parachutistes"
      ],
      [
        "Configuration",
        "Double insigne sur M35 ; insigne simple (SD) sur M40/M42"
      ]
    ],
    "specsEn": [
      [
        "Associated manufacturers",
        "ET/ckl, SE/hkp and Q"
      ],
      [
        "Compatible models",
        "Late M35s, M40, M42 (until 28 August 1943), M38 paratrooper helmets"
      ],
      [
        "Configuration",
        "Double decal on the M35; single decal (SD) on the M40/M42"
      ]
    ]
  },
  {
    "id": "annex-b-ns2",
    "code": "NS (exclusif)",
    "factory": "2nd Modèle — Vereinigte Deutsche Nickelwerke, Schwerte",
    "style": "NS Pattern (Hovering Claw)",
    "branch": "Luftwaffe",
    "assetKey": "nsLuftImg",
    "eye": "1) « Hovering Claw » : la serre supérieure flotte sans toucher la croix. 2) « Golden Tone » : vernis jaunissant (jamais un insigne de général). 3) « Curved Back » sur M42.",
    "eyeEn": "1) \"Hovering Claw\": the upper claw floats without touching the cross. 2) \"Golden Tone\": yellowing varnish (never a general's decal). 3) \"Curved Back\" on the M42.",
    "specs": [
      [
        "Fabricant associé",
        "Exclusif à NS (Schwerte)"
      ],
      [
        "Modèles compatibles",
        "M35, M40, M42"
      ],
      [
        "Indice M42",
        "Le dos voûté (Curved Back) prouve une pose humide manuelle d'époque sur peinture rugueuse"
      ]
    ],
    "specsEn": [
      [
        "Associated manufacturer",
        "Exclusive to NS (Schwerte)"
      ],
      [
        "Compatible models",
        "M35, M40, M42"
      ],
      [
        "M42 clue",
        "The arched back (Curved Back) proves a genuine period wet hand application on rough paint"
      ]
    ]
  },
  {
    "id": "annex-b-ef2",
    "code": "EF (Fulda)",
    "factory": "2nd Modèle — Emaillierwerke A.G., Fulda",
    "style": "EF Pattern",
    "branch": "Luftwaffe",
    "assetKey": "luftNSImg",
    "eye": "Tête, crâne et bec nettement plus massifs et charpentés que le modèle ET ; empattement distinct des serres autour de la croix.",
    "eyeEn": "Head, skull and beak markedly more massive and structured than the ET model; a distinct serif on the claws around the cross.",
    "specs": [
      [
        "Fabricant associé",
        "EF (Fulda)"
      ],
      [
        "Modèles compatibles",
        "Principalement observé sur M40 et M42"
      ],
      [
        "Point de vigilance",
        "Phénomène de « silvering » possible sur la peinture M42 très rugueuse d'EF"
      ]
    ],
    "specsEn": [
      [
        "Associated manufacturer",
        "EF (Fulda)"
      ],
      [
        "Compatible models",
        "Mainly observed on M40 and M42"
      ],
      [
        "Point of vigilance",
        "Possible \"silvering\" on EF's very rough M42 paint"
      ]
    ]
  }
];

export const ANNEX_C_SOURCES = {
  "lotWarning": "Un numéro de lot de fonderie (Losnummer) n'est pas un numéro de série individuel : un même lot peut regrouper des tailles et des branches différentes. Une base de lots ne remplace jamais l'inspection physique directe.",
  "lotWarningEn": "A foundry lot number (Losnummer) is not an individual serial number: the same lot can group together different sizes and branches. A lot database never replaces direct physical inspection.",
  "references": [
    "Antonio Salerno & Chiara Colombo (Politecnico di Milano, 2023) — « Infrared inspection of WW2 camouflage German helmets ».",
    "K. Niewiarowicz (2009) — « Germany's Combat Helmets 1933-1945 — A Modern Study », R. James Bender Publishing.",
    "K. Niewiarowicz & A. Lehrman (2016) — « The Helmet Decals of the Third Reich », B&D Publishing.",
    "J. M. Meland & G. Jøntvedt (2015) — « German World War II Helmets & Headgears — Norwegian Collections ».",
    "Kelly Hicks (2005) — « SS-Steel: Parade and Combat Helmets of Germany's 3rd Reich Elites », R. James Bender Publishing."
  ]
};

export const BUYER_CHECKLIST = [
  {
    "id": "pulver",
    "ch": "Ch. 4.2 & 11.1",
    "title": "Scintillement du Pulver d'aluminium",
    "titleEn": "Aluminium Pulver sparkle",
    "desc": "Éclat métallique naturel sous lumière rasante (pas d'encre grise terne ni de trame pixellisée à la loupe x10).",
    "descEn": "A natural metallic shine under raking light (no dull grey ink and no pixelated pattern under 10x magnification)."
  },
  {
    "id": "choc",
    "ch": "Ch. 11.1",
    "title": "Comportement au choc & intégration",
    "titleEn": "Impact behaviour & integration",
    "desc": "Un transfert celluloïd d'époque s'écaille par micro-éclats secs et suit les craquelures (Spidering) ; un faux plastique se recourbe ou se décolle en bloc.",
    "descEn": "A period celluloid transfer flakes off in dry micro-chips and follows the crazing (Spidering); a plastic fake curls or peels off in one block."
  },
  {
    "id": "uv_fil",
    "ch": "Ch. 3.5 & 10.2",
    "title": "Test UV des coutures (365 nm)",
    "titleEn": "UV stitching test (365 nm)",
    "desc": "Les fils de lin/coton (coiffe, jugulaire, housse SS) restent totalement mats ; les fils synthétiques brillent d'un blanc fluorescent.",
    "descEn": "Linen/cotton threads (liner, chinstrap, SS cover) stay completely matte; synthetic threads glow fluorescent white."
  },
  {
    "id": "uv_zapon",
    "ch": "Ch. 12.2",
    "title": "Signature UV du vernis (Zaponlack)",
    "titleEn": "UV signature of the varnish (Zaponlack)",
    "desc": "Le Zaponlack d'époque reste inerte (olive/ambré terne) ; les vernis acryliques ou polyuréthanes modernes « flashent » en bleu/blanc laiteux.",
    "descEn": "Period Zaponlack stays inert (dull olive/amber); modern acrylic or polyurethane varnishes \"flash\" blue/milky white."
  },
  {
    "id": "rivets",
    "ch": "Ch. 3.3",
    "title": "Rivets (Splint Pins) non démontés",
    "titleEn": "Undisturbed rivets (Split Pins)",
    "desc": "Patine identique à la coque, aucun espace sous la tête (l'ongle ne passe pas), pattes pliées nettement sans rayures de pince.",
    "descEn": "Patina identical to the shell, no gap under the head (a fingernail does not fit), legs cleanly folded with no pliers scratches."
  },
  {
    "id": "cuir_tranche",
    "ch": "Ch. 9.4 & 13.3",
    "title": "Test du cuir norvégien / tchèque",
    "titleEn": "Norwegian / Czech leather test",
    "desc": "Aucune teinture rouge-bordeaux sous la surface noire en inspectant discrètement la tranche du cuir.",
    "descEn": "No red-maroon dye under the black surface when discreetly inspecting the leather's edge."
  },
  {
    "id": "chrono",
    "ch": "Ch. 1.5, 3 & 9",
    "title": "Cohérence chronologique complète",
    "titleEn": "Full chronological consistency",
    "desc": "Accord entre modèle de coque, Dome Stamp, cerclage M31 (alu vs acier), jugulaire (alu vs acier, nom en clair vs RBNr) et décals.",
    "descEn": "Agreement between shell model, Dome Stamp, M31 headband (aluminium vs steel), chinstrap (aluminium vs steel, clear name vs RBNr) and decals."
  },
  {
    "id": "camo",
    "ch": "Ch. 13.1 & 13.2",
    "title": "Granulométrie & Ghosting (si camouflé)",
    "titleEn": "Grain & Ghosting (if camouflaged)",
    "desc": "Sable/sciure enrobés dans la peinture (ne s'écaille pas sous l'ongle) ; empreinte de frottement/rouille cohérente sous un grillage.",
    "descEn": "Sand/sawdust embedded within the paint (does not flake under a fingernail); a consistent rubbing/rust imprint under any wire mesh."
  },
  {
    "id": "odeur",
    "ch": "Ch. 11.1",
    "title": "Contrôle olfactif",
    "titleEn": "Smell check",
    "desc": "Absence totale d'odeur de peinture fraîche, solvant, vieillissement chimique ou cirage moderne.",
    "descEn": "No smell whatsoever of fresh paint, solvent, chemical ageing, or modern shoe polish."
  },
  {
    "id": "globale",
    "ch": "Ch. 11.1 & 12.4",
    "title": "Homogénéité globale d'usure",
    "titleEn": "Overall wear consistency",
    "desc": "Pas de contradiction (ex. coque neuve avec cuir en lambeaux, ou couture neuve sur un cuir rongé par le sébum).",
    "descEn": "No contradiction (e.g. a pristine shell with a shredded liner, or new stitching on leather eaten by sebum)."
  }
];

export const EXPERT_QUIZ = [
  {
    "id": "q1",
    "chapter": "Ch. 6.2 & 6.3",
    "assetKey": "etKMImg",
    "question": "Un vendeur propose un casque M40 marqué NS64 avec un aigle doré présenté comme Kriegsmarine. Quel est votre diagnostic immédiat ?",
    "questionEn": "A seller offers an M40 helmet stamped NS64 with a gold eagle presented as Kriegsmarine. What is your immediate diagnosis?",
    "options": [
      "Rarissime commande spéciale de Schwerte pour la Marine",
      "Rejet d'office : NS n'a jamais produit pour la Kriegsmarine (faux ou Heer jauni)",
      "Authentique uniquement si le liseré Ridge est visible",
      "Possible si le casque est peint en Gris Cuirassé d'usine"
    ],
    "optionsEn": [
      "An extremely rare special order from Schwerte for the Navy",
      "Outright rejection: NS never produced for the Kriegsmarine (fake or yellowed Heer)",
      "Authentic only if the Ridge outline is visible",
      "Possible if the helmet is factory-painted Battleship Grey"
    ],
    "correct": 1,
    "explanation": "Selon la matrice industrielle (Ch. 6.2), l'usine NS (Schwerte) n'a JAMAIS reçu de contrat Kriegsmarine. Tout aigle doré sur NS est soit un faux, soit un Heer jauni par oxydation du vernis (Toning).",
    "explanationEn": "Per the industrial matrix (Ch. 6.2), the NS (Schwerte) factory NEVER received a Kriegsmarine contract. Any gold eagle on NS is either a fake or a Heer eagle yellowed by varnish oxidation (Toning)."
  },
  {
    "id": "q2",
    "chapter": "Ch. 4.3 & Annexe A.2",
    "assetKey": "bigfootImg",
    "question": "Quelles sont les signatures caractéristiques de l'aigle Heer « Big Foot » ?",
    "questionEn": "What are the characteristic signatures of the Heer \"Big Foot\" eagle?",
    "options": [
      "Tête plate, ailes pointues et serres massives — exclusif à F.W. Quist (Q)",
      "Ailes très fines, bec recourbé et fort Toning — exclusif à EF (Fulda)",
      "Traits ultra-fins flottants et angle d'aile pointu — fournisseur C.A. Pocher sur NS",
      "Liseré noir en relief (Ridge) et craquelures Spidering — usine SE (Lauter)"
    ],
    "optionsEn": [
      "Flat head, pointed wings and massive claws — exclusive to F.W. Quist (Q)",
      "Very thin wings, curved beak and strong Toning — exclusive to EF (Fulda)",
      "Ultra-fine floating lines and a pointed wing angle — supplier C.A. Pocher on NS",
      "Raised black outline (Ridge) and Spidering crazing — SE (Lauter) factory"
    ],
    "correct": 0,
    "explanation": "L'aigle « Big Foot » (tête aplatie, serres énormes, fort éclat Pulver) est exclusif à l'usine F.W. Quist d'Esslingen (Annexe A.2). Le retrouver sur une coque EF ou NS est une aberration historique.",
    "explanationEn": "The \"Big Foot\" eagle (flattened head, enormous claws, strong Pulver sparkle) is exclusive to F.W. Quist's Esslingen factory (Annex A.2). Finding it on an EF or NS shell is a historical aberration."
  },
  {
    "id": "q3",
    "chapter": "Ch. 5.2 & Annexe B.4",
    "assetKey": "nsLuftImg",
    "question": "Sur un M42 NS Luftwaffe, vous observez une serre supérieure qui ne touche pas la croix gammée et un dos légèrement voûté (« Curved Back »). Que conclure ?",
    "questionEn": "On an M42 NS Luftwaffe helmet, you observe an upper claw that does not touch the swastika and a slightly arched back (\"Curved Back\"). What do you conclude?",
    "options": [
      "Faux moderne mal imprimé et mal posé",
      "Variante or rarissime réservée aux généraux de la Luftwaffe",
      "Signatures authentiques du « NS Pattern » (Hovering Claw + étirement humide sur peinture rugueuse M42)",
      "Aigle 1er type Droop Tail réemployé tardivement"
    ],
    "optionsEn": [
      "A modern fake, poorly printed and poorly applied",
      "An extremely rare gold variant reserved for Luftwaffe generals",
      "Genuine \"NS Pattern\" signatures (Hovering Claw + wet stretching on rough M42 paint)",
      "A 1st-type Droop Tail eagle reused late in the war"
    ],
    "correct": 2,
    "explanation": "La « Hovering Claw » est la signature exclusive de NS (Schwerte), et le « Curved Back » résulte de l'étirement du film de glucose lors de la pose humide d'époque sur la peinture rugueuse M42.",
    "explanationEn": "The \"Hovering Claw\" is NS's (Schwerte's) exclusive signature, and the \"Curved Back\" results from the glucose film stretching during the period's wet application on the rough M42 paint."
  },
  {
    "id": "q4",
    "chapter": "Ch. 7.3",
    "assetKey": "etSSImg",
    "question": "Concernant les « Champagne Runes » observées sur des coques M42 marquées NS ou SE (hkp), quel est le consensus actuel ?",
    "questionEn": "Regarding the \"Champagne Runes\" observed on M42 shells stamped NS or SE (hkp), what is the current consensus?",
    "options": [
      "Contrat secret de fin de guerre livré exclusivement à la Leibstandarte",
      "Hautement suspectes : très probablement des faux appliqués au pochoir après-guerre sur des M42 neutres",
      "Authentiques uniquement si la peinture est vert pomme",
      "Variante officielle de l'imprimeur C.A. Pocher pour 1944"
    ],
    "optionsEn": [
      "A late-war secret contract delivered exclusively to the Leibstandarte",
      "Highly suspect: very likely post-war stencilled fakes applied to neutral M42 shells",
      "Authentic only if the paint is apple green",
      "An official 1944 variant from printer C.A. Pocher"
    ],
    "correct": 1,
    "explanation": "NS et SE/hkp n'ont jamais reçu de contrat d'usine SS. Depuis 2011-2015, les études de lots et microscopiques convergent pour classer les « Champagne Runes » comme des ajouts frauduleux d'après-guerre.",
    "explanationEn": "NS and SE/hkp never received an SS factory contract. Since 2011-2015, lot studies and microscopic examination have converged to classify \"Champagne Runes\" as fraudulent post-war additions."
  },
  {
    "id": "q5",
    "chapter": "Ch. 2 bis.3 & 2 bis.5",
    "assetKey": "m42HeroImg",
    "question": "Laquelle de ces combinaisons constitue une impossibilité industrielle ou chronologique absolue ?",
    "questionEn": "Which of these combinations is an absolute industrial or chronological impossibility?",
    "options": [
      "Un M40 Quist produit en 1944 avec un seul insigne",
      "Un M42 aux bords bruts équipé d'évents rapportés sertis (type M35)",
      "Un M40 SE Police peint en vert moyen lisse autour du lot 7187",
      "Un M40 présentant une micro-déchirure de 1,5 mm au bord de l'évent"
    ],
    "optionsEn": [
      "An M40 Quist produced in 1944 with a single decal",
      "An M42 with raw edges fitted with riveted crimped vents (M35 type)",
      "An M40 SE Police painted smooth medium green around lot 7187",
      "An M40 showing a 1.5 mm micro-tear at the vent's edge"
    ],
    "correct": 1,
    "explanation": "Les évents rapportés (M35) et les bords bruts (M42) n'ont jamais coexisté en usine. En revanche, Quist a produit le M40 jusqu'en 1944/45, SE a produit le lot M40 Police vert lisse, et la micro-déchirure d'évent M40 est une anomalie de presse d'origine.",
    "explanationEn": "Riveted vents (M35) and raw edges (M42) never coexisted at the factory. By contrast, Quist produced the M40 until 1944/45, SE produced the smooth-green M40 Police lot, and the M40 vent micro-tear is a genuine press anomaly."
  },
  {
    "id": "q6",
    "chapter": "Ch. 9.3 & 9.4",
    "assetKey": "m40HeroImg",
    "question": "Une jugulaire porte un code RBNr (0/0390/0204) et une boucle en aluminium datée de 1940. Quel est le problème ?",
    "questionEn": "A chinstrap carries an RBNr code (0/0390/0204) and an aluminium buckle dated 1940. What is the problem?",
    "options": [
      "Aucun, le RBNr a été introduit dès 1938",
      "Double anachronisme : le RBNr apparaît fin 1942 et les boucles alu disparaissent dès 1940",
      "Seule la largeur de 15 mm permet de trancher",
      "C'est une jugulaire réglementaire de parachutiste M38"
    ],
    "optionsEn": [
      "None, the RBNr was introduced as early as 1938",
      "A double anachronism: the RBNr appears in late 1942 and aluminium buckles disappear from 1940",
      "Only the 15 mm width can settle it",
      "It is a regulation M38 paratrooper chinstrap"
    ],
    "correct": 1,
    "explanation": "Le système crypté RBNr (0/XXXX/YYYY) n'est introduit qu'à partir de fin 1942. Avant cette date, les fabricants embossaient leur nom, ville et année en clair.",
    "explanationEn": "The encrypted RBNr system (0/XXXX/YYYY) is only introduced from late 1942. Before that date, manufacturers embossed their name, city and year in clear text."
  },
  {
    "id": "q7",
    "chapter": "Ch. 12.2",
    "assetKey": "etHeerImg",
    "question": "Sous lampe UV (365 nm), comment réagit le vernis cellulosique d'usine (Zaponlack) par rapport à un vernis moderne ?",
    "questionEn": "Under a UV lamp (365 nm), how does the factory cellulose varnish (Zaponlack) react compared to a modern varnish?",
    "options": [
      "Le Zaponlack brille en bleu fluo intense ; le vernis moderne reste noir",
      "Le Zaponlack reste inerte (vert olive/ambré terne) ; les vernis acryliques/polyuréthanes modernes « flashent » en bleu ou blanc laiteux",
      "Aucun vernis ne réagit aux UV 365 nm",
      "Le Zaponlack devient rouge vif au bout de 10 secondes"
    ],
    "optionsEn": [
      "Zaponlack glows intense fluorescent blue; modern varnish stays black",
      "Zaponlack stays inert (dull olive-green/amber); modern acrylic/polyurethane varnishes \"flash\" blue or milky white",
      "No varnish reacts to 365 nm UV",
      "Zaponlack turns bright red after 10 seconds"
    ],
    "correct": 1,
    "explanation": "Le Zaponlack cellulosique d'époque est optiquement inerte sous 365 nm (teinte olive/ambrée terne), ce qui permet de débusquer instantanément les vernis ou retouches synthétiques modernes.",
    "explanationEn": "Period cellulose Zaponlack is optically inert under 365 nm (a dull olive/amber hue), which instantly exposes modern synthetic varnishes or retouches."
  },
  {
    "id": "q8",
    "chapter": "Ch. 13.3 & 9.4",
    "assetKey": "m42HeroImg",
    "question": "Comment démasquer un M42 réutilisé par la Norvège après 1945 puis décapé et « re-nazifié » ?",
    "questionEn": "How do you unmask an M42 reused by Norway after 1945, then stripped and \"re-Nazified\"?",
    "options": [
      "La coque pèse 200 g de moins",
      "Les évents ont été rebouchés à l'étain",
      "Le cuir révèle une teinture rouge-bordeaux (fongicide norvégien) sous la teinture noire en grattant légèrement la tranche",
      "Le numéro de lot est toujours effacé à la meuleuse"
    ],
    "optionsEn": [
      "The shell weighs 200 g less",
      "The vents have been plugged with tin",
      "Lightly scratching the leather's edge reveals a red-maroon dye (Norwegian fungicide) under the black dye",
      "The lot number is always ground off"
    ],
    "correct": 2,
    "explanation": "L'armée norvégienne (et les pompiers tchèques) traitaient les vieux cuirs allemands avec un conservateur teintant le cuir en rouge-bordeaux. Les faussaires les reteignent en noir, mais le rouge trahit la supercherie sur la tranche.",
    "explanationEn": "The Norwegian army (and Czech firemen) treated old German leather with a preservative that dyed it red-maroon. Forgers redye it black, but the red gives away the deception on the edge."
  },
  {
    "id": "q9",
    "chapter": "Ch. 8.1 & 8.2",
    "assetKey": "nsPolizeiImg",
    "question": "Un casque est présenté comme « casque du Sicherheitsdienst (SD) » avec un écusson noir portant les lettres « SD » en décalcomanie. Quel est votre diagnostic ?",
    "questionEn": "A helmet is presented as a \"Sicherheitsdienst (SD) helmet\" with a black shield decal bearing the letters \"SD\". What is your diagnosis?",
    "options": [
      "Pièce authentique : le SD disposait d'un insigne de casque qui lui était propre",
      "Fabrication d'après-guerre (« fantasy decal ») : le SD n'a jamais eu de décalcomanie de casque qui lui soit propre",
      "Authentique uniquement si posé sur une coque NS",
      "Variante rare réservée aux officiers du SD en Russie"
    ],
    "optionsEn": [
      "A genuine piece: the SD had its own dedicated helmet decal",
      "A post-war fabrication (\"fantasy decal\"): the SD never had a decal specific to it",
      "Genuine only if applied to an NS shell",
      "A rare variant reserved for SD officers in Russia"
    ],
    "correct": 1,
    "explanation": "Le SD et la Sicherheitspolizei n'ont jamais eu d'insigne de casque propre : sur le terrain, leur personnel portait des casques SS standard, des casques de Police, ou des coques neutres. La seule façon fiable d'authentifier un « casque SD » est une identification nominative (nom/unité dans la nuquière) associée à un décal SS ou Police parfaitement standard — jamais un motif décoratif prétendument exclusif. Les « Reversed Decals » (runes à gauche, Parti à droite) sont réelles et documentées, mais leur attribution spécifique au SD reste une convention plausible, non formellement démontrée.",
    "explanationEn": "The SD and the Sicherheitspolizei never had their own helmet decal: in the field, their personnel wore standard SS helmets, Police helmets, or neutral shells. The only reliable way to authenticate an \"SD helmet\" is nominative identification (name/unit in the neck guard) paired with a perfectly standard SS or Police decal — never a supposedly exclusive decorative motif. \"Reversed Decals\" (runes on the left, Party on the right) are real and documented, but their specific attribution to the SD remains a plausible, not formally proven, convention."
  },
  {
    "id": "q10",
    "chapter": "Ch. 14",
    "assetKey": "m35HeroImg",
    "question": "Dans l'étude du Politecnico di Milano (2023) par thermographie infrarouge pulsée (3-5 µm), quelle est la principale limite identifiée ?",
    "questionEn": "In the Politecnico di Milano study (2023) on pulsed infrared thermography (3-5 µm), what is the main limit identified?",
    "options": [
      "La méthode détruit la peinture d'origine",
      "Elle ne fonctionne pas sur les casques M35",
      "Un camouflage épais chargé de sable, sciure ou copeaux de bois (woodchip) peut masquer complètement le décal même en IR",
      "Elle ne détecte que les insignes de la Luftwaffe"
    ],
    "optionsEn": [
      "The method destroys the original paint",
      "It does not work on M35 helmets",
      "Thick camouflage loaded with sand, sawdust or wood chips can completely mask the decal even under IR",
      "It only detects Luftwaffe decals"
    ],
    "correct": 2,
    "explanation": "Bien que très efficace sur les peintures camouflées lisses ou fines (comme le gris « bord de mer » ou le DAK), la thermographie IR pulsée est bloquée par les textures épaisses chargées en copeaux de bois, sable ou sciure.",
    "explanationEn": "Although very effective on smooth or thin camouflage paint (such as \"shipboard grey\" or DAK), pulsed IR thermography is blocked by thick textures loaded with wood chips, sand or sawdust."
  }
];

export function decodeRBNr(rawCode, yearInput = "") {
  const cleaned = String(rawCode || "").trim().replace(/\s+/g, "");
  if (!cleaned) return null;
  const match = cleaned.match(/^(\d)\/(\d{4})\/(\d{4})$/);
  if (!match) {
    return {
      valid: false,
      severity: "warning",
      title: "Format RBNr non standard",
      message:
        "Le format réglementaire introduit fin 1942 est 0/XXXX/YYYY (ex. 0/0390/0204). Vérifiez la frappe ou la présence éventuelle d'un marquage en clair antérieur à fin 1942.",
    };
  }
  const [, sector, bezirk, factory] = match;
  const parsedYear = parseInt(yearInput, 10);
  const anachronism = !Number.isNaN(parsedYear) && parsedYear > 0 && parsedYear < 1942;

  if (anachronism) {
    return {
      valid: false,
      severity: "error",
      sector,
      bezirk,
      factory,
      title: "Anachronisme majeur (Ch. 9.3)",
      message: `Un code RBNr (${cleaned}) associé à l'année ${parsedYear} est un faux absolu : le cryptage RBNr n'a été introduit qu'à partir de fin 1942.`,
    };
  }

  return {
    valid: true,
    severity: sector === "0" ? "success" : "warning",
    sector,
    bezirk,
    factory,
    title:
      sector === "0"
        ? "Format RBNr cohérent (fin 1942 – 1945)"
        : "Format RBNr reconnu (secteur hors cuir/textile)",
    message:
      sector === "0"
        ? `Secteur « 0 » (cuir / textile), code régional Bezirk « ${bezirk} », numéro d'usine « ${factory} ». Cohérent avec une jugulaire ou housse de fin 1942 à 1945 (boucle acier, cuir de porc / Pressstoff / toile web).`
        : `Secteur « ${sector} », Bezirk « ${bezirk} », usine « ${factory} ». Pour les jugulaires et textiles militaires, le premier chiffre attendu est « 0 » (Ch. 9.3).`,
  };
}

export function evaluateToningVsKM({ manufacturer, model, silverSpecs, ridgeOrStyle, uvGlow }) {
  const mkr = String(manufacturer || "").toUpperCase();
  const mdl = String(model || "").toUpperCase();

  if (mkr === "NS") {
    return {
      severity: "error",
      verdict: "Exclu comme Kriegsmarine (Heer jauni ou faux)",
      detail:
        "Ch. 6.2 : l'usine NS (Schwerte) n'a jamais reçu de contrat Kriegsmarine. Tout aigle doré sur NS est un Heer jauni par le vernis ou une contrefaçon.",
    };
  }
  if ((mkr === "SE" || mkr === "HKP") && (mdl === "M40" || mdl === "M42")) {
    return {
      severity: "error",
      verdict: "Exclu comme Kriegsmarine sur SE M40/M42",
      detail:
        "Ch. 6.2 & Annexe A.5 : SE n'a produit pour la Kriegsmarine que sur quelques rares lots M35. Tout M40/M42 SE/hkp doré est un Heer jauni ou un faux.",
    };
  }
  if (mkr === "Q" && ridgeOrStyle === "bigfoot") {
    return {
      severity: "error",
      verdict: "Faux ou Heer Quist jauni",
      detail:
        "Ch. 6.2 : Quist n'a jamais produit de « Big Foot » doré pour la Kriegsmarine (uniquement le style ET sur de rares M40).",
    };
  }
  if (silverSpecs === "yes") {
    return {
      severity: "warning",
      verdict: "Aigle Heer jauni par le vernis (Toning)",
      detail:
        "Ch. 6.3 (Protocole x20) : la réapparition de paillettes argentées (« grains de poivre ») sous l'usure prouve une base argentée Heer recouverte d'un vernis oxydé.",
    };
  }
  if (uvGlow === "yes") {
    return {
      severity: "error",
      verdict: "Vernis moderne suspect (Test UV 365 nm)",
      detail:
        "Ch. 12.2 : un flash bleu ou blanc laiteux sous 365 nm indique un vernis acrylique ou polyuréthane moderne (le Zaponlack d'époque reste terne/olive).",
    };
  }
  return {
    severity: "success",
    verdict: "Profil compatible Kriegsmarine authentique (à confirmer physiquement)",
    detail:
      "Ch. 6.1–6.5 : combinaison usine/modèle documentée, or homogène sans réapparition d'argent à x20 et vernis inerte sous UV. Complétez par la vérification du lot et du liseré (Ridge sur ET/SE/Q, Thin Wing sur EF).",
  };
}

export function getEncyclopediaAlerts({
  manufacturer = "",
  branch = "",
  model = "",
  lotNumber = "",
  linerType = "",
  decals = "",
} = {}) {
  const mkr = String(manufacturer || "").toUpperCase().trim();
  const br = String(branch || "").trim();
  const mdl = String(model || "").toUpperCase().trim();
  const lotNum = parseInt(String(lotNumber || "").replace(/[^0-9]/g, ""), 10);
  const alerts = [];

  if (br === "Kriegsmarine") {
    if (mkr === "NS") {
      alerts.push({
        severity: "error",
        ref: "Ch. 6.2",
        title: "Exclusion Kriegsmarine sur NS (Schwerte)",
        text: "L'usine NS n'a jamais reçu de contrat Kriegsmarine. Tout aigle doré sur NS est un faux ou un Heer jauni par le vernis (Toning).",
      });
    } else if ((mkr === "SE" || mkr === "HKP") && (mdl.includes("M40") || mdl.includes("M42"))) {
      alerts.push({
        severity: "error",
        ref: "Ch. 6.2 & Annexe A.5",
        title: "SE / hkp Kriegsmarine limité au M35",
        text: "SE n'a livré pour la Kriegsmarine que quelques rares lots de M35. Tout M40/M42 SE/hkp doré est statistiquement un faux ou un Heer jauni.",
      });
    } else if (mkr === "Q") {
      alerts.push({
        severity: "warning",
        ref: "Ch. 6.2",
        title: "Quist Kriegsmarine : M40 uniquement (style ET)",
        text: "Production navale rare sur M40 uniquement avec un aigle de style ET (liseré Ridge). Rejeter systématiquement tout « Big Foot » doré.",
      });
    } else if (mkr === "EF") {
      alerts.push({
        severity: "warning",
        ref: "Ch. 6.1 & 6.3",
        title: "Vigilance Toning sur EF (Fulda)",
        text: "EF utilisait le style Huber Jordan (« Thin Wing », sans liseré). Vérifiez à la loupe x20 l'absence de « grains de poivre » argentés sous l'usure (piège du Heer jauni).",
      });
    }
  }

  if (br === "Waffen-SS") {
    if (mkr === "NS" || mkr === "SE" || mkr === "HKP") {
      alerts.push({
        severity: "error",
        ref: "Ch. 7.3",
        title: "Alerte « Champagne Runes » — Aucun contrat usine SS",
        text: `L'usine ${mkr} n'a jamais reçu de contrat pour équiper la SS en usine (seule exception documentée : pose terrain de runes Pocher). Traiter tout M42 ${mkr} SS comme hautement suspect.`,
      });
    } else if (mkr === "Q" && mdl.includes("M42")) {
      alerts.push({
        severity: "error",
        ref: "Ch. 2 & 7.3",
        title: "Incohérence Quist M42 SS",
        text: "Les runes Quist sont exclusives aux M35 et M40. Les rarissimes M42 Quist (codes qvl/bvl) sortaient totalement neutres (« No Decal »).",
      });
    } else if (mkr === "EF") {
      alerts.push({
        severity: "info",
        ref: "Ch. 7.3",
        title: "Signature runes EF (Fulda)",
        text: "Second grand fournisseur SS (notamment M42) : recherchez le point de cassure géométrique net (« break ») sur l'éclair et placez les runes à DROITE (règle d'inversion SS).",
      });
    }
  }

  if (mkr === "Q" && mdl.includes("M42")) {
    alerts.push({
      severity: "warning",
      ref: "Ch. 2 & 2 bis.4",
      title: "Cas particulier : M42 Quist (qvl / bvl)",
      text: "Quist a refusé le passage au M42 et produit des M40 jusqu'en 1944-45. Ses rarissimes M42 portent souvent les codes satellites « qvl » ou « bvl » et sont livrés neutres (No Decal).",
    });
  }

  if ((mkr === "SE" || mkr === "HKP") && br === "Polizei") {
    const near7187 = !Number.isNaN(lotNum) && Math.abs(lotNum - 7187) <= 300;
    alerts.push({
      severity: "info",
      ref: "Ch. 8.1",
      title: near7187
        ? "Lot proche de l'anomalie documentée SE 7187"
        : "Exception SE M40 Police « Vert Lisse »",
      text: "L'usine SE a produit un lot spécifique de M40 Police (autour du lot 7187) en vert moyen lisse (Smooth Medium Green), conservant le double insigne réglementaire Polizei.",
    });
  }

  if (mkr === "NS" && br === "Luftwaffe") {
    alerts.push({
      severity: "info",
      ref: "Ch. 5.2 & Annexe B.4",
      title: "Signatures exclusives NS Luftwaffe",
      text: "Recherchez la serre flottante (« Hovering Claw »), le jaunissement naturel « Golden Tone » (jamais une variante de général) et, sur M42, le dos voûté (« Curved Back »).",
    });
  }

  if (mkr === "EF" && br === "Heer") {
    alerts.push({
      severity: "info",
      ref: "Ch. 4.3 & Annexe A.3",
      title: "Aigle EF Huber Jordan (« Thin Wing »)",
      text: "Ailes étroites, serre gauche fine, sans liseré Ridge. Le vernis EF jaunit fortement aux UV (Toning) : ne pas le confondre avec un Kriegsmarine.",
    });
  }

  if (linerType === "alu_early" && (mdl.includes("M40") || mdl.includes("M42"))) {
    alerts.push({
      severity: "error",
      ref: "Ch. 3.1 & 2 bis.6",
      title: "Anachronisme de cerclage M31",
      text: `Un cerclage en aluminium non renforcé (1935–début 1938) monté dans une coque ${mdl} est statistiquement un remontage composite (« parts helmet »).`,
    });
  }
  if (linerType === "steel_zinc" && mdl.includes("M35")) {
    alerts.push({
      severity: "warning",
      ref: "Ch. 3.1",
      title: "Cerclage acier zingué sur M35",
      text: "Possible uniquement sur un M35 reconditionné (reissue) à partir de 1940. Vérifiez la cohérence des rivets et de la repeinture texturée.",
    });
  }

  if (mdl.includes("M42") && String(decals).toLowerCase().includes("double") && br !== "Polizei") {
    alerts.push({
      severity: "error",
      ref: "Ch. 2 bis.5",
      title: "Double insigne impossible sur M42 (hors Police)",
      text: "Le Zweiemblem Wehrmacht disparaît en mars 1940 (Ordre HM 40), bien avant l'apparition du M42. Seule la Polizei a conservé le double insigne sur M42.",
    });
  }

  return alerts;
}
