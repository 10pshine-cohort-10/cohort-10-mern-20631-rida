import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

/**
 * Allows access only to logged-in users; others go to /login.
 * @returns {JSX.Element}
 */
const ProtectedRoute = () => {
  const { user, loading } = useAuth();
  if (loading)
    return <p className="p-10 text-center text-warm-stone">Loading...</p>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
