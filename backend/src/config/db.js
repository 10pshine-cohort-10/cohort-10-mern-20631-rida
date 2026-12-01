import mongoose from "mongoose";

/**
 * Connects to MongoDB using MONGO_URI.
 * @returns {Promise<void>}
 * @throws {Error} If the connection fails.
 */
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    throw err;
  }
};

export default connectDB;
