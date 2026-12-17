import { useContext } from "react";
import { AuthContext } from "../context/AuthContext.js";

/**
 * Returns the auth context. Must be used inside AuthProvider.
 * @returns {import("../context/AuthContext.js").AuthContextValue}
 */
const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};

export default useAuth;
