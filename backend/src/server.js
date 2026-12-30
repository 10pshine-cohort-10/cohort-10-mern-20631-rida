/**
 * @file Server entry point: validates env, connects to MongoDB, then starts Express.
 */
import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";
import logger from "./config/logger.js";
import validateEnv from "./config/validateEnv.js";

try {
  validateEnv();
  await connectDB();
  app.listen(process.env.PORT, (err) => {
    if (err) {
      logger.fatal({ err }, "Failed to start server");
      process.exit(1);
    }
    logger.info(`Server listening on port ${process.env.PORT}`);
  });
} catch (err) {
  logger.fatal({ err }, "Startup failed");
  process.exit(1);
}

/**
 * Logs promise rejections that nothing handled.
 * @param {unknown} reason
 * @returns {void}
 */
const handleUnhandledRejection = (reason) => {
  logger.error({ err: reason }, "Unhandled promise rejection");
};

process.on("unhandledRejection", handleUnhandledRejection);
