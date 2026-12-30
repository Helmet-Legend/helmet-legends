import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import Home from "./Home";

jest.mock("../supabaseClient");

function renderHome(props = {}) {
  return render(
    <Home
      setScreen={() => {}}
      lang="fr"
      setLang={() => {}}
      isUpgraded={false}
      isAdmin={false}
      collectionCount={0}
      onAddHelmet={() => {}}
      {...props}
    />
  );
}

test("renders the welcome screen with the add-first-helmet action when the collection is empty", async () => {
  renderHome();
  expect(await screen.findByText(/Ajouter mon premier casque/i)).toBeInTheDocument();
});

test("calls onAddHelmet when the add-first-helmet CTA is clicked", async () => {
  const onAddHelmet = jest.fn();
  renderHome({ onAddHelmet });
  fireEvent.click((await screen.findByText(/Ajouter mon premier casque/i)).closest("button"));
  expect(onAddHelmet).toHaveBeenCalled();
});

test("hides the add-first-helmet CTA once the collection is non-empty", () => {
  renderHome({ collectionCount: 3 });
  expect(screen.queryByText(/Ajouter mon premier casque/i)).not.toBeInTheDocument();
});
