import pinoHttp from "pino-http";
import logger from "../config/logger.js";

/**
 * Logs every HTTP request and response (method, url, status, duration)
 * and adds a per-request logger at `req.log`. The /health check is skipped.
 */
const requestLogger = pinoHttp({
  logger,
  autoLogging: { ignore: (req) => req.url === "/health" },
  /**
   * Chooses the log level from the response status.
   * @param {import("http").IncomingMessage} req
   * @param {import("http").ServerResponse} res
   * @param {Error | undefined} err
   * @returns {"info" | "warn" | "error"}
   */
  customLogLevel: (req, res, err) => {
    if (err || res.statusCode >= 500) return "error";
    if (res.statusCode >= 400) return "warn";
    return "info";
  },
  serializers: {
    req: (req) => ({ id: req.id, method: req.method, url: req.url }),
    res: (res) => ({ statusCode: res.statusCode }),
  },
});

export default requestLogger;
