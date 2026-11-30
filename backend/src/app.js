import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

/**
 * Health check endpoint.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @returns {void}
 */
app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);

export default app;
