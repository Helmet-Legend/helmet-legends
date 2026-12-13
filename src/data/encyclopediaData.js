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
    "tldr": [
      "Adoption officielle : 25 juin 1935 (conception Pr F. Schwerd + usine ET Thale).",
      "Bordure roulée (Bördelung) de ~5 mm repliée à chaud (250 °C) puis à froid.",
      "Évents rapportés (œillets creux sertis) : ligne de séparation visible à la loupe x10.",
      "Peinture cuite au four, lisse et satinée, livrée en double insigne (Zweiemblem).",
      "Point de contrôle ultime : le Dome Stamp (Beschaffungsamt) au fond de la voûte."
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
    }
  },
  {
    "id": "ch2",
    "number": "Chapitre 2",
    "category": "coques",
    "title": "Cartographie détaillée des cinq usines historiques",
    "titleEn": "Mapping the Five Historical Factories",
    "summary": "ET/ckl (Thale), Q (Esslingen), SE/hkp (Lauter), NS (Schwerte) et EF (Fulda) : signatures morphologiques, profils des évents (bushings), codes satellites et histoire post-1945.",
    "tldr": [
      "ET / ckl (Thale) : concepteur du M35, transition visière/jupe très fluide, évent M40 plat.",
      "Q (Quist, Esslingen) : acier dense/lourd, profil évasé, évents M40 proéminents (« donuts »), a refusé le M42 jusqu'en 1944/45.",
      "SE / hkp (Lauter) : proche d'ET, vernis maîtrisés, évent M40 en « petit volcan net ».",
      "NS (Schwerte) : visière plus tombante/pointue, arrière vertical, bushings M35 très plats.",
      "EF (Fulda) : fréquent en petites tailles (60), peinture M42 très rugueuse (« papier de verre »)."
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
    }
  },
  {
    "id": "ch2bis",
    "number": "Chapitre 2 bis",
    "category": "coques",
    "title": "Synthèse comparative : M35, M40 et M42",
    "titleEn": "Comparative Matrix: M35, M40 & M42",
    "summary": "Trois étapes d'un même objet façonnées par l'économie de guerre : bordure, évents, texture de peinture, chronologie des décalcomanies, cerclages et pièges propres aux M40/M42.",
    "tldr": [
      "M35 : bord roulé (5 mm) + évent rapporté serti + peinture lisse + double insigne.",
      "M40 : bord roulé (5 mm) + évent embouti dans la masse + peinture texturée + insigne simple (après mars 1940).",
      "M42 : bord brut non replié + évent embouti + peinture texturée + neutre d'usine dès le 28 août 1943.",
      "Impossibilités absolues : évent rapporté sur M42 ; double insigne (Zweiemblem) sur M42."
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
    }
  },
  {
    "id": "ch3",
    "number": "Chapitre 3",
    "category": "equipement",
    "title": "Intérieurs, rivets, système M31 & casques M34",
    "titleEn": "Liners, Split Pins, M31 System & M34",
    "summary": "Chronologie des cerclages M31, examen des rivets (Splint Pins), couture en zigzag, fabricants de cerclages, spécificités M34 Police/Feuerschutzpolizei et test UV.",
    "tldr": [
      "1935–début 1938 : cerclage alu non renforcé ; 1938–1940 : alu renforcé ; 1940+ : acier zingué.",
      "Rivets « untouched » : patine identique à la coque, zéro jeu sous la tête, pliage mécanique net sans marques de pince.",
      "Couture du cuir : zigzag serré en fil de lin (ne fond pas à la flamme, reste mat sous UV).",
      "M34 Feuerschutzpolizei : aérations en « poivrière » (7 ou 9 trous), peinture noire d'usine, cimier alu (4 trous si retiré) et ergots de protège-nuque."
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
    }
  },
  {
    "id": "ch4",
    "number": "Chapitre 4",
    "category": "insignes",
    "title": "La Heer : l'aigle de l'armée de terre",
    "titleEn": "Heer: The Army Eagle",
    "summary": "Chronologie réglementaire (1934–1943), chimie du Pulver d'aluminium, vernis d'usine et matrice graphique des 5 fabricants (ET-Style, Big Foot, Pocher, Thin Wing, SE Spidering).",
    "tldr": [
      "Mars 1934–1940 : Double insigne ; 21 mars 1940 (HM 40) : suppression du tricolore ; 10 oct. 1943 : suppression totale.",
      "Secret du Pulver : véritable poudre d'aluminium (scintillement naturel + patine « champagne »), jamais d'encre grise terne.",
      "ET/SE : liseré noir en relief (Ridge) + « The Dot » sur la serre droite ; craquelures (Spidering) typiques chez SE.",
      "Q : « Big Foot » (tête plate, serres massives) ; NS : Pocher (traits fins, aile gauche pointue) ; EF : Huber Jordan « Thin Wing » (fort Toning jaune)."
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
    }
  },
  {
    "id": "ch5",
    "number": "Chapitre 5",
    "category": "insignes",
    "title": "La Luftwaffe : l'aigle en vol",
    "titleEn": "Luftwaffe: The Flying Eagle",
    "summary": "1er modèle Droop Tail (Straight Leg vs Snake Leg, 1935-1937), 2nd modèle (ET, NS Hovering Claw & Curved Back, EF) et spécificités des parachutistes Fallschirmjäger M38.",
    "tldr": [
      "1er type Droop Tail (1935-1937) : Straight Leg (SE) vs Snake Leg (ET/Quist). Toujours en double insigne sur M35 précoce/M38.",
      "2nd type (1937+) : queue évasée horizontale — standard ET/SE/Q.",
      "NS Pattern : serre supérieure flottante (« Hovering Claw »), fort jaunissement « Golden Tone » et dos voûté (« Curved Back ») sur M42.",
      "EF Pattern (M40/M42) : tête et bec plus massifs, vigilance sur le « silvering » des peintures très rugueuses."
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
    }
  },
  {
    "id": "ch6",
    "number": "Chapitre 6",
    "category": "insignes",
    "title": "La Kriegsmarine : l'or de la flotte",
    "titleEn": "Kriegsmarine: Gold of the Fleet",
    "summary": "Archétypes ET (liseré Ridge) et HJ&K (Thin Wing), matrice d'exclusion industrielle, protocole microscope x20 contre le Toning et vérité sur la peinture navale.",
    "tldr": [
      "Deux archétypes : ET (or profond homogène + liseré noir Ridge) et HJ&K sur EF (aile fine Thin Wing, sans Ridge).",
      "Exclusion industrielle : AUCUNE production KM chez NS ; SE uniquement sur M35 ; Quist rare sur M40 (jamais en Big Foot doré).",
      "Protocole x20 : un vrai KM reste doré dans la masse ; un Heer jauni montre des « grains de poivre » argentés sous l'usure.",
      "Peinture d'usine identique à la Heer (Feldgrau) ; le « Gris Cuirassé » est une repeinture tactique de bord."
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
    }
  },
  {
    "id": "ch7",
    "number": "Chapitre 7",
    "category": "insignes",
    "title": "La Schutzstaffel (SS) : l'énigme des runes",
    "titleEn": "Schutzstaffel (SS): The Rune Enigma",
    "summary": "Allgemeine-SS (1933-1935), standardisation (Pocher vs 2nd type), règle d'inversion, matrice industrielle (ET, EF, Q uniquement), dossier Champagne Runes et variantes rares.",
    "tldr": [
      "Placement standard : Runes à DROITE, écusson du Parti à GAUCHE (inverse de la Wehrmacht).",
      "1er modèle (C.A. Pocher) : aluminium finement grenelé, vernis Ducolux ; 2nd modèle (1937+) : runes plus massives (« blocky »).",
      "Usines autorisées : ET (principal), EF (cassure géométrique « break » sur l'éclair) et Q (massif, M35/M40 uniquement).",
      "NS et SE/hkp : AUCUN contrat usine SS. Les « Champagne Runes » sur M42 NS/SE sont aujourd'hui considérées comme hautement suspectes / fausses."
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
    }
  },
  {
    "id": "ch8",
    "number": "Chapitre 8",
    "category": "insignes",
    "title": "Police, SD et formations spécialisées",
    "titleEn": "Police, SD & Specialized Formations",
    "summary": "Polizei (double insigne maintenu toute la guerre, Borderless vs Bordered, anomalie SE M40 vert lisse lot 7187), SD Reversed Decals, Luftschutz, RLB, RAD et Bahnschutz.",
    "tldr": [
      "Polizei : double insigne (aigle à gauche, Parti à droite) conservé sur M35, M40 ET M42.",
      "Borderless (précoce ET/Q/NS — serres très nettes chez NS) vs Bordered (liseré argenté, standard SE/EF).",
      "Exception SE M40 (autour du lot 7187) : peinture vert moyen lisse (Smooth Medium Green) authentique.",
      "SD : Reversed Decals (runes à gauche, Parti à droite) par alignement sur le règlement policier."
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
    }
  },
  {
    "id": "ch9",
    "number": "Chapitre 9",
    "category": "equipement",
    "title": "Analyse forensique avancée des jugulaires (Kinnriemen)",
    "titleEn": "Forensic Analysis of Chinstraps",
    "summary": "Dimensions réglementaires (435 mm / 110 mm / 15 mm / 13 trous), évolution cuir & boucles, cryptage RBNr dès fin 1942, Pressstoff/toile web et pièges (Humpback, Norvège).",
    "tldr": [
      "Dimensions strictes : sangle longue ~435 mm (13 trous espacés de 15 mm), largeur 15 mm (copies souvent en 14 ou 16 mm), segment court ~110 mm.",
      "1935-40 : vachette + alu ; 1940-43 : vachette + acier peint/zingué ; 1943-45 : cuir de porc (3 follicules en triangle) + acier phosphaté/ardillon fin.",
      "Traçabilité : nom/ville/année en clair avant fin 1942, puis code crypté RBNr (0/XXXX/YYYY).",
      "Pièges : copie tchèque « Humpback » (bosse sur la boucle), ardillon flottant asiatique, cuir norvégien teint rouge-bordeaux sous le noir."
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
    }
  },
  {
    "id": "ch10",
    "number": "Chapitre 10",
    "category": "equipement",
    "title": "Couvre-casques, camouflages textiles & M38",
    "titleEn": "Helmet Covers, Textile Camo & M38",
    "summary": "Housses Wehrmacht (Zeltbahn Splittermuster 31, modèle réglementaire 42-43), housses Waffen-SS à crochets ressorts (1er & 2nd type) et architecture des parachutistes M38.",
    "tldr": [
      "Wehrmacht : moyens de fortune (Zeltbahn Splittermuster 31, chambres à air, draps blancs), puis housse réglementaire réversible à cordon (1942-43).",
      "Waffen-SS : 3 crochets métalliques sur ressorts, motifs réversibles Printemps/Automne.",
      "SS 1er type (M37/M40) : Platanenmuster, Palmenmuster ; 2nd type (M42 à passants) : Eichenlaubmuster, Erbsenmuster.",
      "Fallschirmjäger M38 : coque sans bords larges, boulons d'aération, mousse jaune (précoce) puis noire (tardive), jugulaire 4 points."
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
    }
  },
  {
    "id": "ch11",
    "number": "Chapitre 11",
    "category": "forensique",
    "title": "Guide d'achat et traque des faux (Judging Originality)",
    "titleEn": "Buyer's Guide & Fake Detection",
    "summary": "Checklist opérationnelle de terrain avant acquisition : scintillement Pulver, comportement au choc, test UV/odeur et convergence obligatoire de faisceaux d'indices.",
    "tldr": [
      "Scintillement solaire : poudre d'aluminium (Pulver) brillante vs faux plastiques ternes.",
      "Comportement au choc : celluloïd d'époque s'écaille sec ; faux moderne se recourbe ou se décolle en bloc.",
      "Odeur & UV : zéro solvant/peinture fraîche ; fils de lin mats sous lampe noire.",
      "Convergence : jamais d'authentification sur un critère unique — croiser coque, décal, intérieur, jugulaire et lot."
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
    }
  },
  {
    "id": "ch12",
    "number": "Chapitre 12",
    "category": "forensique",
    "title": "Investigation forensique de pointe",
    "titleEn": "Advanced Forensic Investigation",
    "summary": "Lecture thermique des M34 pompiers, chimie médico-légale (sébum, corrosion galvanique, Zaponlack UV 365 nm), anomalies de fonderie (Fehlprägungen) et logistique SS-BW / RBNr.",
    "tldr": [
      "M34 Feuerschutzpolizei : laque d'époque cloquée/friable au feu (vs peinture moderne qui fond/noircit) et protège-nuque « cartonné » par les cycles eau/chaleur.",
      "Chimie : l'acidité du sébum ronge le fil de lin en 80 ans ; la sueur crée une poudre blanche galvanique entre rivets et cerclage acier (M40).",
      "Zaponlack UV (365 nm) : inerte (vert olive/ambré terne) vs vernis acryliques/polyuréthanes modernes qui « flashent » bleu/blanc.",
      "Anomalies de fonderie (Fehlprägungen) : déchirure d'évent M40 (1-2 mm), double frappe, oubli de lettre, asymétrie M42 = fortes preuves d'origine."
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
    }
  },
  {
    "id": "ch13",
    "number": "Chapitre 13",
    "category": "forensique",
    "title": "Faux camouflages de terrain & reconditionnés d'après-guerre",
    "titleEn": "Fake Field Camo & Post-War Reissues",
    "summary": "Granulométrie Rauh-Tarnung, camouflage hivernal (Wintertarnung), preuve par le « Ghosting » des grillages et détection des coques norvégiennes et tchécoslovaques re-nazifiées.",
    "tldr": [
      "Rauh-Tarnung : grains de sable/sciure enrobés DANS l'épaisseur de la peinture (un sable saupoudré en surface s'écaille sous l'ongle).",
      "Wintertarnung : blanc d'Espagne sec et crayeux, usure naturelle sur le dôme et les arêtes d'évents révélant le Feldgrau dessous.",
      "Ghosting des grillages : un vrai grillage laisse une empreinte d'oxydation/frottement sur la peinture. Grillage rouillé sur peinture intacte = ajout moderne.",
      "Norvège & Tchécoslovaquie : coques M42 décapées et re-nazifiées — la faille est le cuir teint en rouge-bordeaux sous le noir."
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
    }
  },
  {
    "id": "ch14",
    "number": "Chapitre 14",
    "category": "forensique",
    "title": "La thermographie infrarouge : frontière scientifique",
    "titleEn": "Infrared Thermography: Scientific Frontier",
    "summary": "Travaux du Politecnico di Milano (Salerno & Colombo, 2023) : thermographie infrarouge pulsée (bande 3-5 µm) pour révéler les décalcomanies cachées sous camouflage, cas d'étude et limites.",
    "tldr": [
      "Principe : flash thermique bref + caméra IR (bande 3-5 µm) mesurant la dissipation de chaleur pour révéler les décals sous peinture.",
      "Heer vs Kriegsmarine sous peinture : le procédé multicouche naval (marche « step » + fine couche conductrice) génère un contraste thermique distinct.",
      "Cas d'étude : M40 SE66 « gris marine » révélé Luftwaffe 2nd type ; M35 ET64 DAK révélé Luftwaffe ; M40 ET64 au mortier confirmé Luftwaffe.",
      "Limite : les camouflages épais chargés de sable, sciure ou copeaux de bois (woodchip) peuvent masquer le décal même en thermographie."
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
    ]
  }
];

