import pino from "pino";

const isProduction = process.env.NODE_ENV === "production";

/**
 * Application-wide Pino logger.
 * Pretty output in development, JSON in production. Auth headers are redacted.
 */
const logger = pino({
  level: process.env.LOG_LEVEL || (isProduction ? "info" : "debug"),
  redact: ["req.headers.authorization", "req.headers.cookie"],
  ...(isProduction
    ? {}
    : { transport: { target: "pino-pretty", options: { colorize: true } } }),
});

export default logger;
