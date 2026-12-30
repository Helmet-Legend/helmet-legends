import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Details from "./Details";

jest.mock("../utils/pdfGenerator", () => ({
  generateHelmetPDF: jest.fn(),
}));

const mockSelect = jest.fn();

jest.mock("../supabaseClient", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          order: () => mockSelect(),
        }),
      }),
    }),
  },
}));

const baseHelmet = {
  id: "h1",
  model: "M35",
  description: "Observation personnelle du propriétaire.",
  expertise_message: "M35 : Standard double insignes.",
  is_public: false,
  listing_type: null,
};

beforeEach(() => {
  mockSelect.mockReset().mockResolvedValue({ data: [], error: null });
});

function renderDetails(props = {}) {
  return render(
    <Details
      setScreen={() => {}}
      helmet={baseHelmet}
      onEdit={() => {}}
      lang="fr"
      isUpgraded={true}
      onUpdateListing={async () => {}}
      {...props}
    />
  );
}

test("separates the owner's declared observations from the automatic identification hypothesis", () => {
  renderDetails();
  // Onglet "Fiche" (actif par défaut) : hypothèse d'identification automatique.
  expect(screen.getByText(/Hypothèse d'identification/i)).toBeInTheDocument();
  expect(screen.getByText("M35 : Standard double insignes.")).toBeInTheDocument();
  // Onglet "Notes" : observations personnelles déclarées par le propriétaire.
  fireEvent.click(screen.getByRole("button", { name: "Notes" }));
  expect(screen.getByText(/Observations du propriétaire/i)).toBeInTheDocument();
  expect(screen.getByText("Observation personnelle du propriétaire.")).toBeInTheDocument();
});

test("shows the mandatory authenticity disclaimer once the piece is shared in some form", () => {
  renderDetails({ helmet: { ...baseHelmet, is_public: true } });
  fireEvent.click(screen.getByText(/Vitrine/i));
  expect(screen.getByText(/ne constitue pas, à lui seul, un certificat d'authenticité/i)).toBeInTheDocument();
});

test("loads and displays the private modification history on demand", async () => {
  mockSelect.mockResolvedValue({
    data: [
      {
        id: 1,
        field_name: "model",
        old_value: "M40",
        new_value: "M35",
        changed_at: "2026-01-01T00:00:00Z",
      },
    ],
    error: null,
  });
  renderDetails();
  fireEvent.click(screen.getByRole("button", { name: "Historique" }));
  await waitFor(() => expect(mockSelect).toHaveBeenCalled());
  expect(screen.getByText(/Historique des modifications/i)).toBeInTheDocument();
  expect(await screen.findByText(/M40 → M35/)).toBeInTheDocument();
});
