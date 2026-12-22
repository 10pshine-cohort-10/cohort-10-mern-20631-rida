import "dotenv/config";
import Note from "../src/models/Note.js";
import User from "../src/models/User.js";
import { closeTestDb, connectTestDb } from "./helpers/db.js";

process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "silent";
process.env.JWT_SECRET ??= "test-secret";
process.env.JWT_EXPIRES_IN ??= "1h";

/** Mocha root hooks: one test-database connection for the whole run. */
export const mochaHooks = {
  /**
   * Connects and makes sure the unique indexes exist before any test runs.
   * @returns {Promise<unknown>}
   */
  beforeAll() {
    return connectTestDb().then(() => Promise.all([User.init(), Note.init()]));
  },
  /**
   * Drops the test database and disconnects.
   * @returns {Promise<void>}
   */
  afterAll() {
    return closeTestDb();
  },
};
