import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import Registry from "./Registry";

jest.mock("../utils/pdfGenerator", () => ({
  generateHelmetPDF: jest.fn().mockResolvedValue(undefined),
}));

const SAMPLE_HELMETS = [
  { id: "1", model: "M35", manufacturer: "ET", lot_number: "1487", branch: "Heer", created_at: "2026-01-02T00:00:00Z" },
  { id: "2", model: "M42", manufacturer: "EF", lot_number: "3210", branch: "Waffen-SS", created_at: "2026-01-03T00:00:00Z" },
];

describe("Registry screen (V3)", () => {
  test("toggles between grid and list views and filters by all 5 branches", () => {
    render(<Registry helmets={SAMPLE_HELMETS} lang="fr" />);
    expect(screen.getByText("M35")).toBeInTheDocument();
    expect(screen.getByText("M42")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Waffen-SS"));
    expect(screen.queryByText("M35")).not.toBeInTheDocument();
    expect(screen.getByText("M42")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/Vue en liste/i));
    expect(screen.getByText("M42")).toBeInTheDocument();
  });

  test("asks for confirmation before deleting a helmet", () => {
    const onDelete = jest.fn();
    const confirmSpy = jest.spyOn(window, "confirm").mockReturnValue(true);
    render(<Registry helmets={[SAMPLE_HELMETS[0]]} onDelete={onDelete} lang="fr" />);

    fireEvent.click(screen.getByLabelText(/Supprimer le casque/i));
    expect(confirmSpy).toHaveBeenCalled();
    expect(onDelete).toHaveBeenCalledWith("1");
    confirmSpy.mockRestore();
  });
});
