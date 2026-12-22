import {
  ENCYCLOPEDIA_CHAPTERS,
  ANNEX_A_HEER,
  ANNEX_B_LUFTWAFFE,
  decodeRBNr,
  evaluateToningVsKM,
  getEncyclopediaAlerts,
} from "./encyclopediaData";

describe("encyclopediaData forensic rules (V3)", () => {
  test("contains all 15 chapters and 5+5 factory sheets", () => {
    expect(ENCYCLOPEDIA_CHAPTERS).toHaveLength(15);
    expect(ANNEX_A_HEER).toHaveLength(5);
    expect(ANNEX_B_LUFTWAFFE).toHaveLength(5);
  });

  test("decodeRBNr validates valid codes and rejects pre-1942 anachronisms", () => {
    const ok = decodeRBNr("0/0390/0204", "1943");
    expect(ok.valid).toBe(true);
    expect(ok.severity).toBe("success");

    const badYear = decodeRBNr("0/0390/0204", "1940");
    expect(badYear.valid).toBe(false);
    expect(badYear.severity).toBe("error");
  });

  test("evaluateToningVsKM rejects NS Kriegsmarine and flags silver specks as Toning", () => {
    expect(evaluateToningVsKM({ manufacturer: "NS", model: "M40", silverSpecs: "no", uvGlow: "no" }).severity).toBe("error");
    expect(evaluateToningVsKM({ manufacturer: "EF", model: "M40", silverSpecs: "yes", uvGlow: "no" }).severity).toBe("warning");
    expect(evaluateToningVsKM({ manufacturer: "ET", model: "M35", silverSpecs: "no", uvGlow: "no" }).severity).toBe("success");
  });

  test("getEncyclopediaAlerts flags Champagne Runes, NS KM, and M42 double decals", () => {
    const ssAlert = getEncyclopediaAlerts({ manufacturer: "NS", branch: "Waffen-SS", model: "M42" });
    expect(ssAlert.some((a) => a.severity === "error")).toBe(true);

    const kmAlert = getEncyclopediaAlerts({ manufacturer: "NS", branch: "Kriegsmarine" });
    expect(kmAlert.some((a) => a.severity === "error")).toBe(true);

    const m42Double = getEncyclopediaAlerts({ model: "M42", decals: "Double insignes", branch: "Heer" });
    expect(m42Double.some((a) => a.severity === "error")).toBe(true);

    const sePolice = getEncyclopediaAlerts({ manufacturer: "SE", branch: "Polizei", lotNumber: "7187" });
    expect(sePolice.some((a) => a.title.includes("7187"))).toBe(true);
  });
});
