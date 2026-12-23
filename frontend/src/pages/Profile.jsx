import { Link } from "react-router-dom";
import AppHeader from "../components/AppHeader.jsx";
import useAuth from "../hooks/useAuth.js";

/**
 * Builds up to two letters of initials from a name.
 * @param {string} name
 * @returns {string}
 */
const getInitials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => [...part][0].toUpperCase())
    .join("");

/**
 * Profile page: shows the logged-in user's details and a logout button.
 * @returns {JSX.Element | null}
 */
const Profile = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-[600px] px-6 py-10">
        <Link
          to="/dashboard"
          className="text-sm font-medium text-harvest-flame hover:underline"
        >
          ← Back to dashboard
        </Link>

        <div className="mt-6 rounded-card bg-paper-white p-8 shadow-card sm:p-10">
          <div className="flex items-center gap-5">
            <div
              aria-hidden="true"
              className="flex size-16 shrink-0 items-center justify-center rounded-full bg-marigold-glow text-xl font-semibold text-harvest-flame"
            >
              {getInitials(user.name)}
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-medium">{user.name}</h1>
              <p className="truncate text-warm-stone">{user.email}</p>
            </div>
          </div>

          <button
            onClick={logout}
            className="mt-8 w-full rounded-control bg-harvest-flame px-6 py-3 font-semibold text-paper-white shadow-button hover:brightness-90"
          >
            Log out
          </button>
        </div>
      </main>
    </>
  );
};

export default Profile;
