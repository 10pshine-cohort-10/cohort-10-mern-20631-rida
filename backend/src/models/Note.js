import mongoose from "mongoose";

/**
 * @typedef {Object} NoteDoc
 * @property {string} title
 * @property {string} content
 * @property {import("mongoose").Types.ObjectId} user - Owner of the note.
 */
const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, default: "" },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Note", noteSchema);
