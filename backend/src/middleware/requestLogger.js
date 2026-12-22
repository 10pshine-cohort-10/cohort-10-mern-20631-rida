import pinoHttp from "pino-http";
import logger from "../config/logger.js";

/**
 * Logs every HTTP request and response (method, url, status, duration)
 * and adds a per-request logger at `req.log`. The /health check is skipped.
 */
const requestLogger = pinoHttp({
  logger,
  autoLogging: {
    /**
     * Skips logging for the health check.
     * @param {import("http").IncomingMessage} req
     * @returns {boolean}
     */
    ignore: (req) => req.url === "/health",
  },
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
    /**
     * Keeps only safe request fields in the log.
     * @param {import("http").IncomingMessage & {id: string}} req
     * @returns {{id: string, method: string | undefined, url: string | undefined}}
     */
    req: (req) => ({ id: req.id, method: req.method, url: req.url }),
    /**
     * Keeps only the status code of the response.
     * @param {import("http").ServerResponse} res
     * @returns {{statusCode: number}}
     */
    res: (res) => ({ statusCode: res.statusCode }),
  },
});

export default requestLogger;
