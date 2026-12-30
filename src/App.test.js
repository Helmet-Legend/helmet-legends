import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import App from "./App";

jest.mock("./supabaseClient");

test("renders the home screen without crashing on startup", async () => {
  render(<App />);
  await waitFor(() => {
    expect(screen.getByAltText("Helmet Legends")).toBeInTheDocument();
  });
});
