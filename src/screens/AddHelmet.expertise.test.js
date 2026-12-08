import { getExpertise } from "./AddHelmet";

describe("getExpertise (Phase 14.1 — règles d'affichage de l'expertise)", () => {
  test("asks to select a model when none is chosen", () => {
    expect(getExpertise({}, "fr")).toMatch(/Sélectionnez un modèle/);
  });

  test("flags missing factory/lot data when they are absent", () => {
    const msg = getExpertise({ model: "M40", decals: "Mono-insigne" }, "fr");
    expect(msg).toMatch(/Données manquantes/);
  });

  test("flags a high M35 lot number as a likely M40 transition", () => {
    const msg = getExpertise(
      { model: "M35", manufacturer: "ET", lotNumber: "6000", decals: "Double insignes" },
      "fr"
    );
    expect(msg).toMatch(/ALERTE/);
    expect(msg).toMatch(/6000/);
  });

  test("flags an M40 with a double decal as a March 1940 decree anomaly", () => {
    const msg = getExpertise(
      { model: "M40", manufacturer: "ET", lotNumber: "100", decals: "Double insignes" },
      "fr"
    );
    expect(msg).toMatch(/ANOMALIE/);
  });

  test("does not crash when decals is left empty on an M40/M42 record with factory and lot filled", () => {
    expect(() =>
      getExpertise({ model: "M40", manufacturer: "ET", lotNumber: "100", decals: "" }, "fr")
    ).not.toThrow();
    expect(() =>
      getExpertise({ model: "M42", manufacturer: "ET", lotNumber: "100", decals: undefined }, "fr")
    ).not.toThrow();
  });

  test("flags a manufacturer/branch combination with no known factory contract", () => {
    const msg = getExpertise(
      { model: "M40", manufacturer: "SE", branch: "Waffen-SS", lotNumber: "100", decals: "Aucun" },
      "fr"
    );
    expect(msg).toMatch(/INCOHÉRENCE MAJEURE/);
  });
});
