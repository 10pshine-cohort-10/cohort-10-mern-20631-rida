import api from "./axios.js";
import {
  createNoteRequest,
  deleteNoteRequest,
  getNoteRequest,
  getNotesRequest,
  updateNoteRequest,
} from "./notes.js";

jest.mock("./axios.js", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

describe("notes API", () => {
  it("getNotesRequest returns the notes list", () => {
    api.get.mockResolvedValue({ data: { notes: [{ id: "1" }] } });
    return getNotesRequest().then((notes) => {
      expect(api.get).toHaveBeenCalledWith("/notes");
      expect(notes).toEqual([{ id: "1" }]);
    });
  });

  it("getNoteRequest returns one note and encodes the id", () => {
    api.get.mockResolvedValue({ data: { note: { id: "a/b" } } });
    return getNoteRequest("a/b").then((note) => {
      expect(api.get).toHaveBeenCalledWith("/notes/a%2Fb");
      expect(note.id).toBe("a/b");
    });
  });

  it("createNoteRequest posts the title and content", () => {
    api.post.mockResolvedValue({ data: { note: { id: "1", title: "T" } } });
    return createNoteRequest("T", "<p>Body</p>").then((note) => {
      expect(api.post).toHaveBeenCalledWith("/notes", {
        title: "T",
        content: "<p>Body</p>",
      });
      expect(note.title).toBe("T");
    });
  });

  it("updateNoteRequest patches only the given changes", () => {
    api.patch.mockResolvedValue({ data: { note: { id: "1", title: "New" } } });
    return updateNoteRequest("1", { title: "New" }).then((note) => {
      expect(api.patch).toHaveBeenCalledWith("/notes/1", { title: "New" });
      expect(note.title).toBe("New");
    });
  });

  it("deleteNoteRequest deletes the note and resolves with nothing", () => {
    api.delete.mockResolvedValue({ data: { message: "Note deleted" } });
    return deleteNoteRequest("1").then((result) => {
      expect(api.delete).toHaveBeenCalledWith("/notes/1");
      expect(result).toBeUndefined();
    });
  });
});
