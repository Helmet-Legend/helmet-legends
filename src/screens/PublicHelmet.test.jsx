import React from "react";
import { render, screen } from "@testing-library/react";
import PublicHelmet from "./PublicHelmet";

const mockMaybeSingle = jest.fn();

jest.mock("../supabaseClient", () => ({
  supabase: {
    rpc: () => ({
      maybeSingle: () => mockMaybeSingle(),
    }),
  },
}));

test("shows the mandatory authenticity disclaimer once a public record is found", async () => {
  mockMaybeSingle.mockResolvedValue({
    data: { id: "h1", model: "M35", image_url_main: null },
    error: null,
  });
  render(<PublicHelmet helmetId="h1" />);
  expect(
    await screen.findByText(/does not constitute a certificate of authenticity/i)
  ).toBeInTheDocument();
});

test("shows a not-found state when the record is private or does not exist", async () => {
  mockMaybeSingle.mockResolvedValue({ data: null, error: { message: "not found" } });
  render(<PublicHelmet helmetId="h2" />);
  expect(await screen.findByText(/Record not found/i)).toBeInTheDocument();
});
