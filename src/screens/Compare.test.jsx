import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import Compare from "./Compare";

describe("Compare screen (V3)", () => {
  test("renders the reference decal library and switches visual comparison modes", () => {
    render(<Compare setScreen={() => {}} lang="fr" />);
    expect(screen.getByText(/Comparateur d'Insignes Étalons/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Étalon vs Étalon/i));
    fireEvent.click(screen.getByText(/Superposition/i));
    expect(screen.getByText(/Opacité du calque/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Rideau/i));
    expect(screen.getByText(/Rideau Avant \/ Après/i)).toBeInTheDocument();
  });
});
