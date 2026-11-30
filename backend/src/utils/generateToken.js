import jwt from "jsonwebtoken";

/**
 * Signs a JWT for the given user.
 * @param {import("mongoose").Types.ObjectId} userId - The user's id.
 * @returns {string} Signed JWT.
 */
const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

export default generateToken;
