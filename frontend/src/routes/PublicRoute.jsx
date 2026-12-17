import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

/**
 * For login/signup pages: logged-in users are sent to /dashboard.
 * @returns {JSX.Element}
 */
const PublicRoute = () => {
  const { user, loading } = useAuth();
  if (loading)
    return <p className="p-10 text-center text-warm-stone">Loading...</p>;
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
};

export default PublicRoute;
