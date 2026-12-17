import Note from "../models/Note.js";
import sanitizeContent from "../utils/sanitizeContent.js";

const MAX_TITLE = 200;
const MAX_CONTENT = 50000;

/**
 * Checks that a value looks like a MongoDB ObjectId.
 * @param {string} id
 * @returns {boolean}
 */
const isValidId = (id) => /^[0-9a-f]{24}$/i.test(id);

/**
 * Picks the note fields that are safe to send to the client.
 * @param {import("../models/Note.js").NoteDoc & {_id: import("mongoose").Types.ObjectId, createdAt: Date, updatedAt: Date}} note
 * @returns {{id: import("mongoose").Types.ObjectId, title: string, content: string, createdAt: Date, updatedAt: Date}}
 */
const noteResponse = (note) => ({
  id: note._id,
  title: note.title,
  content: note.content,
  createdAt: note.createdAt,
  updatedAt: note.updatedAt,
});

/**
 * Creates a note for the logged-in user.
 * @param {import("../middleware/authMiddleware.js").AuthRequest} req
 * @param {import("express").Response} res - 201 with the note, or 400.
 * @param {import("express").NextFunction} next - Passes unexpected errors to the global handler.
 * @returns {Promise<void>}
 */
export const createNote = async (req, res, next) => {
  try {
    const { title, content = "" } = req.body ?? {};
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "Title is required" });
    }
    if (typeof content !== "string") {
      return res.status(400).json({ message: "Invalid content" });
    }

    if (title.trim().length > MAX_TITLE || content.length > MAX_CONTENT) {
      return res.status(400).json({ message: "Title or content is too long" });
    }
    const cleanContent = sanitizeContent(content);
    if (cleanContent.length > MAX_CONTENT) {
      return res.status(400).json({ message: "Title or content is too long" });
    }

    const note = await Note.create({
      title: title.trim(),
      content: cleanContent,
      user: req.user._id,
    });

    req.log.info({ userId: req.user._id, noteId: note._id }, "Note created");
    res.status(201).json({ note: noteResponse(note) });
  } catch (err) {
    next(err);
  }
};

/**
 * Lists the logged-in user's notes, most recently updated first.
 * @param {import("../middleware/authMiddleware.js").AuthRequest} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next - Passes unexpected errors to the global handler.
 * @returns {Promise<void>}
 */
export const getNotes = async (req, res, next) => {
  try {
    const notes = await Note.find({ user: req.user._id }).sort({
      updatedAt: -1,
    });
    res.json({ notes: notes.map(noteResponse) });
  } catch (err) {
    next(err);
  }
};

/**
 * Returns one of the logged-in user's notes.
 * @param {import("../middleware/authMiddleware.js").AuthRequest} req - Params: id.
 * @param {import("express").Response} res - 200 with the note, or 400/404.
 * @param {import("express").NextFunction} next - Passes unexpected errors to the global handler.
 * @returns {Promise<void>}
 */
export const getNoteById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }

    const note = await Note.findOne({ _id: id, user: req.user._id });
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }
    res.json({ note: noteResponse(note) });
  } catch (err) {
    next(err);
  }
};

/**
 * Updates the title and/or content of one of the user's notes.
 * @param {import("../middleware/authMiddleware.js").AuthRequest} req - Params: id. Body: title and/or content.
 * @param {import("express").Response} res - 200 with the note, or 400/404.
 * @param {import("express").NextFunction} next - Passes unexpected errors to the global handler.
 * @returns {Promise<void>}
 */
export const updateNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }

    const { title, content } = req.body ?? {};
    const updates = {};

    if (title !== undefined) {
      if (
        typeof title !== "string" ||
        !title.trim() ||
        title.trim().length > MAX_TITLE
      ) {
        return res.status(400).json({ message: "Invalid title" });
      }
      updates.title = title.trim();
    }
    if (content !== undefined) {
      if (typeof content !== "string" || content.length > MAX_CONTENT) {
        return res.status(400).json({ message: "Invalid content" });
      }
      const cleanContent = sanitizeContent(content);
      if (cleanContent.length > MAX_CONTENT) {
        return res.status(400).json({ message: "Content is too long" });
      }
      updates.content = cleanContent;
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    const note = await Note.findOneAndUpdate(
      { _id: id, user: req.user._id },
      updates,
      { new: true, runValidators: true },
    );
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }
    req.log.info({ userId: req.user._id, noteId: note._id }, "Note updated");
    res.json({ note: noteResponse(note) });
  } catch (err) {
    next(err);
  }
};

/**
 * Deletes one of the logged-in user's notes.
 * @param {import("../middleware/authMiddleware.js").AuthRequest} req - Params: id.
 * @param {import("express").Response} res - 200 with a message, or 400/404.
 * @param {import("express").NextFunction} next - Passes unexpected errors to the global handler.
 * @returns {Promise<void>}
 */
export const deleteNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }

    const note = await Note.findOneAndDelete({ _id: id, user: req.user._id });
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }
    req.log.info({ userId: req.user._id, noteId: note._id }, "Note deleted");
    res.json({ message: "Note deleted" });
  } catch (err) {
    next(err);
  }
};
