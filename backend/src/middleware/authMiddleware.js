import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * Express request after `protect` has attached the logged-in user.
 * @typedef {import("express").Request & {user: import("../models/User.js").UserDoc & {_id: import("mongoose").Types.ObjectId}}} AuthRequest
 */

/**
 * Verifies the Bearer token and attaches the user to req.user.
 * @param {import("express").Request} req
 * @param {import("express").Response} res - 401 if the token is missing, invalid or expired.
 * @param {import("express").NextFunction} next
 * @returns {Promise<void>}
 */
const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized, token missing" });
    }

    const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({ message: "Not authorized, invalid or expired token" });
    }
    next(err);
  }
};

export default protect;
