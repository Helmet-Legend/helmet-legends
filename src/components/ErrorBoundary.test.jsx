import React from "react";
import { render, screen } from "@testing-library/react";
import ErrorBoundary from "./ErrorBoundary";

function Boom() {
  throw new Error("Chunk load failed");
}

test("ErrorBoundary catches runtime errors and displays themed fallback", () => {
  const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  render(
    <ErrorBoundary>
      <Boom />
    </ErrorBoundary>
  );
  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(screen.getByText(/Une interruption est survenue/i)).toBeInTheDocument();
  expect(screen.getByText(/Recharger l'application/i)).toBeInTheDocument();
  errSpy.mockRestore();
});
