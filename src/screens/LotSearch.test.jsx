import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LotSearch from "./LotSearch";

const mockInvoke = jest.fn();

jest.mock("../supabaseClient", () => ({
  supabase: {
    functions: {
      invoke: (...args) => mockInvoke(...args),
    },
    rpc: () => Promise.resolve({ data: false, error: null }),
  },
}));

const mockLogEvent = jest.fn();
jest.mock("../utils/analytics", () => ({
  logEvent: (...args) => mockLogEvent(...args),
}));

const STATS = {
  total: 32668,
  branchCounts: { Heer: 14560, Luftwaffe: 7764, "Waffen-SS": 2338, Kriegsmarine: 879, Polizei: 1336 },
  manufacturerCounts: { ET: 10797, EF: 6334, SE: 3769, NS: 3600, CKL: 3463, Q: 2426, HKP: 2144 },
  modelCounts: { M35: 12166, M40: 9342, M42: 11136 },
};

beforeEach(() => {
  mockInvoke.mockReset();
  mockLogEvent.mockReset();
  mockInvoke.mockImplementation((_name, { body }) => {
    if (body.action === "stats") {
      return Promise.resolve({ data: { stats: STATS }, error: null });
    }
    if (body.action === "search") {
      return Promise.resolve({
        data: {
          status: "TROUVE",
          exact: [
            {
              match_type: "exact",
              lot_raw: "124",
              lot_number: "124",
              manufacturer: "ET",
              model: "M35",
              branch: "Heer",
              sources: ["Test"],
              decals: {},
            },
          ],
          normalized: [],
          near: [],
        },
        error: null,
      });
    }
    return Promise.resolve({ data: null, error: null });
  });
});

test("fetches stats from the server on mount instead of downloading the full database", async () => {
  render(<LotSearch setScreen={() => {}} lang="fr" />);
  await waitFor(() =>
    expect(mockInvoke).toHaveBeenCalledWith("search-lot-registry", { body: { action: "stats" } })
  );
  expect(await screen.findByText(/32,668 ENTRÉES/)).toBeInTheDocument();
});

test("delegates the search to the server and renders only the returned matches", async () => {
  render(<LotSearch setScreen={() => {}} lang="fr" />);
  fireEvent.change(screen.getByPlaceholderText("Ex: 124"), { target: { value: "124" } });
  fireEvent.click(screen.getByText(/ANALYSER/i));

  await waitFor(() =>
    expect(mockInvoke).toHaveBeenCalledWith("search-lot-registry", {
      body: { action: "search", manufacturer: "ET", lotNumber: "124" },
    })
  );
  expect(await screen.findByText(/1 résultat trouvé/)).toBeInTheDocument();
});

test("logs lot_search_performed on a successful search (Phase 15.2 weekly indicator)", async () => {
  render(<LotSearch setScreen={() => {}} lang="fr" />);
  fireEvent.change(screen.getByPlaceholderText("Ex: 124"), { target: { value: "124" } });
  fireEvent.click(screen.getByText(/ANALYSER/i));

  await waitFor(() =>
    expect(mockLogEvent).toHaveBeenCalledWith("lot_search_performed", {
      manufacturer: "ET",
      status: "TROUVE",
      result_count: 1,
      near_count: 0,
    })
  );
});

test("logs lot_search_error when the search fails", async () => {
  mockInvoke.mockResolvedValue({ data: null, error: { message: "down" } });
  render(<LotSearch setScreen={() => {}} lang="fr" />);
  fireEvent.change(screen.getByPlaceholderText("Ex: 124"), { target: { value: "124" } });
  fireEvent.click(screen.getByText(/ANALYSER/i));

  await waitFor(() =>
    expect(mockLogEvent).toHaveBeenCalledWith("lot_search_error", { manufacturer: "ET" })
  );
});
