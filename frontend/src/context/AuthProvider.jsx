import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext.js";
import {
  getMeRequest,
  loginRequest,
  logoutRequest,
  signupRequest,
} from "../api/auth.js";

/**
 * Provides auth state and actions to the whole app.
 * @param {{children: import("react").ReactNode}} props
 * @returns {JSX.Element}
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("token")),
  );

  // Restore the session if a token is already saved
  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    let cancelled = false;

    const restoreSession = async () => {
      try {
        const data = await getMeRequest();
        if (!cancelled) setUser(data.user);
      } catch (err) {
        // Only an explicit 401 means the token is invalid.
        // Keep it on network/server errors so a reload can retry.
        if (!cancelled && err.response?.status === 401) {
          localStorage.removeItem("token");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep this tab in sync when another tab logs in or out
  useEffect(() => {
    /** @param {StorageEvent} e */
    const handleStorage = async (e) => {
      if (e.key && e.key !== "token") return;
      if (!e.newValue) {
        setUser(null); // token removed in another tab
        return;
      }
      try {
        const data = await getMeRequest();
        setUser(data.user);
      } catch (err) {
        if (err.response?.status === 401) setUser(null);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const signup = useCallback(
    (name, email, password) =>
      signupRequest(name, email, password).then((data) => {
        localStorage.setItem("token", data.token);
        setUser(data.user);
      }),
    [],
  );

  const login = useCallback(
    (email, password) =>
      loginRequest(email, password).then((data) => {
        localStorage.setItem("token", data.token);
        setUser(data.user);
      }),
    [],
  );

  // Clear local state first so logout never waits on the network
  const logout = useCallback(() => {
    const token = localStorage.getItem("token");
    localStorage.removeItem("token");
    setUser(null);
    return logoutRequest(token).catch(() => {}); // best-effort server notification
  }, []);

  const value = useMemo(
    () => ({ user, loading, signup, login, logout }),
    [user, loading, signup, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
