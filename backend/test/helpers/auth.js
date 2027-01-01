import request from "supertest";
import app from "../../src/app.js";

/** Default user used across the tests. */
export const defaultUser = {
  name: "Test User",
  email: "test@example.com",
  password: "123456",
};

/**
 * Builds the Authorization header for a token.
 * @param {string} token
 * @returns {{Authorization: string}}
 */
export const bearer = (token) => ({ Authorization: `Bearer ${token}` });

/**
 * Signs a user up through the API.
 * @param {Record<string, unknown>} [overrides] - Fields that replace the defaults.
 * @returns {Promise<import("supertest").Response>}
 */
export const signup = (overrides = {}) =>
  request(app)
    .post("/api/auth/signup")
    .send({ ...defaultUser, ...overrides });

/**
 * Signs a user up and resolves with their token.
 * @param {Record<string, unknown>} [overrides]
 * @returns {Promise<string>}
 */
export const registerUser = (overrides = {}) =>
  signup(overrides).then((res) => res.body.token);
