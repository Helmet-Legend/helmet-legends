// Références photographiques étalons — enrichies avec les fiches techniques
// des Annexes A & B et chapitres 4 à 8 de l'Encyclopédie (1934-1945).
import bigfootImg from "../assets/bigfoot-quist.webp";
import luftNSImg from "../assets/LUFT-NSM42.webp";
import etHeerImg from "../assets/et-heer-decal.webp";
import quistHeerImg from "../assets/quist-heer-decal.webp";
import quistTricoloreImg from "../assets/quist-tricolore-decal.webp";
import quistSSImg from "../assets/quist-ss-decal.webp";
import etSSImg from "../assets/et-ss-decal.webp";
import etKMImg from "../assets/et-km-decal.webp";
import quistKMImg from "../assets/quist-km-decal.webp";
import luftDroptailImg from "../assets/luft-droptail-decal.webp";
import nsLuftImg from "../assets/ns-luft-decal.webp";
import etPartiImg from "../assets/et-parti-decal.webp";
import quistPolizeiImg from "../assets/quist-polizei-decal.webp";
import quistPartiImg from "../assets/quist-parti-decal.webp";
import nsPolizeiImg from "../assets/ns-polizei-decal.webp";
import efSSImg from "../assets/ef-ss-decal.webp";

export const AUTHENTIC_DECALS = [
  {
    id: "quist-bigfoot",
    name: "Quist — Aigle Heer « Big Foot »",
    nameEn: "Quist — 'Big Foot' Heer Eagle",
    manufacturer: "Q",
    branch: "Heer",
    chapterRef: "Ch. 4.3 & Annexe A.2",
    img: bigfootImg,
    description:
      "Design exclusif de F.W. Quist (Esslingen) : tête plate (Flat Head), ailes pointues et serres massives. Éclat prononcé de la poudre d'aluminium (Pulver).",
    expertTip:
      "Repérez le front bas et écrasé ainsi que les serres disproportionnées. Variante « Wilhelm Abels » avec poitrail en écailles géométriques.",
    trap:
      "Un aigle « Big Foot » sur une coque EF ou NS est une aberration historique (faux ou remontage).",
  },
  {
    id: "et-heer-decal",
    name: "ET — Aigle Heer « ET-Style » (Thale)",
    nameEn: "ET — 'ET-Style' Heer Eagle (Thale)",
    manufacturer: "ET",
    branch: "Heer",
    chapterRef: "Ch. 4.3 & Annexe A.1",
    img: etHeerImg,
    description:
      "Référence absolue d'Eisenhüttenwerke (Thale) : poudre d'aluminium argentée (patine champagne possible avec le vernis d'usine) sur écu noir.",
    expertTip:
      "Cherchez sous éclairage rasant le fin liseré noir en relief (Ridge) contournant le motif et le minuscule point noir (« The Dot ») sur la serre droite.",
    trap:
      "Ne pas confondre un Heer ET jauni par le vernis (Toning) avec un Kriegsmarine : sous usure (x20), l'argent réapparaît.",
  },
  {
    id: "quist-heer-decal",
    name: "Quist — Aigle Heer (Esslingen)",
    nameEn: "Quist — Heer Eagle (Esslingen)",
    manufacturer: "Q",
    branch: "Heer",
    chapterRef: "Ch. 4.3 & Annexe A.2",
    img: quistHeerImg,
    description:
      "Insigne Heer authentique de l'usine F.W. Quist (Esslingen), poudre d'aluminium sur écu noir. Compatible M35 et M40.",
    expertTip:
      "Quist a continué à apposer ses décals sur M40 très tardivement tout en refusant de passer au M42 standard.",
    trap:
      "Tout « Big Foot » doré vendu comme Kriegsmarine est un faux : Quist utilisait le style ET pour ses rares KM.",
  },
  {
    id: "et-km",
    name: "ET — Aigle Kriegsmarine (Thale)",
    nameEn: "ET — Kriegsmarine Eagle (Thale)",
    manufacturer: "ET",
    branch: "Kriegsmarine",
    chapterRef: "Ch. 6.1 & 6.2",
    img: etKMImg,
    description:
      "Archétype naval d'Eisenhüttenwerke (Thale) : or profond et homogène (« deep even Gold ») par impression multicouche.",
    expertTip:
      "Liseré noir en relief (Ridge) très net sous lumière rasante. Aucun « grain de poivre » argenté sous microscope x20, même dans les égratignures.",
    trap:
      "Ne jamais accepter une coque NS en Kriegsmarine (aucune production) ni un SE M40/M42.",
  },
  {
    id: "quist-km",
    name: "Quist — Aigle Kriegsmarine (M40)",
    nameEn: "Quist — Kriegsmarine Eagle (M40)",
    manufacturer: "Q",
    branch: "Kriegsmarine",
    chapterRef: "Ch. 6.2",
    img: quistKMImg,
    description:
      "Production navale rare de F.W. Quist (Esslingen), documentée uniquement sur M40 avec un insigne de style ET (avec liseré).",
    expertTip:
      "Vérifiez la teinte or solide dans la masse et l'inertie UV du vernis Zaponlack (vert olive/ambré terne sous 365 nm).",
    trap:
      "Quist n'a jamais produit de « Big Foot » doré pour la Kriegsmarine.",
  },
  {
    id: "luft-droptail",
    name: "Luftwaffe — 1er Modèle « Droop Tail »",
    nameEn: "Luftwaffe — 1st Model 'Droop Tail'",
    manufacturer: "ET/SE/Q",
    branch: "Luftwaffe",
    chapterRef: "Ch. 5.1 & Annexes B.1-B.2",
    img: luftDroptailImg,
    description:
      "Aigle en vol à queue tombante (1935-1937) : variante « Straight Leg » (typique SE) ou « Snake Leg » (typique ET/Quist).",
    expertTip:
      "Observez la patte gauche (à droite pour l'observateur) : rectiligne = Straight Leg (SE), ondulante = Snake Leg (ET/Q). Toujours en double insigne sur M35 précoce.",
    trap:
      "Un « Droop Tail » sur une coque M40 ou M42 est une erreur chronologique absolue (faux).",
  },
  {
    id: "LUFT-NSM42",
    name: "NS — Aigle Luftwaffe 2nd Type M42",
    nameEn: "NS — 2nd Model M42 Luftwaffe Eagle",
    manufacturer: "NS",
    branch: "Luftwaffe",
    chapterRef: "Ch. 5.2 & Annexe B.4",
    img: luftNSImg,
    description:
      "Aigle 2nd modèle spécifique à Vereinigte Deutsche Nickelwerke (Schwerte) sur coque M42 rugueuse.",
    expertTip:
      "Recherchez le dos voûté (« Curved Back »), causé par l'étirement du transfert humide sur la peinture rugueuse M42 : indice fort de pose manuelle d'époque.",
    trap:
      "Ne pas confondre la distorsion « Curved Back » avec un défaut de matrice de faussaire.",
  },
  {
    id: "ns-luft",
    name: "NS — Aigle Luftwaffe « Hovering Claw »",
    nameEn: "NS — 'Hovering Claw' Luftwaffe Eagle",
    manufacturer: "NS",
    branch: "Luftwaffe",
    chapterRef: "Ch. 5.2 & Annexe B.4",
    img: nsLuftImg,
    description:
      "Signature exclusive de l'usine NS (Schwerte) : serre supérieure flottante et forte tendance au jaunissement du vernis (« Golden Tone »).",
    expertTip:
      "Un espace vide sépare la serre supérieure de la branche de la croix gammée (« Hovering Claw »).",
    trap:
      "Le jaunissement « Golden Tone » est une oxydation naturelle du vernis, jamais une chimérique « variante or de général ».",
  },
  {
    id: "et-ss",
    name: "ET — Runes Waffen-SS (Thale)",
    nameEn: "ET — Waffen-SS Runes (Thale)",
    manufacturer: "ET",
    branch: "Waffen-SS",
    chapterRef: "Ch. 7.2 & 7.3",
    img: etSSImg,
    description:
      "Principal fournisseur de la SS : runes « ET-Style » pointues, harmonieuses et proportionnées à l'écu, placées sur le flanc droit.",
    expertTip:
      "Règle d'inversion SS : runes à DROITE de la coque, écusson du Parti à GAUCHE (inverse de la Wehrmacht).",
    trap:
      "Vérifiez la poudre métallique (Pulver) et l'absence de trame pixellisée. Méfiance absolue sur NS ou SE (« Champagne Runes »).",
  },
  {
    id: "quist-ss",
    name: "Quist — Runes Waffen-SS (Esslingen)",
    nameEn: "Quist — Waffen-SS Runes (Esslingen)",
    manufacturer: "Q",
    branch: "Waffen-SS",
    chapterRef: "Ch. 7.3",
    img: quistSSImg,
    description:
      "Design Quist très massif, exclusif aux coques M35 et M40 : les pointes des runes descendent très bas dans la pointe du bouclier.",
    expertTip:
      "Contrôlez la cohérence entre la densité de la coque Quist, ses évents proéminents (« donuts » sur M40) et la matrice massive des runes.",
    trap:
      "Exclusif aux M35/M40 : les rarissimes M42 Quist (qvl/bvl) sortaient neutres sans insigne.",
  },
  {
    id: "ef-ss",
    name: "EF — Runes Waffen-SS (Fulda)",
    nameEn: "EF — Waffen-SS Runes (Fulda)",
    manufacturer: "EF",
    branch: "Waffen-SS",
    chapterRef: "Ch. 7.3",
    img: efSSImg,
    description:
      "Second grand fournisseur SS, notamment sur M42 : les runes EF présentent un point de cassure (« break ») géométrique net sur l'éclair.",
    expertTip:
      "Observez la cassure angulaire nette sur le bord de la rune, associée à la peinture texturée très rugueuse typique de Fulda sur M42.",
    trap:
      "Les coques M42 neutres d'après octobre 1943 sont massivement re-décalcomaniées en faux SS : croisez toujours le numéro de lot.",
  },
  {
    id: "quist-polizei",
    name: "Quist — Aigle Polizei (Esslingen)",
    nameEn: "Quist — Polizei Eagle (Esslingen)",
    manufacturer: "Q",
    branch: "Polizei",
    chapterRef: "Ch. 8.1",
    img: quistPolizeiImg,
    description:
      "Aigle stylisé entouré d'une couronne de chêne (souvent « Borderless » sur les modèles précoces ET/Quist), conservé en double insigne toute la guerre.",
    expertTip:
      "Contrairement à la Wehrmacht, la Police a conservé le double insigne (aigle à gauche, Parti à droite) même sur M40 et M42.",
    trap:
      "Sur M34 noir (Feuerschutzpolizei), ne pas confondre avec l'Allgemeine-SS.",
  },
  {
    id: "ns-polizei",
    name: "NS — Aigle Polizei (Schwerte)",
    nameEn: "NS — Polizei Eagle (Schwerte)",
    manufacturer: "NS",
    branch: "Polizei",
    chapterRef: "Ch. 8.1",
    img: nsPolizeiImg,
    description:
      "Variante remarquable de l'usine NS (Schwerte) : aigle Polizei « Borderless » à la rangée de serres nettes et individuellement dessinées.",
    expertTip:
      "Comparez les serres : nettes et bien séparées chez NS, contre un rendu souvent plus « flou » sur les productions ET.",
    trap:
      "Vérifiez que la coque NS ne présente pas de peinture récente autour du motif sous lampe UV (365 nm).",
  },
  {
    id: "quist-tricolore",
    name: "Quist — Écusson National Tricolore",
    nameEn: "Quist — National Tricolor Shield",
    manufacturer: "Q",
    branch: "Heer",
    chapterRef: "Ch. 1.4 & 4.1",
    img: quistTricoloreImg,
    description:
      "Écusson noir-blanc-rouge apposé sur le flanc droit des M35 (Zweiemblem) jusqu'à sa suppression par l'Ordre HM 40 du 21 mars 1940.",
    expertTip:
      "Sur les M35 précoces (1935-1937), recherchez le halo ambré du vernis de protection (Over-lacquering) débordant de 1 à 2 mm.",
    trap:
      "Un écusson tricolore présent sur un M42 est une incohérence chronologique absolue.",
  },
  {
    id: "et-parti",
    name: "ET — Écusson du Parti (NSDAP)",
    nameEn: "ET — Party Shield (NSDAP)",
    manufacturer: "ET",
    branch: "Waffen-SS",
    chapterRef: "Ch. 7.2 & 8.1",
    img: etPartiImg,
    description:
      "Écu rouge à cercle blanc et croix gammée : placé à GAUCHE sur les casques SS standard, à DROITE sur les casques Polizei et SD (Reversed).",
    expertTip:
      "Sur les productions SS 2nd modèle (dès 1937), le cercle blanc de la swastika est souvent imperceptiblement décentré vers la droite.",
    trap:
      "Un placement inversé (Parti à droite) sur un M35/M40 SS standard trahit un faux ou un rare casque SD/Police réattribué.",
  },
  {
    id: "quist-parti",
    name: "Quist — Écusson du Parti (NSDAP)",
    nameEn: "Quist — Party Shield (NSDAP)",
    manufacturer: "Q",
    branch: "Polizei",
    chapterRef: "Ch. 7.2 & 8.1",
    img: quistPartiImg,
    description:
      "Écusson rouge du Parti produit pour F.W. Quist (Esslingen), associé aux configurations double insigne SS (à gauche) ou Polizei (à droite).",
    expertTip:
      "L'intégration doit être organique : un vrai transfert se craquelle avec la peinture (Spidering) et ne s'écaille jamais par plaques plastifiées.",
    trap:
      "Contrôlez l'absence de fluorescence sous UV et l'homogénéité d'usure avec l'insigne opposé.",
  },
];
