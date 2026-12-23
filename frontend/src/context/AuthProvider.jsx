import { useCallback, useEffect, useMemo, useState, useRef } from "react";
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
 * @property {(name: string, email: string, password: string) => Promise<boolean>} signup - Resolves true if this attempt signed the user in, false if a newer attempt replaced it.
 * @property {(email: string, password: string) => Promise<boolean>} login - Same as signup.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("token")),
  );
  // Bumped on every new login/signup and on logout, so older responses are ignored
  const authAttemptRef = useRef(0);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (!savedToken) return;
    let cancelled = false;

    const restoreSession = async () => {
      try {
        const data = await getMeRequest();
        if (!cancelled) setUser(data.user);
      } catch (err) {
        // Only an explicit 401 for the token we sent means it is invalid
        const unchanged = localStorage.getItem("token") === savedToken;
        if (!cancelled && err.response?.status === 401 && unchanged) {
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

  // Another tab logged in or out: reload so this tab starts clean with the new session
  useEffect(() => {
    /** @param {StorageEvent} e */
    const handleStorage = (e) => {
      if (e.key === "token" || e.key === null) window.location.reload();
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const signup = useCallback((name, email, password) => {
    const attempt = ++authAttemptRef.current;
    return signupRequest(name, email, password).then((data) => {
      if (attempt !== authAttemptRef.current) return false;
      localStorage.setItem("token", data.token);
      setUser(data.user);
      return true;
    });
  }, []);

  const login = useCallback((email, password) => {
    const attempt = ++authAttemptRef.current;
    return loginRequest(email, password).then((data) => {
      if (attempt !== authAttemptRef.current) return false;
      localStorage.setItem("token", data.token);
      setUser(data.user);
      return true;
    });
  }, []);

  const logout = useCallback(() => {
    authAttemptRef.current += 1; // cancels any login/signup still in flight
    const token = localStorage.getItem("token");
    localStorage.removeItem("token");
    setUser(null);
    return logoutRequest(token).catch(() => {});
  }, []);
  const value = useMemo(
    () => ({ user, loading, signup, login, logout }),
    [user, loading, signup, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
