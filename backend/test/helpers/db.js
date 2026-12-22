import mongoose from "mongoose";

const DB_NAME_PATTERN = /^mongodb(?:\+srv)?:\/\/[^/]+\/([^/?]+)/;

/**
 * Extracts the database name from a MongoDB connection string.
 * @param {string | undefined} uri
 * @returns {string | null} The database name, or null when none is given.
 */
export const getDbName = (uri) => {
  const match = DB_NAME_PATTERN.exec(uri ?? "");
  return match ? match[1] : null;
};

/**
 * Connects to the test database. Refuses to run unless the database name
 * contains "test" and differs from the application database.
 * @returns {Promise<typeof mongoose>}
 */
export const connectTestDb = () => {
  const testName = getDbName(process.env.MONGO_URI_TEST);
  const appName = getDbName(process.env.MONGO_URI);
  if (!testName || !/test/i.test(testName) || testName === appName) {
    return Promise.reject(
      new Error(
        'MONGO_URI_TEST must name a database containing "test" that differs from MONGO_URI',
      ),
    );
  }
  return mongoose.connect(process.env.MONGO_URI_TEST);
};

/**
 * Drops the test database (only if its name contains "test") and disconnects.
 * @returns {Promise<void>}
 */
export const closeTestDb = () => {
  if (!/test/i.test(mongoose.connection.name)) return mongoose.disconnect();
  return mongoose.connection.dropDatabase().then(() => mongoose.disconnect());
};
