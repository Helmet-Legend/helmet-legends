import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ReportButton from "./ReportButton";

const mockRpc = jest.fn();

jest.mock("../supabaseClient", () => ({
  supabase: {
    rpc: (...args) => mockRpc(...args),
  },
}));

beforeEach(() => {
  mockRpc.mockReset().mockResolvedValue({ data: null, error: null });
});

test("submits a report reason to report_helmet and shows a confirmation", async () => {
  render(<ReportButton helmetId="h1" lang="fr" />);
  fireEvent.click(screen.getByText(/Signaler/i));
  fireEvent.change(screen.getByPlaceholderText(/Motif du signalement/i), {
    target: { value: "Contenu inapproprié" },
  });
  fireEvent.click(screen.getByText(/Envoyer/i));

  await waitFor(() =>
    expect(mockRpc).toHaveBeenCalledWith("report_helmet", {
      p_helmet_id: "h1",
      p_reason: "Contenu inapproprié",
    })
  );
  expect(await screen.findByText(/Signalement envoyé/i)).toBeInTheDocument();
});

test("does not submit an empty reason", () => {
  render(<ReportButton helmetId="h1" lang="fr" />);
  fireEvent.click(screen.getByText(/Signaler/i));
  expect(screen.getByText(/Envoyer/i)).toBeDisabled();
  expect(mockRpc).not.toHaveBeenCalled();
});