export const ANNEX_C_SOURCES = {
  "lotWarning": "Un numéro de lot de fonderie (Losnummer) n'est pas un numéro de série individuel : un même lot peut regrouper des tailles et des branches différentes. Une base de lots ne remplace jamais l'inspection physique directe.",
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
    "desc": "Éclat métallique naturel sous lumière rasante (pas d'encre grise terne ni de trame pixellisée à la loupe x10)."
  },
  {
    "id": "choc",
    "ch": "Ch. 11.1",
    "title": "Comportement au choc & intégration",
    "desc": "Un transfert celluloïd d'époque s'écaille par micro-éclats secs et suit les craquelures (Spidering) ; un faux plastique se recourbe ou se décolle en bloc."
  },
  {
    "id": "uv_fil",
    "ch": "Ch. 3.5 & 10.2",
    "title": "Test UV des coutures (365 nm)",
    "desc": "Les fils de lin/coton (coiffe, jugulaire, housse SS) restent totalement mats ; les fils synthétiques brillent d'un blanc fluorescent."
  },
  {
    "id": "uv_zapon",
    "ch": "Ch. 12.2",
    "title": "Signature UV du vernis (Zaponlack)",
    "desc": "Le Zaponlack d'époque reste inerte (olive/ambré terne) ; les vernis acryliques ou polyuréthanes modernes « flashent » en bleu/blanc laiteux."
  },
  {
    "id": "rivets",
    "ch": "Ch. 3.3",
    "title": "Rivets (Splint Pins) non démontés",
    "desc": "Patine identique à la coque, aucun espace sous la tête (l'ongle ne passe pas), pattes pliées nettement sans rayures de pince."
  },
  {
    "id": "cuir_tranche",
    "ch": "Ch. 9.4 & 13.3",
    "title": "Test du cuir norvégien / tchèque",
    "desc": "Aucune teinture rouge-bordeaux sous la surface noire en inspectant discrètement la tranche du cuir."
  },
  {
    "id": "chrono",
    "ch": "Ch. 1.5, 3 & 9",
    "title": "Cohérence chronologique complète",
    "desc": "Accord entre modèle de coque, Dome Stamp, cerclage M31 (alu vs acier), jugulaire (alu vs acier, nom en clair vs RBNr) et décals."
  },
  {
    "id": "camo",
    "ch": "Ch. 13.1 & 13.2",
    "title": "Granulométrie & Ghosting (si camouflé)",
    "desc": "Sable/sciure enrobés dans la peinture (ne s'écaille pas sous l'ongle) ; empreinte de frottement/rouille cohérente sous un grillage."
  },
  {
    "id": "odeur",
    "ch": "Ch. 11.1",
    "title": "Contrôle olfactif",
    "desc": "Absence totale d'odeur de peinture fraîche, solvant, vieillissement chimique ou cirage moderne."
  },
  {
    "id": "globale",
    "ch": "Ch. 11.1 & 12.4",
    "title": "Homogénéité globale d'usure",
    "desc": "Pas de contradiction (ex. coque neuve avec cuir en lambeaux, ou couture neuve sur un cuir rongé par le sébum)."
  }
];

