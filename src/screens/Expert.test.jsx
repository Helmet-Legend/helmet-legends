import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import Expert from "./Expert";

function renderExpert(props = {}) {
  return render(
    <Expert setScreen={() => {}} setSelectedHelmet={() => {}} lang="fr" {...props} />
  );
}

test("presents the result as a provisional hypothesis, not a definitive verdict", () => {
  renderExpert();
  fireEvent.click(screen.getByText(/Bord Retourné/i));
  fireEvent.click(screen.getByText(/Évent Riveté/i));

  expect(screen.getByText(/Hypothèse d'identification/i)).toBeInTheDocument();
  expect(screen.queryByText(/Verdict Expertise/i)).not.toBeInTheDocument();
  expect(screen.getByText("M35")).toBeInTheDocument();
});

test("shows observed indicators, missing information, confidence and the mandatory limitation notice", () => {
  renderExpert();
  fireEvent.click(screen.getByText(/Bord Retourné/i));
  fireEvent.click(screen.getByText(/Évent Riveté/i));

  expect(screen.getByText(/Indices observés/i)).toBeInTheDocument();
  expect(screen.getByText(/Informations manquantes/i)).toBeInTheDocument();
  expect(screen.getByText(/Niveau de confiance/i)).toBeInTheDocument();
  expect(screen.getByText(/Source documentaire/i)).toBeInTheDocument();
  expect(
    screen.getByText(/ne jamais conclure à l'authenticité définitive d'un casque sur la base d'une seule photographie/i)
  ).toBeInTheDocument();
});

test("flags the atypical edge/vent combination with a low-confidence warning", () => {
  renderExpert();
  fireEvent.click(screen.getByText(/Bord Brut/i));
  fireEvent.click(screen.getByText(/Évent Riveté/i));

  expect(screen.getByText("M42 (V)")).toBeInTheDocument();
  expect(screen.getByText(/atypique/i)).toBeInTheDocument();
});
