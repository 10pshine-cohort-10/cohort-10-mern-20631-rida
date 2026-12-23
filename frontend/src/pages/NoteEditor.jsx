import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  createNoteRequest,
  deleteNoteRequest,
  getNoteRequest,
  updateNoteRequest,
} from "../api/notes.js";
import AppHeader from "../components/AppHeader.jsx";
import FormInput from "../components/FormInput.jsx";
import RichTextEditor from "../components/RichTextEditor.jsx";
import getErrorMessage from "../utils/getErrorMessage.js";

/**
 * Create, edit and delete a note. Used for /notes/new and /notes/:id.
 * @returns {JSX.Element}
 */
const NoteEditorForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [initialContent, setInitialContent] = useState("");
  const [status, setStatus] = useState(id ? "loading" : "ready"); // "loading" | "ready" | "error"
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // True while this editor is on screen, so a slow request can't navigate a different editor
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Load the note when editing an existing one
  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    const loadNote = async () => {
      try {
        const note = await getNoteRequest(id);
        if (cancelled) return;
        setTitle(note.title);
        setContent(note.content);
        setInitialContent(note.content);
        setStatus("ready");
      } catch (err) {
        if (cancelled) return;
        setError(getErrorMessage(err));
        setStatus("error");
      }
    };

    loadNote();
    return () => {
      cancelled = true;
    };
  }, [id]);

  /** @param {import("react").FormEvent<HTMLFormElement>} e */
  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setError("");
    setSaving(true);
    try {
      if (id) {
        await updateNoteRequest(id, { title: title.trim(), content });
      } else {
        await createNoteRequest(title.trim(), content);
      }
      if (mountedRef.current) navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setError("");
    setSaving(true);
    try {
      await deleteNoteRequest(id);
      if (mountedRef.current) navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err));
      setConfirmingDelete(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-[900px] px-6 py-10">
        <h1 className="text-3xl font-medium">
          {id ? "Edit note" : "New note"}
        </h1>

        {status === "loading" && (
          <p className="mt-8 text-warm-stone">Loading note...</p>
        )}

        {status === "error" && (
          <div role="alert" className="mt-8 flex flex-col items-start gap-3">
            <p className="text-red-700">{error}</p>
            <Link
              to="/dashboard"
              className="font-medium text-harvest-flame hover:underline"
            >
              Back to dashboard
            </Link>
          </div>
        )}

        {status === "ready" && (
          <form onSubmit={handleSave} className="mt-8 flex flex-col gap-6">
            <FormInput
              label="Title"
              id="title"
              name="title"
              placeholder="Give your note a title"
              maxLength={200}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError("");
              }}
              disabled={saving}
              required
            />

            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">Content</p>
              <RichTextEditor
                initialContent={initialContent}
                onChange={setContent}
                disabled={saving}
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-control bg-harvest-flame px-6 py-3 font-semibold text-paper-white shadow-button hover:brightness-90 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save note"}
                </button>
                <Link
                  to="/dashboard"
                  className="rounded-control border border-bone px-6 py-3 font-semibold hover:bg-paper-white"
                >
                  Cancel
                </Link>
              </div>

              {id && !confirmingDelete && (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  disabled={saving}
                  className="rounded-control border border-bone px-5 py-3 text-sm font-semibold text-red-700 hover:bg-paper-white disabled:opacity-60"
                >
                  Delete
                </button>
              )}

              {id && confirmingDelete && (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-warm-stone">
                    Delete this note?
                  </span>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={saving}
                    className="rounded-control bg-red-700 px-5 py-3 text-sm font-semibold text-paper-white hover:brightness-90 disabled:opacity-60"
                  >
                    Yes, delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    disabled={saving}
                    className="rounded-control border border-bone px-5 py-3 text-sm font-semibold hover:bg-paper-white"
                  >
                    Keep
                  </button>
                </div>
              )}
            </div>
          </form>
        )}
      </main>
    </>
  );
};

/**
 * Remounts the editor whenever the route's note id changes,
 * so no state or pending request leaks from one note to another.
 * @returns {JSX.Element}
 */
const NoteEditor = () => {
  const { id } = useParams();
  return <NoteEditorForm key={id ?? "new"} />;
};

export default NoteEditor;
