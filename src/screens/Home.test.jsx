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

test("renders the welcome screen with the add-first-helmet action when the collection is empty", () => {
  renderHome();
  expect(screen.getByText(/Commence ta collection/i)).toBeInTheDocument();
});

test("calls onAddHelmet when the add-first-helmet CTA is clicked", () => {
  const onAddHelmet = jest.fn();
  renderHome({ onAddHelmet });
  fireEvent.click(screen.getByText(/Commence ta collection/i).closest("button"));
  expect(onAddHelmet).toHaveBeenCalled();
});

test("hides the add-first-helmet CTA once the collection is non-empty", () => {
  renderHome({ collectionCount: 3 });
  expect(screen.queryByText(/Commence ta collection/i)).not.toBeInTheDocument();
});
