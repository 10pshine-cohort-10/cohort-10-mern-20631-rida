import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

/**
 * Top bar for logged-in pages: brand link, user name and logout.
 * @returns {JSX.Element}
 */
const AppHeader = () => {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-mist-gray bg-paper-white">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4">
        <Link to="/dashboard" className="text-lg font-semibold">
          Notes App
        </Link>
        <div className="flex items-center gap-4">
          <Link
            to="/profile"
            className="max-w-[10rem] truncate text-sm font-medium text-warm-stone hover:text-ink-black"
          >
            {user?.name}
          </Link>
          <button
            onClick={logout}
            className="rounded-control border border-bone px-5 py-2 text-sm font-semibold hover:bg-cream-canvas"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