export const EXPERT_QUIZ = [
  {
    "id": "q1",
    "chapter": "Ch. 6.2 & 6.3",
    "assetKey": "etKMImg",
    "question": "Un vendeur propose un casque M40 marqué NS64 avec un aigle doré présenté comme Kriegsmarine. Quel est votre diagnostic immédiat ?",
    "options": [
      "Rarissime commande spéciale de Schwerte pour la Marine",
      "Rejet d'office : NS n'a jamais produit pour la Kriegsmarine (faux ou Heer jauni)",
      "Authentique uniquement si le liseré Ridge est visible",
      "Possible si le casque est peint en Gris Cuirassé d'usine"
    ],
    "correct": 1,
    "explanation": "Selon la matrice industrielle (Ch. 6.2), l'usine NS (Schwerte) n'a JAMAIS reçu de contrat Kriegsmarine. Tout aigle doré sur NS est soit un faux, soit un Heer jauni par oxydation du vernis (Toning)."
  },
  {
    "id": "q2",
    "chapter": "Ch. 4.3 & Annexe A.2",
    "assetKey": "bigfootImg",
    "question": "Quelles sont les signatures caractéristiques de l'aigle Heer « Big Foot » ?",
    "options": [
      "Tête plate, ailes pointues et serres massives — exclusif à F.W. Quist (Q)",
      "Ailes très fines, bec recourbé et fort Toning — exclusif à EF (Fulda)",
      "Traits ultra-fins flottants et angle d'aile pointu — fournisseur C.A. Pocher sur NS",
      "Liseré noir en relief (Ridge) et craquelures Spidering — usine SE (Lauter)"
    ],
    "correct": 0,
    "explanation": "L'aigle « Big Foot » (tête aplatie, serres énormes, fort éclat Pulver) est exclusif à l'usine F.W. Quist d'Esslingen (Annexe A.2). Le retrouver sur une coque EF ou NS est une aberration historique."
  },
  {
    "id": "q3",
    "chapter": "Ch. 5.2 & Annexe B.4",
    "assetKey": "nsLuftImg",
    "question": "Sur un M42 NS Luftwaffe, vous observez une serre supérieure qui ne touche pas la croix gammée et un dos légèrement voûté (« Curved Back »). Que conclure ?",
    "options": [
      "Faux moderne mal imprimé et mal posé",
      "Variante or rarissime réservée aux généraux de la Luftwaffe",
      "Signatures authentiques du « NS Pattern » (Hovering Claw + étirement humide sur peinture rugueuse M42)",
      "Aigle 1er type Droop Tail réemployé tardivement"
    ],
    "correct": 2,
    "explanation": "La « Hovering Claw » est la signature exclusive de NS (Schwerte), et le « Curved Back » résulte de l'étirement du film de glucose lors de la pose humide d'époque sur la peinture rugueuse M42."
  },
  {
    "id": "q4",
    "chapter": "Ch. 7.3",
    "assetKey": "etSSImg",
    "question": "Concernant les « Champagne Runes » observées sur des coques M42 marquées NS ou SE (hkp), quel est le consensus actuel ?",
    "options": [
      "Contrat secret de fin de guerre livré exclusivement à la Leibstandarte",
      "Hautement suspectes : très probablement des faux appliqués au pochoir après-guerre sur des M42 neutres",
      "Authentiques uniquement si la peinture est vert pomme",
      "Variante officielle de l'imprimeur C.A. Pocher pour 1944"
    ],
    "correct": 1,
    "explanation": "NS et SE/hkp n'ont jamais reçu de contrat d'usine SS. Depuis 2011-2015, les études de lots et microscopiques convergent pour classer les « Champagne Runes » comme des ajouts frauduleux d'après-guerre."
  },
  {
    "id": "q5",
    "chapter": "Ch. 2 bis.3 & 2 bis.5",
    "assetKey": "m42HeroImg",
    "question": "Laquelle de ces combinaisons constitue une impossibilité industrielle ou chronologique absolue ?",
    "options": [
      "Un M40 Quist produit en 1944 avec un seul insigne",
      "Un M42 aux bords bruts équipé d'évents rapportés sertis (type M35)",
      "Un M40 SE Police peint en vert moyen lisse autour du lot 7187",
      "Un M40 présentant une micro-déchirure de 1,5 mm au bord de l'évent"
    ],
    "correct": 1,
    "explanation": "Les évents rapportés (M35) et les bords bruts (M42) n'ont jamais coexisté en usine. En revanche, Quist a produit le M40 jusqu'en 1944/45, SE a produit le lot M40 Police vert lisse, et la micro-déchirure d'évent M40 est une anomalie de presse d'origine."
  },
  {
    "id": "q6",
    "chapter": "Ch. 9.3 & 9.4",
    "assetKey": "m40HeroImg",
    "question": "Une jugulaire porte un code RBNr (0/0390/0204) et une boucle en aluminium datée de 1940. Quel est le problème ?",
    "options": [
      "Aucun, le RBNr a été introduit dès 1938",
      "Double anachronisme : le RBNr apparaît fin 1942 et les boucles alu disparaissent dès 1940",
      "Seule la largeur de 15 mm permet de trancher",
      "C'est une jugulaire réglementaire de parachutiste M38"
    ],
    "correct": 1,
    "explanation": "Le système crypté RBNr (0/XXXX/YYYY) n'est introduit qu'à partir de fin 1942. Avant cette date, les fabricants embossaient leur nom, ville et année en clair."
  },
  {
    "id": "q7",
    "chapter": "Ch. 12.2",
    "assetKey": "etHeerImg",
    "question": "Sous lampe UV (365 nm), comment réagit le vernis cellulosique d'usine (Zaponlack) par rapport à un vernis moderne ?",
    "options": [
      "Le Zaponlack brille en bleu fluo intense ; le vernis moderne reste noir",
      "Le Zaponlack reste inerte (vert olive/ambré terne) ; les vernis acryliques/polyuréthanes modernes « flashent » en bleu ou blanc laiteux",
      "Aucun vernis ne réagit aux UV 365 nm",
      "Le Zaponlack devient rouge vif au bout de 10 secondes"
    ],
    "correct": 1,
    "explanation": "Le Zaponlack cellulosique d'époque est optiquement inerte sous 365 nm (teinte olive/ambrée terne), ce qui permet de débusquer instantanément les vernis ou retouches synthétiques modernes."
  },
  {
    "id": "q8",
    "chapter": "Ch. 13.3 & 9.4",
    "assetKey": "m42HeroImg",
    "question": "Comment démasquer un M42 réutilisé par la Norvège après 1945 puis décapé et « re-nazifié » ?",
    "options": [
      "La coque pèse 200 g de moins",
      "Les évents ont été rebouchés à l'étain",
      "Le cuir révèle une teinture rouge-bordeaux (fongicide norvégien) sous la teinture noire en grattant légèrement la tranche",
      "Le numéro de lot est toujours effacé à la meuleuse"
    ],
    "correct": 2,
    "explanation": "L'armée norvégienne (et les pompiers tchèques) traitaient les vieux cuirs allemands avec un conservateur teintant le cuir en rouge-bordeaux. Les faussaires les reteignent en noir, mais le rouge trahit la supercherie sur la tranche."
  },
  {
    "id": "q9",
    "chapter": "Ch. 8.1 & 8.2",
    "assetKey": "nsPolizeiImg",
    "question": "Un casque est présenté comme « casque du Sicherheitsdienst (SD) » avec un écusson noir portant les lettres « SD » en décalcomanie. Quel est votre diagnostic ?",
    "options": [
      "Pièce authentique : le SD disposait d'un insigne de casque qui lui était propre",
      "Fabrication d'après-guerre (« fantasy decal ») : le SD n'a jamais eu de décalcomanie de casque qui lui soit propre",
      "Authentique uniquement si posé sur une coque NS",
      "Variante rare réservée aux officiers du SD en Russie"
    ],
    "correct": 1,
    "explanation": "Le SD et la Sicherheitspolizei n'ont jamais eu d'insigne de casque propre : sur le terrain, leur personnel portait des casques SS standard, des casques de Police, ou des coques neutres. La seule façon fiable d'authentifier un « casque SD » est une identification nominative (nom/unité dans la nuquière) associée à un décal SS ou Police parfaitement standard — jamais un motif décoratif prétendument exclusif. Les « Reversed Decals » (runes à gauche, Parti à droite) sont réelles et documentées, mais leur attribution spécifique au SD reste une convention plausible, non formellement démontrée."
  },
  {
    "id": "q10",
    "chapter": "Ch. 14",
    "assetKey": "m35HeroImg",
    "question": "Dans l'étude du Politecnico di Milano (2023) par thermographie infrarouge pulsée (3-5 µm), quelle est la principale limite identifiée ?",
    "options": [
      "La méthode détruit la peinture d'origine",
      "Elle ne fonctionne pas sur les casques M35",
      "Un camouflage épais chargé de sable, sciure ou copeaux de bois (woodchip) peut masquer complètement le décal même en IR",
      "Elle ne détecte que les insignes de la Luftwaffe"
    ],
    "correct": 2,
    "explanation": "Bien que très efficace sur les peintures camouflées lisses ou fines (comme le gris « bord de mer » ou le DAK), la thermographie IR pulsée est bloquée par les textures épaisses chargées en copeaux de bois, sable ou sciure."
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
