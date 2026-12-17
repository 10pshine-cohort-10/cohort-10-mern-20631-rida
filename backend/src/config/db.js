import mongoose from "mongoose";
import logger from "./logger.js";

/**
 * Connects to MongoDB using MONGO_URI.
 * @returns {Promise<void>}
 * @throws {Error} If the connection fails.
 */
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    logger.info("MongoDB connected");
  } catch (err) {
    logger.error({ err }, "MongoDB connection failed");
    throw err;
  }
};

export default connectDB;
