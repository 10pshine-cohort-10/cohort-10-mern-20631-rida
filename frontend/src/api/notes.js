import api from "./axios.js";

/** @typedef {{id: string, title: string, content: string, createdAt: string, updatedAt: string}} Note */

/**
 * Fetches the logged-in user's notes, most recently updated first.
 * @returns {Promise<Note[]>}
 */
export const getNotesRequest = () =>
  api.get("/notes").then((res) => res.data.notes);
