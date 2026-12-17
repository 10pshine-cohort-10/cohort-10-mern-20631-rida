import { Router } from "express";
import {
  createNote,
  deleteNote,
  getNoteById,
  getNotes,
  updateNote,
} from "../controllers/noteController.js";
import protect from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect); // every notes route requires login

router.route("/").get(getNotes).post(createNote);
router.route("/:id").get(getNoteById).patch(updateNote).delete(deleteNote);

export default router;
