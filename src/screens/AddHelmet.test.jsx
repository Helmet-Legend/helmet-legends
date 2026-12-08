import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import AddHelmet from "./AddHelmet";
import { logEvent } from "../utils/analytics";

jest.mock("../utils/cloudinary", () => ({
  uploadToCloudinary: jest.fn(),
}));

jest.mock("../utils/analytics", () => ({
  logEvent: jest.fn(),
}));

beforeEach(() => {
  logEvent.mockClear();
});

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

test("logs add_helmet_screen_viewed only for a new helmet, not when editing", () => {
  renderAddHelmet();
  expect(logEvent).toHaveBeenCalledWith("add_helmet_screen_viewed");

  logEvent.mockClear();
  renderAddHelmet({ helmet: { id: "1", model: "M35", images: {} } });
  expect(logEvent).not.toHaveBeenCalledWith("add_helmet_screen_viewed");
});

test("logs add_helmet_advanced_opened when the advanced section is expanded", () => {
  renderAddHelmet();
  fireEvent.click(screen.getByText(/Ajouter des détails/i));
  expect(logEvent).toHaveBeenCalledWith("add_helmet_advanced_opened");
});
