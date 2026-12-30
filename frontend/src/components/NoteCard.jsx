import { Link } from "react-router-dom";
import formatDate from "../utils/formatDate.js";
import htmlToText from "../utils/htmlToText.js";

/**
 * Card showing one note's title, a text preview and its last update date.
 * @param {{note: import("../api/notes.js").Note}} props
 * @returns {JSX.Element}
 */
const NoteCard = ({ note }) => (
  <Link
    to={`/notes/${note.id}`}
    className="flex flex-col gap-3 rounded-card bg-paper-white p-6 shadow-card transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-harvest-flame"
  >
    <h2 className="truncate text-xl font-medium">{note.title}</h2>
    <p className="line-clamp-3 text-warm-stone">
      {htmlToText(note.content) || "No content yet"}
    </p>
    <p className="text-sm text-driftwood">
      Updated {formatDate(note.updatedAt)}
    </p>
  </Link>
);

export default NoteCard;
