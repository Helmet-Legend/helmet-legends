import {
  normalizeLotNumber,
  extractLotKey,
  generateNearKeyCandidates,
} from "./lotNumberNormalization";

describe("normalizeLotNumber", () => {
  test("numéro simple sans transformation nécessaire", () => {
    const r = normalizeLotNumber("13260");
    expect(r.normalized).toBe("13260");
    expect(r.original).toBe("13260");
    expect(r.rules).toEqual([]);
  });

  test("espaces internes supprimés", () => {
    const r = normalizeLotNumber("13 260");
    expect(r.normalized).toBe("13260");
    expect(r.rules).toContain("separators_removed");
  });

  test("tiret supprimé", () => {
    const r = normalizeLotNumber("13-260");
    expect(r.normalized).toBe("13260");
    expect(r.rules).toContain("separators_removed");
  });

  test("zéro initial préservé", () => {
    const r = normalizeLotNumber("013260");
    expect(r.normalized).toBe("013260");
  });

  test("lettre préservée et mise en majuscule", () => {
    const r = normalizeLotNumber("b3260");
    expect(r.normalized).toBe("B3260");
    expect(r.rules).toContain("uppercased");
  });

  test("espaces en début/fin retirés", () => {
    const r = normalizeLotNumber("  13260  ");
    expect(r.normalized).toBe("13260");
  });

  test("entrée vide ne provoque pas d'erreur", () => {
    const r = normalizeLotNumber("");
    expect(r.normalized).toBe("");
  });

  test("ne transforme jamais une lettre en chiffre (pas de substitution silencieuse)", () => {
    const r = normalizeLotNumber("B3260");
    expect(r.normalized).toBe("B3260");
    expect(r.normalized).not.toBe("83260");
  });
});

describe("extractLotKey", () => {
  test("numéro pur sans tag", () => {
    expect(extractLotKey("13260")).toEqual({ key: "13260", extra: null });
  });

  test("tag de fin retiré, numéro préservé", () => {
    expect(extractLotKey("13260 SD")).toEqual({ key: "13260", extra: null });
  });

  test("préfixe alphabétique JAMAIS tronqué (correctif de l'anomalie de l'audit)", () => {
    const r = extractLotKey("B3260 SD");
    expect(r.key).toBe("B3260");
    expect(r.key).not.toBe("3260");
  });

  test("plusieurs tags de fin retirés successivement", () => {
    const r = extractLotKey("2782 SS HEER DD");
    expect(r.key).toBe("2782");
  });

  test("contenu additionnel non-tag jamais fusionné au numéro", () => {
    const r = extractLotKey("329 BEAD");
    expect(r.key).toBe("329");
    expect(r.extra).toBe("BEAD");
  });

  test("entrée vide", () => {
    expect(extractLotKey("")).toEqual({ key: null, extra: null });
    expect(extractLotKey(null)).toEqual({ key: null, extra: null });
  });

  test("uniquement des tags, aucun numéro exploitable", () => {
    expect(extractLotKey("SD DD")).toEqual({ key: null, extra: null });
  });
});

describe("collision B3260 vs 3260 (anomalie critique de l'audit)", () => {
  test("B3260 et 3260 produisent des clés distinctes", () => {
    const a = extractLotKey("B3260 SD");
    const b = extractLotKey("3260");
    expect(a.key).not.toBe(b.key);
  });
});

describe("generateNearKeyCandidates", () => {
  test("ne renvoie jamais la clé d'origine", () => {
    const candidates = generateNearKeyCandidates("B0260");
    expect(candidates).not.toContain("B0260");
  });

  test("propose O<->0 comme piste, jamais comme correspondance exacte", () => {
    const candidates = generateNearKeyCandidates("O260");
    expect(candidates).toContain("0260");
  });

  test("aucune variante pour une clé sans caractère ambigu", () => {
    const candidates = generateNearKeyCandidates("2794");
    expect(candidates).toEqual([]);
  });
});
