import mongoose from "mongoose";

/**
 * Connects to the test database. Refuses to run against the real database.
 * @returns {Promise<typeof mongoose>}
 */
export const connectTestDb = () => {
  const uri = process.env.MONGO_URI_TEST;
  if (!uri || uri === process.env.MONGO_URI) {
    return Promise.reject(
      new Error("MONGO_URI_TEST must be set and different from MONGO_URI"),
    );
  }
  return mongoose.connect(uri);
};

/**
 * Drops the test database and disconnects.
 * @returns {Promise<void>}
 */
export const closeTestDb = () =>
  mongoose.connection.dropDatabase().then(() => mongoose.disconnect());
