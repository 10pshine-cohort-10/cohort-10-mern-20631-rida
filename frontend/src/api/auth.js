import api from "./axios.js";

/** @typedef {{id: string, name: string, email: string}} AuthUser */
/** @typedef {{user: AuthUser, token: string}} AuthResponse */

/**
 * Registers a new user.
 * @param {string} name
 * @param {string} email
 * @param {string} password
 * @returns {Promise<AuthResponse>}
 */
export const signupRequest = (name, email, password) =>
  api.post("/auth/signup", { name, email, password }).then((res) => res.data);

/**
 * Logs a user in.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<AuthResponse>}
 */
export const loginRequest = (email, password) =>
  api.post("/auth/login", { email, password }).then((res) => res.data);

/**
 * Notifies the server of logout.
 * @returns {Promise<void>}
 */
export const logoutRequest = () => api.post("/auth/logout").then(() => {});

/**
 * Fetches the currently authenticated user.
 * @returns {Promise<{user: AuthUser}>}
 */
export const getMeRequest = () => api.get("/auth/me").then((res) => res.data);
