// Glossaire technique et historique — Helmet Legends V2
// Un glossaire par nation (chapterId doit correspondre aux identifiants de
// chapitre de cette nation, ex. "ch4" en Allemagne, "us-ch8" aux USA,
// "fr-ch5" en France, "uk-ch5" au Royaume-Uni), sélectionné dans
// HandbookUS.jsx selon la nation active pour éviter d'afficher un
// glossaire hors-sujet (ex. glossaire allemand pendant la consultation du
// Manuel France).

export const GLOSSARY_TERMS_DE = [
  { term: "Bördelung (Bordure roulée)", chapterId: "ch1", ref: "Ch. 1.1", def: "Repli mécanique vers l'intérieur (~5 mm) du bord inférieur des coques M35 et M40 pour rigidifier la jupe. Supprimée sur le M42 (bord brut)." },
  { term: "Losnummer (Numéro de lot)", chapterId: "ch1", ref: "Ch. 1.2 & Annexe C", def: "Numéro de coulée de fonderie estampé sur la nuquière intérieure. Ce n'est pas un numéro de série individuel : un même lot peut couvrir plusieurs branches." },
  { term: "Zweiemblem (Double insigne)", chapterId: "ch1", ref: "Ch. 1.4 & 2 bis.5", def: "Configuration d'usine à deux décalcomanies (insigne d'arme + écusson national ou du Parti), standard avant l'Ordre HM 40 du 21 mars 1940 (maintenue toute la guerre pour la Polizei)." },
  { term: "Dome Stamp", chapterId: "ch1", ref: "Ch. 1.5 & 3.2", def: "Tampon à l'encre ovale du Bureau d'approvisionnement (Beschaffungsamt) au fond de la voûte. Son millésime doit concorder avec le cerclage et les insignes." },
  { term: "Bushings (Évents rapportés)", chapterId: "ch2", ref: "Ch. 1.1 & 2", def: "Œillets d'aération creux fabriqués séparément puis sertis sur le M35. Une ligne de séparation physique reste visible à la loupe x10 (absent sur M40/M42 emboutis)." },
  { term: "Splint Pins (Rivets)", chapterId: "ch3", ref: "Ch. 3.3", def: "Les trois rivets de fixation de la coiffe M31. Sur un casque « untouched », leur patine est identique à la coque, sans jeu sous la tête ni marques de pince sur les pattes." },
  { term: "Pulver (Poudre métallique)", chapterId: "ch4", ref: "Ch. 4.2 & 11.1", def: "Véritable poudre d'aluminium (ou de bronze argenté) intégrée au liant des transferts d'époque, créant un scintillement naturel et une patine « champagne » impossible à imiter avec des encres modernes." },
  { term: "Ridge (Liseré en relief)", chapterId: "ch4", ref: "Ch. 4.3 & 6.1", def: "Fin liseré noir en relief contournant l'aigle et la croix gammée, signature diagnostique des décalcomanies de style ET (Thale) sous éclairage rasant." },
  { term: "The Dot", chapterId: "ch4", ref: "Ch. 4.3 & Annexe A.1", def: "Minuscule point noir fréquemment observable sur la serre droite du pied droit de l'aigle Heer de type ET (Thale)." },
  { term: "Big Foot", chapterId: "ch4", ref: "Ch. 4.3 & Annexe A.2", def: "Surnom de l'aigle Heer exclusif à F.W. Quist (Esslingen) : tête plate, ailes pointues et serres massives. Jamais produit en version dorée Kriegsmarine." },
  { term: "Thin Wing (Huber Jordan)", chapterId: "ch4", ref: "Ch. 4.3 & 6.1", def: "Aigle aux ailes étroites et sans liseré Ridge imprimé par Huber Jordan & Koerner (Nuremberg), associé principalement à l'usine EF (Fulda)." },
  { term: "Toning (Jaunissement)", chapterId: "ch4", ref: "Ch. 4.3 & 6.3", def: "Oxydation UV du vernis protecteur donnant une teinte jaune/or à un aigle Heer argenté (fréquent sur EF). À x20, des « grains de poivre » argentés réapparaissent dans l'usure." },
  { term: "Spidering / Crazing", chapterId: "ch4", ref: "Ch. 4.2 & Annexe A.5", def: "Réseau de fines craquelures naturelles d'un transfert organique fusionné à la peinture, particulièrement marqué sur les laques de l'usine SE (Lauter)." },
  { term: "Droop Tail (1er modèle LW)", chapterId: "ch5", ref: "Ch. 5.1 & Annexe B", def: "Premier aigle Luftwaffe (1935–1937) à queue tombante, décliné en « Straight Leg » (SE) et « Snake Leg » (ET/Q). Anachronisme absolu sur M40/M42." },
  { term: "Hovering Claw", chapterId: "ch5", ref: "Ch. 5.2 & Annexe B.4", def: "Signature exclusive de l'aigle Luftwaffe 2nd type de NS (Schwerte) : la serre supérieure ne touche pas la croix gammée et semble flotter au-dessus." },
  { term: "Curved Back", chapterId: "ch5", ref: "Ch. 5.2 & 2 bis.6", def: "Dos anormalement voûté sur les aigles Luftwaffe posés sur M42 NS, causé par l'étirement du transfert humide sur peinture rugueuse : fort indice d'authenticité." },
  { term: "Champagne Runes", chapterId: "ch7", ref: "Ch. 7.3", def: "Runes SS rosées/champagne observées sur des M42 NS ou SE/hkp. Largement reconnues depuis 2011–2015 comme des ajouts frauduleux d'après-guerre sur coques neutres." },
  { term: "Reversed Decals", chapterId: "ch8", ref: "Ch. 7.4 & 8.2", def: "Placement inversé (runes SS à gauche, écusson du Parti à droite) typique du Sicherheitsdienst (SD) aligné sur la réglementation Polizei." },
  { term: "RBNr (Reichsbetriebsnummer)", chapterId: "ch9", ref: "Ch. 9.3 & 12.4", def: "Code usine crypté (0/XXXX/YYYY) introduit fin 1942 sur les jugulaires et textiles pour masquer les fabriques aux bombardements alliés." },
  { term: "Humpback (Copie tchèque)", chapterId: "ch9", ref: "Ch. 9.4", def: "Reproduction de jugulaire des années 1990 reconnaissable à une petite bosse anormale sur le profil supérieur de la boucle et à une tranche de cuir blanche." },
  { term: "Zaponlack", chapterId: "ch12", ref: "Ch. 12.2", def: "Vernis cellulosique transparent d'usine. Reste inerte (vert olive/ambré terne) sous lampe UV 365 nm, contrairement aux vernis acryliques modernes qui flashent bleu/blanc." },
  { term: "Fehlprägungen", chapterId: "ch12", ref: "Ch. 12.3", def: "Anomalies de fonderie (micro-déchirure d'évent M40 de 1–2 mm, double frappe de lot, asymétrie de jupe M42) qui constituent de forts marqueurs d'authenticité." },
  { term: "Rauh-Tarnung", chapterId: "ch13", ref: "Ch. 13.1", def: "Camouflage de terrain texturé au sable de fonderie, boue ou sciure mélangés directement dans la peinture (enrobage profond, ne s'écaille pas sous l'ongle)." },
  { term: "Ghosting (Empreinte grillage)", chapterId: "ch13", ref: "Ch. 13.2", def: "Trace d'oxydation et de frottement épousant exactement le fil d'un grillage de camouflage sur la peinture. Son absence sous un grillage rouillé trahit un ajout moderne." },
  { term: "Thermographie IR pulsée", chapterId: "ch14", ref: "Ch. 14", def: "Méthode scientifique non destructive (bande 3–5 µm, Politecnico di Milano 2023) révélant les décalcomanies masquées sous une fine peinture de camouflage." },
];

