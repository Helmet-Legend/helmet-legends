import React from "react";
import { render, screen } from "@testing-library/react";
import Gallery from "./Gallery";

const mockRpc = jest.fn();

jest.mock("../supabaseClient", () => ({
  supabase: {
    rpc: (...args) => mockRpc(...args),
  },
}));

function renderGallery(props = {}) {
  return render(<Gallery setScreen={() => {}} lang="fr" isAdmin={false} {...props} />);
}

test("shows a report action for other members' pieces but not for the user's own", async () => {
  mockRpc.mockResolvedValue({
    data: [
      { id: "h1", model: "M35", username: "autre", is_own: false },
      { id: "h2", model: "M40", username: "moi", is_own: true },
    ],
    error: null,
  });
  renderGallery();
  const reportButtons = await screen.findAllByText(/Signaler/i);
  expect(reportButtons).toHaveLength(1);
});
