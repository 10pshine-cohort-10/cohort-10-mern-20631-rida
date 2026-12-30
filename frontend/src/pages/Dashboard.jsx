import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getNotesRequest } from "../api/notes.js";
import AppHeader from "../components/AppHeader.jsx";
import NoteCard from "../components/NoteCard.jsx";
import getErrorMessage from "../utils/getErrorMessage.js";

/**
 * Dashboard: lists the user's notes with loading, empty and error states.
 * @returns {JSX.Element}
 */
const Dashboard = () => {
  const [notes, setNotes] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [error, setError] = useState("");

  const loadNotes = useCallback(async () => {
    try {
      setNotes(await getNotesRequest());
      setStatus("ready");
    } catch (err) {
      setError(getErrorMessage(err));
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const handleRetry = () => {
    setStatus("loading");
    loadNotes();
  };

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-[1200px] px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-medium">Your notes</h1>
            {status === "ready" && (
              <p className="mt-1 text-warm-stone">
                {notes.length} {notes.length === 1 ? "note" : "notes"}
              </p>
            )}
          </div>
          <Link
            to="/notes/new"
            className="rounded-control bg-harvest-flame px-6 py-3 font-semibold text-paper-white shadow-button hover:brightness-90"
          >
            New note
          </Link>
        </div>

        <div className="mt-8">
          {status === "loading" && (
            <p className="text-warm-stone">Loading your notes...</p>
          )}

          {status === "error" && (
            <div role="alert" className="flex flex-col items-start gap-3">
              <p className="text-red-700">{error}</p>
              <button
                onClick={handleRetry}
                className="rounded-control border border-bone px-5 py-2 text-sm font-semibold hover:bg-paper-white"
              >
                Try again
              </button>
            </div>
          )}

          {status === "ready" && notes.length === 0 && (
            <div className="rounded-card bg-paper-white p-10 text-center shadow-card">
              <h2 className="text-xl font-medium">No notes yet</h2>
              <p className="mt-2 text-warm-stone">
                Create your first note to see it here.
              </p>
            </div>
          )}

          {status === "ready" && notes.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {notes.map((note) => (
                <NoteCard key={note.id} note={note} />
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
};

export default Dashboard;
