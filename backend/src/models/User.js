import mongoose from "mongoose";
import bcrypt from "bcryptjs";

/**
 * @typedef {Object} UserDoc
 * @property {string} name
 * @property {string} email
 * @property {string} password - bcrypt hash, hidden from queries by default.
 * @property {(candidate: string) => Promise<boolean>} comparePassword
 */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 6, select: false },
    // select: false excludes the field from query results by default to prevent sensitive data from accidentally leaking in API responses.
  },
  { timestamps: true },
);

/** Hashes the password before saving when it has changed.
 * @returns {Promise<void>}
 * @throws {Error} If hashing fails.
 */
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  try {
    this.password = await bcrypt.hash(this.password, 10);
  } catch (err) {
    console.error("Password hashing failed:", err.message);
    throw err;
  }
});

/**
 * Compares a plain-text password with the stored hash.
 * @param {string} candidate - Plain-text password to check.
 * @returns {Promise<boolean>} True if it matches.
 */
userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model("User", userSchema);
