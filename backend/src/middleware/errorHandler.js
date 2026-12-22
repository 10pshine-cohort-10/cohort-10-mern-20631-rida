/**
 * Responds with 404 for routes that don't exist.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @returns {void}
 */
export const notFound = (req, res) => {
  res.status(404).json({ message: "Route not found" });
};

/**
 * Maps a known error type to an HTTP status and a client-safe message.
 * @param {any} err
 * @returns {{status: number, message: string}}
 */
const toResponse = (err) => {
  if (err.type === "entity.parse.failed") {
    return { status: 400, message: "Invalid JSON body" };
  }
  if (err.type === "entity.too.large") {
    return { status: 413, message: "Request body too large" };
  }
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors ?? {}).map((e) => e.message);
    return { status: 400, message: messages.join(", ") || "Validation failed" };
  }
  if (err.name === "CastError") {
    return { status: 400, message: "Invalid value" };
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern ?? {})[0];
    return {
      status: 409,
      message:
        field === "email" ? "Email already registered" : "Duplicate value",
    };
  }
  if (err instanceof URIError) {
    return { status: 400, message: "Invalid request URL" };
  }
  // Safe, client-facing errors from Express/body-parser (e.g. 415 unsupported charset)
  if (err.expose && err.status >= 400 && err.status < 500) {
    return { status: err.status, message: err.message };
  }
  return { status: 500, message: "Server error" };
};

/**
 * Global error handler. Logs the error with Pino and sends a safe JSON response.
 * Must be registered after all routes and keep its 4 parameters.
 * @param {any} err
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @returns {void}
 */
export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const { status, message } = toResponse(err);
  if (status >= 500) {
    req.log.error({ err }, "Unhandled error");
  } else {
    req.log.warn({ status }, message);
  }
  res.status(status).json({ message });
};
