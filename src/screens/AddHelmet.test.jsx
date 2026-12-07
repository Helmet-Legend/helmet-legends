import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import AddHelmet from "./AddHelmet";

jest.mock("../utils/cloudinary", () => ({
  uploadToCloudinary: jest.fn(),
}));

function renderAddHelmet(props = {}) {
  return render(
    <AddHelmet setScreen={() => {}} onSave={async () => {}} helmet={null} lang="fr" {...props} />
  );
}

test("shows only the model field and the main photo on first add, advanced details collapsed", () => {
  renderAddHelmet();
  expect(screen.getByText(/Ajouter des détails/i)).toBeInTheDocument();
  expect(screen.queryByText(/Branche \/ Arme/i)).not.toBeInTheDocument();
});

test("expands the advanced fields when the toggle is clicked", () => {
  renderAddHelmet();
  fireEvent.click(screen.getByText(/Ajouter des détails/i));
  expect(screen.getByText(/Branche \/ Arme/i)).toBeInTheDocument();
});

test("shows the advanced fields already expanded when editing an existing helmet", () => {
  renderAddHelmet({ helmet: { id: "1", model: "M35", images: {} } });
  expect(screen.getByText(/Branche \/ Arme/i)).toBeInTheDocument();
});
