import express from "express";
import cors from "cors";
import requestLogger from "./middleware/requestLogger.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";

const app = express();

app.use(requestLogger);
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
app.use("/api/notes", noteRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
