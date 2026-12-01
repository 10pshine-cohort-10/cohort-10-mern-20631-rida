import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

/**
 * Picks the user fields that are safe to send to the client.
 * @param {import("../models/User.js").UserDoc & {_id: import("mongoose").Types.ObjectId}} user
 * @returns {{id: import("mongoose").Types.ObjectId, name: string, email: string}}
 */
const userResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});

/**
 * Registers a new user and returns a token.
 * @param {import("express").Request} req - Body: name, email, password.
 * @param {import("express").Response} res - 201 with user and token, or 400/409/500.
 * @returns {Promise<void>}
 */
export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email and password are required" });
    }
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res
        .status(400)
        .json({ message: "Invalid name, email or password" });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }
    if (Buffer.byteLength(password, "utf8") > 72) {
      return res
        .status(400)
        .json({ message: "Password must be at most 72 bytes" });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const user = new User({ name, email, password });
    const token = generateToken(user._id);
    await user.save();
    res.status(201).json({ user: userResponse(user), token });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * Logs a user in and returns a token.
 * @param {import("express").Request} req - Body: email, password.
 * @param {import("express").Response} res - 200 with user and token, or 400/401/500.
 * @returns {Promise<void>}
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password",
    );
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({ user: userResponse(user), token: generateToken(user._id) });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * Logs the user out. JWTs are stateless, so the client discards its token.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @returns {void}
 */
export const logout = (req, res) => {
  res.json({ message: "Logged out successfully" });
};

/**
 * Returns the currently authenticated user.
 * @param {import("express").Request & {user: object}} req - Set by the protect middleware.
 * @param {import("express").Response} res
 * @returns {void}
 */
export const getMe = (req, res) => {
  res.json({ user: userResponse(req.user) });
};
