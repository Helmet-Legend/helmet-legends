import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import Handbook from "./Handbook";

describe("Handbook screen (V3)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("renders the encyclopedia tabs and filters chapters with accent tolerance", () => {
    render(<Handbook setScreen={() => {}} lang="fr" />);
    expect(screen.getByText(/Manuel de l'Expert/i)).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/Rechercher/i);
    fireEvent.change(searchInput, { target: { value: "thermographie" } });
    expect(screen.getByText(/La thermographie infrarouge/i)).toBeInTheDocument();
  });

  test("opens the Glossary modal and jumps to a chapter", () => {
    render(<Handbook setScreen={() => {}} lang="fr" />);
    fireEvent.click(screen.getByText("Glossaire"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/Zaponlack/i)).toBeInTheDocument();
  });

  test("switches to Field Tools tab and runs the RBNr decoder", () => {
    render(<Handbook setScreen={() => {}} lang="fr" />);
    fireEvent.click(screen.getByText(/Outils Terrain/i));
    expect(screen.getByText(/Checklist d'achat terrain/i)).toBeInTheDocument();
    const rbnrInput = screen.getByPlaceholderText(/0\/0390\/0204/i);
    fireEvent.change(rbnrInput, { target: { value: "0/0390/0204" } });
    expect(screen.getByText(/Format RBNr cohérent/i)).toBeInTheDocument();
  });
});
