import {
  normalizeText,
  tokenMatchesText,
  scoreAndFilterChapters,
  loadSearchHistory,
  saveSearchHistory,
} from "./smartSearch";

describe("smartSearch (V3)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("normalizes accents and casing", () => {
    expect(normalizeText("Bördelung Événement")).toBe("bordelung evenement");
  });

  test("tolerates single-character typos on words of 4+ chars", () => {
    expect(tokenMatchesText("zaponlak", "le vernis zaponlack reste inerte")).toBe(true);
    expect(tokenMatchesText("thermografie", "thermographie infrarouge")).toBe(true);
    expect(tokenMatchesText("zzzzz", "thermographie infrarouge")).toBe(false);
  });

  test("ranks title matches higher than body matches", () => {
    const chapters = [
      { id: "body", category: "forensique", number: "Ch. 12", title: "Chimie", summary: "Vernis", sections: [{ heading: "Test", points: ["Zaponlack 365nm"] }] },
      { id: "title", category: "forensique", number: "Ch. 15", title: "Guide Zaponlack", summary: "Analyse", sections: [] },
    ];
    const results = scoreAndFilterChapters(chapters, "zaponlack", "all");
    expect(results.map((c) => c.id)).toEqual(["title", "body"]);
  });

  test("persists deduplicated search history in localStorage", () => {
    saveSearchHistory("test_hist", "Big Foot", 3);
    saveSearchHistory("test_hist", "Zaponlack", 3);
    saveSearchHistory("test_hist", "big foot", 3);
    expect(loadSearchHistory("test_hist", 3)).toEqual(["big foot", "Zaponlack"]);
  });
});
