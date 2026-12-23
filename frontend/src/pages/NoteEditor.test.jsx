import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import {
  createNoteRequest,
  deleteNoteRequest,
  getNoteRequest,
  updateNoteRequest,
} from "../api/notes.js";
import useAuth from "../hooks/useAuth.js";
import { apiError } from "../test/apiError.js";
import NoteEditor from "./NoteEditor.jsx";

jest.mock("../api/notes.js", () => ({
  createNoteRequest: jest.fn(),
  deleteNoteRequest: jest.fn(),
  getNoteRequest: jest.fn(),
  updateNoteRequest: jest.fn(),
}));
jest.mock("../hooks/useAuth.js", () => ({
  __esModule: true,
  default: jest.fn(),
}));

// Tiptap needs a real browser, so the page is tested with a plain textarea instead
jest.mock("../components/RichTextEditor.jsx", () => {
  const { createElement } = require("react");
  return {
    __esModule: true,
    default: ({ initialContent, onChange }) =>
      createElement("textarea", {
        "aria-label": "Note content",
        defaultValue: initialContent,
        onChange: (e) => onChange(e.target.value),
      }),
  };
});

/**
 * Renders the editor at a path, with a stand-in dashboard route.
 * @param {string} path
 * @returns {import("@testing-library/react").RenderResult}
 */
const renderEditor = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/notes/new" element={<NoteEditor />} />
        <Route path="/notes/:id" element={<NoteEditor />} />
        <Route path="/dashboard" element={<p>Dashboard page</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe("NoteEditor page", () => {
  beforeEach(() => {
    useAuth.mockReturnValue({ user: { name: "Rida" }, logout: jest.fn() });
  });

  describe("creating a note", () => {
    it("shows an empty form without a delete button", () => {
      renderEditor("/notes/new");
      expect(
        screen.getByRole("heading", { name: "New note" }),
      ).toBeInTheDocument();
      expect(screen.getByLabelText("Title")).toHaveValue("");
      expect(
        screen.queryByRole("button", { name: "Delete" }),
      ).not.toBeInTheDocument();
    });

    it("saves the note and returns to the dashboard", () => {
      createNoteRequest.mockResolvedValue({});
      renderEditor("/notes/new");
      fireEvent.change(screen.getByLabelText("Title"), {
        target: { value: "  My note  " },
      });
      fireEvent.change(screen.getByLabelText("Note content"), {
        target: { value: "<p>Hello</p>" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Save note" }));
      return screen.findByText("Dashboard page").then(() => {
        expect(createNoteRequest).toHaveBeenCalledWith(
          "My note",
          "<p>Hello</p>",
        );
      });
    });

    it("rejects a blank title", () => {
      renderEditor("/notes/new");
      fireEvent.change(screen.getByLabelText("Title"), {
        target: { value: "   " },
      });
      fireEvent.click(screen.getByRole("button", { name: "Save note" }));
      return screen.findByRole("alert").then((alert) => {
        expect(alert).toHaveTextContent("Title is required");
        expect(createNoteRequest).not.toHaveBeenCalled();
      });
    });

    it("shows the server's error when saving fails", () => {
      createNoteRequest.mockRejectedValue(
        apiError(400, "Title or content is too long"),
      );
      renderEditor("/notes/new");
      fireEvent.change(screen.getByLabelText("Title"), {
        target: { value: "Note" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Save note" }));
      return screen.findByRole("alert").then((alert) => {
        expect(alert).toHaveTextContent("Title or content is too long");
        expect(screen.queryByText("Dashboard page")).not.toBeInTheDocument();
      });
    });
  });

  describe("editing a note", () => {
    const note = { id: "n1", title: "Old title", content: "<p>Old</p>" };

    beforeEach(() => {
      getNoteRequest.mockResolvedValue(note);
    });

    it("loads the note into the form", () => {
      renderEditor("/notes/n1");
      expect(screen.getByText("Loading note...")).toBeInTheDocument();
      return screen.findByDisplayValue("Old title").then(() => {
        expect(getNoteRequest).toHaveBeenCalledWith("n1");
        expect(
          screen.getByRole("heading", { name: "Edit note" }),
        ).toBeInTheDocument();
        expect(screen.getByLabelText("Note content")).toHaveValue("<p>Old</p>");
      });
    });

    it("saves the changes and returns to the dashboard", () => {
      updateNoteRequest.mockResolvedValue({});
      renderEditor("/notes/n1");
      return screen
        .findByDisplayValue("Old title")
        .then(() => {
          fireEvent.change(screen.getByLabelText("Title"), {
            target: { value: "New title" },
          });
          fireEvent.click(screen.getByRole("button", { name: "Save note" }));
          return screen.findByText("Dashboard page");
        })
        .then(() => {
          expect(updateNoteRequest).toHaveBeenCalledWith("n1", {
            title: "New title",
            content: "<p>Old</p>",
          });
        });
    });

    it("asks for confirmation before deleting", () => {
      deleteNoteRequest.mockResolvedValue();
      renderEditor("/notes/n1");
      return screen
        .findByDisplayValue("Old title")
        .then(() => {
          fireEvent.click(screen.getByRole("button", { name: "Delete" }));
          expect(screen.getByText("Delete this note?")).toBeInTheDocument();
          fireEvent.click(screen.getByRole("button", { name: "Keep" }));
          expect(
            screen.queryByText("Delete this note?"),
          ).not.toBeInTheDocument();
          expect(deleteNoteRequest).not.toHaveBeenCalled();

          fireEvent.click(screen.getByRole("button", { name: "Delete" }));
          fireEvent.click(screen.getByRole("button", { name: "Yes, delete" }));
          return screen.findByText("Dashboard page");
        })
        .then(() => {
          expect(deleteNoteRequest).toHaveBeenCalledWith("n1");
        });
    });

    it("shows an error and a way back when the note cannot be loaded", () => {
      getNoteRequest.mockRejectedValue(apiError(404, "Note not found"));
      renderEditor("/notes/missing");
      return screen.findByRole("alert").then((alert) => {
        expect(alert).toHaveTextContent("Note not found");
        expect(
          screen.getByRole("link", { name: "Back to dashboard" }),
        ).toHaveAttribute("href", "/dashboard");
      });
    });
  });
});