export const GLOSSARY_TERMS_US = [
  { term: "Heat Stamp", chapterId: "us-ch2", ref: "Ch. 2", def: "Code fabricant et numéro de lot frappés à chaud à l'intérieur de la coque, juste avant la trempe de l'acier — principal critère de datation et d'attribution d'une coque M1." },
  { term: "Fixed Bails (Pontets fixes)", chapterId: "us-ch3", ref: "Ch. 3", def: "Arceaux de jugulaire rivetés fixes, utilisés de juin 1941 à octobre 1943, avant l'adoption des pontets mobiles (Swivel Bails)." },
  { term: "Swivel Bails (Pontets mobiles)", chapterId: "us-ch3", ref: "Ch. 3", def: "Arceaux de jugulaire articulés adoptés à partir de fin 1943, qui deviennent la norme pour toutes les coques de l'après-guerre (Corée, Vietnam)." },
  { term: "D-Bails", chapterId: "us-ch7", ref: "Ch. 7", def: "Pontets en forme de « D » soudés, caractéristiques du casque parachutiste M2 (1942-1943) — pièce rare et très falsifiée, à examiner à la loupe pour détecter un remontage." },
  { term: "Front Seam / Rear Seam", chapterId: "us-ch3", ref: "Ch. 3", def: "Position de la jonction de fonderie visible sur le bord de la coque (avant ou arrière selon le fabricant et la période), un repère de datation et d'attribution." },
  { term: "Liner (Sous-casque)", chapterId: "us-ch4", ref: "Ch. 4", def: "Coque intérieure en fibre/résine phénolique (puis nylon balistique P64 après 1964), distincte de la coque en acier M1, souvent remplacée au cours de la vie du casque." },
  { term: "Laundry Number", chapterId: "us-ch8", ref: "Ch. 8", def: "Identification individuelle peinte ou écrite à l'intérieur du liner, composée de l'initiale du nom suivie des 4 derniers chiffres du matricule (service number) du soldat." },
  { term: "Euroclone", chapterId: "us-ch9", ref: "Ch. 9", def: "Casque de type M1 fabriqué en Europe après 1945 (Belgique ABL, Pays-Bas KL...), reconnaissable à un profil légèrement moins profond, un rebord plus plat et un acier parfois magnétique." },
  { term: "Mitchell Pattern", chapterId: "us-ch10", ref: "Ch. 10", def: "Housse de camouflage réversible introduite en 1959 (face « feuilles vertes » / face « nuages bruns »), caractéristique de l'ère Vietnam." },
  { term: "Peinture texturée au liège", chapterId: "us-ch5", ref: "Ch. 5", def: "Finition de surface obtenue en mélangeant du liège broyé à la peinture de la coque durant la Seconde Guerre mondiale, abandonnée au profit du sable de silice durant la guerre du Vietnam." },
];

