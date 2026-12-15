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
      } catch {
        localStorage.removeItem("token");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    restoreSession();
    return () => {
      cancelled = true;
    };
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

  // Server logout is best-effort; the token is discarded either way
  const logout = useCallback(
    () =>
      logoutRequest()
        .catch(() => {})
        .finally(() => {
          localStorage.removeItem("token");
          setUser(null);
        }),
    [],
  );

  const value = useMemo(
    () => ({ user, loading, signup, login, logout }),
    [user, loading, signup, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
