import useAuth from "../hooks/useAuth.js";

/**
 * Temporary dashboard that proves login works. Replaced by the notes list later.
 * @returns {JSX.Element}
 */
const Dashboard = () => {
  const { user, logout } = useAuth();

  return (
    <main className="mx-auto max-w-[1200px] p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-medium">Hello, {user.name}</h1>
        <button
          onClick={logout}
          className="rounded-control bg-harvest-flame px-6 py-3 font-semibold text-paper-white shadow-button hover:brightness-90"
        >
          Log out
        </button>
      </div>
    </main>
  );
};

export default Dashboard;
