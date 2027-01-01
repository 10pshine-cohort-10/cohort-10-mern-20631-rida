import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { getNotesRequest } from "../api/notes.js";
import useAuth from "../hooks/useAuth.js";
import { apiError } from "../test/apiError.js";
import Dashboard from "./Dashboard.jsx";

jest.mock("../api/notes.js", () => ({ getNotesRequest: jest.fn() }));
jest.mock("../hooks/useAuth.js", () => ({
  __esModule: true,
  default: jest.fn(),
}));

const notes = [
  {
    id: "1",
    title: "Meeting notes",
    content: "<p>Agenda</p>",
    createdAt: "2026-12-18T12:00:00.000Z",
    updatedAt: "2026-12-18T12:00:00.000Z",
  },
  {
    id: "2",
    title: "Shopping list",
    content: "<p>Milk</p>",
    createdAt: "2026-12-17T12:00:00.000Z",
    updatedAt: "2026-12-17T12:00:00.000Z",
  },
];

/**
 * Renders the dashboard inside a router.
 * @returns {import("@testing-library/react").RenderResult}
 */
const renderDashboard = () =>
  render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>,
  );

describe("Dashboard page", () => {
  beforeEach(() => {
    useAuth.mockReturnValue({ user: { name: "Rida" }, logout: jest.fn() });
  });

  it("shows a loading message, then the notes", () => {
    getNotesRequest.mockResolvedValue(notes);
    renderDashboard();
    expect(screen.getByText("Loading your notes...")).toBeInTheDocument();
    return screen.findByText("Meeting notes").then(() => {
      expect(screen.getByText("Shopping list")).toBeInTheDocument();
      expect(screen.getByText("2 notes")).toBeInTheDocument();
    });
  });

  it("shows an empty state when there are no notes", () => {
    getNotesRequest.mockResolvedValue([]);
    renderDashboard();
    return screen.findByText("No notes yet");
  });

  it("shows the error and recovers when the user retries", () => {
    getNotesRequest
      .mockRejectedValueOnce(apiError(500, "Server error"))
      .mockResolvedValueOnce(notes);
    renderDashboard();
    return screen.findByRole("alert").then((alert) => {
      expect(alert).toHaveTextContent("Server error");
      fireEvent.click(screen.getByRole("button", { name: "Try again" }));
      return screen.findByText("Meeting notes");
    });
  });

  it("links to the new note page", () => {
    getNotesRequest.mockResolvedValue([]);
    renderDashboard();
    expect(screen.getByRole("link", { name: "New note" })).toHaveAttribute(
      "href",
      "/notes/new",
    );
    return screen.findByText("No notes yet");
  });
});
