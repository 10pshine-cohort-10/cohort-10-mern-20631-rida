import api from "./axios.js";

/** @typedef {{id: string, title: string, content: string, createdAt: string, updatedAt: string}} Note */

/**
 * Fetches the logged-in user's notes, most recently updated first.
 * @returns {Promise<Note[]>}
 */
export const getNotesRequest = () =>
  api.get("/notes").then((res) => res.data.notes);

/**
 * Fetches one note.
 * @param {string} id
 * @returns {Promise<Note>}
 */
export const getNoteRequest = (id) =>
  api.get(`/notes/${encodeURIComponent(id)}`).then((res) => res.data.note);

/**
 * Creates a note.
 * @param {string} title
 * @param {string} content - HTML from the editor.
 * @returns {Promise<Note>}
 */
export const createNoteRequest = (title, content) =>
  api.post("/notes", { title, content }).then((res) => res.data.note);

/**
 * Updates a note's title and/or content.
 * @param {string} id
 * @param {{title?: string, content?: string}} changes
 * @returns {Promise<Note>}
 */
export const updateNoteRequest = (id, changes) =>
  api
    .patch(`/notes/${encodeURIComponent(id)}`, changes)
    .then((res) => res.data.note);

/**
 * Deletes a note.
 * @param {string} id
 * @returns {Promise<void>}
 */
export const deleteNoteRequest = (id) =>
  api.delete(`/notes/${encodeURIComponent(id)}`).then(() => {});