export const GLOSSARY_TERMS_FR = [
  { term: "Attesté / Usage local / À confirmer", chapterId: "fr-ch1", ref: "Méthode", def: "Échelle de fiabilité à trois niveaux utilisée dans tout le référentiel France : une donnée Attestée repose sur un texte réglementaire ou une archive, un Usage local sur une pratique rapportée mais non généralisable, et À confirmer sur une lecture plausible mais insuffisamment documentée." },
  { term: "Bleu horizon", chapterId: "fr-ch5", ref: "Ch. 5", def: "Teinte bleu-gris réglementaire des casques Adrian de 1915 à l'entre-deux-guerres, qui jaunit avec le temps vers un vert-gris/olive terne sous l'effet du liant (huile de lin)." },
  { term: "Cimier", chapterId: "fr-ch2", ref: "Ch. 2", def: "Profil en U inversé riveté sur le sommet de la coque (fin et saillant sur le M15, plus bas et large sur le M26), assurant à la fois la rigidité et la ventilation." },
  { term: "Jonc serti", chapterId: "fr-ch2", ref: "Ch. 2", def: "Jonction latérale visible du M15, assemblé en trois pièces serties — absente sur le M26, emboutissage monobloc sans aucune ligne de jonction." },
  { term: "Rondache modèle 1937 (M37)", chapterId: "fr-ch4", ref: "Ch. 4", def: "Disque embouti de ~45-47 mm peint de la couleur du casque, qui remplace à partir de 1937 les attributs d'arme en relief pour réduire leur visibilité au combat." },
  { term: "Sigle RF", chapterId: "fr-ch4", ref: "Ch. 4", def: "Monogramme « République Française », présent sur la plupart des attributs réglementaires (grenade d'infanterie, cor de chasse...) ou parfois seul, cerclé, pour les troupes d'Afrique." },
  { term: "Kaki « chocolat »", chapterId: "fr-ch5", ref: "Ch. 5", def: "Appellation courante de collectionneurs (non officielle) pour le kaki brun foncé des premiers M26 et M15 reconditionnés (fin 1920-début 1930), très recherché et très imité." },
  { term: "Défense passive (DP)", chapterId: "fr-ch1", ref: "Ch. 1 & 4", def: "Casques M15/M26 reconditionnés ou coques économiques utilisés par les services civils de 1938 à 1945, souvent peints en gris-bleu, bleu nuit, noir ou blanc." },
  { term: "Empreinte fantôme", chapterId: "fr-ch7", ref: "Ch. 7", def: "Marque laissée dans la peinture par un ancien attribut ou une ancienne rondache démontée — un indice clé pour détecter le remontage d'un insigne rare sur une coque ordinaire." },
];

