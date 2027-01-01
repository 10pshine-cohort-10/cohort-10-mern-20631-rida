import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import NoteCard from "./NoteCard.jsx";

const note = {
  id: "n1",
  title: "Meeting notes",
  content: "<p>Review the <strong>design</strong></p>",
  createdAt: "2026-12-18T12:00:00.000Z",
  updatedAt: "2026-12-18T12:00:00.000Z",
};

/**
 * Renders a NoteCard inside a router.
 * @param {typeof note} value
 * @returns {import("@testing-library/react").RenderResult}
 */
const renderCard = (value) =>
  render(
    <MemoryRouter>
      <NoteCard note={value} />
    </MemoryRouter>,
  );

describe("NoteCard", () => {
  it("shows the title and a plain-text preview", () => {
    renderCard(note);
    expect(screen.getByText("Meeting notes")).toBeInTheDocument();
    expect(screen.getByText("Review the design")).toBeInTheDocument();
    expect(screen.getByText("Updated Dec 18, 2026")).toBeInTheDocument();
  });

  it("links to the note editor", () => {
    renderCard(note);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/notes/n1");
  });

  it("shows a placeholder when the note has no content", () => {
    renderCard({ ...note, content: "" });
    expect(screen.getByText("No content yet")).toBeInTheDocument();
  });
});
