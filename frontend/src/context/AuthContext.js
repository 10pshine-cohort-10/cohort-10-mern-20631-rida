import { createContext } from "react";

/**
 * @typedef {Object} AuthContextValue
 * @property {import("../api/auth.js").AuthUser | null} user
 * @property {boolean} loading - True while a saved session is being restored.
 * @property {(name: string, email: string, password: string) => Promise<void>} signup
 * @property {(email: string, password: string) => Promise<void>} login
 * @property {() => Promise<void>} logout
 */

/** @type {import("react").Context<AuthContextValue | null>} */
export const AuthContext = createContext(null);