export const GLOSSARY_TERMS_UK = [
  { term: "Formation sign", chapterId: "uk-ch3", ref: "Ch. 3", def: "Emblème de formation peint sur le côté (généralement gauche) du casque Mk II pour identifier une division, par opposition aux insignes de manche ou d'épaule qui suivent des règles différentes." },
  { term: "Helmet flash", chapterId: "uk-ch3", ref: "Ch. 3", def: "Marque peinte ou appliquée sur la coque identifiant une arme ou un service (ex. rectangle rouge/bleu marine de la Royal Artillery), distincte d'un emblème de division." },
  { term: "ARP (Air Raid Precautions)", chapterId: "uk-ch4", ref: "Ch. 4", def: "Organisation britannique de préparation et de protection contre les raids aériens ; ses casques Warden portent typiquement une coque noire et la lettre blanche « W »." },
  { term: "Zuckerman", chapterId: "uk-ch4", ref: "Ch. 4", def: "Casque civil de protection contre les chutes de débris (Civilian Protective Helmet), introduit à partir de 1940 — souvent associé aux Fire Guards mais distinct d'un casque de combat Mk II." },
  { term: "Redcap", chapterId: "uk-ch4", ref: "Ch. 4", def: "Surnom de la Military Police britannique, dont la coque est peinte en rouge avec les lettres blanches « MP »." },
  { term: "Mk II Grade 2 (2A à 2D)", chapterId: "uk-ch5", ref: "Ch. 5", def: "Coques civiles en acier doux produites en période de pénurie ; le nombre de trous au bord (1 à 4) distingue les sous-catégories, sans correspondance stricte avec un service donné." },
  { term: "Turtle (Mk III)", chapterId: "uk-ch1", ref: "Ch. 1", def: "Surnom du casque Mk III, introduit au combat le 6 juin 1944, à la coque plus profonde et au bord plus réduit que le Mk II — les deux modèles coexistent jusqu'à la fin de la guerre." },
  { term: "Pip (étoile de Bath)", chapterId: "uk-ch2", ref: "Ch. 2", def: "Étoile à huit branches portée sur les pattes d'épaule des officiers subalternes britanniques (1 pour 2nd Lt., 2 pour Lt., 3 pour Capt.), rarement peinte sur le casque lui-même." },
  { term: "Liner Mk II", chapterId: "uk-ch5", ref: "Ch. 5", def: "Suspension intérieure cruciforme en toile cirée, dotée de tampons de fabricant et d'une taille en pouces britanniques (ex. 7, 7¼) — à étudier séparément de la coque, car elle peut avoir été remplacée." },
];
