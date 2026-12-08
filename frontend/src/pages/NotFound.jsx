import { Link } from "react-router-dom";

/**
 * Fallback page for unknown routes.
 * @returns {JSX.Element}
 */
const NotFound = () => (
  <main className="flex min-h-screen flex-col items-center justify-center gap-4">
    <h1 className="text-3xl font-semibold">Page not found</h1>
    <Link to="/" className="font-medium text-harvest-flame hover:underline">
      Back to home
    </Link>
  </main>
);

export default NotFound;
