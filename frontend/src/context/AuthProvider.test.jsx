import { fireEvent, render, screen } from "@testing-library/react";
import { getMeRequest, loginRequest, logoutRequest } from "../api/auth.js";
import useAuth from "../hooks/useAuth.js";
import { apiError } from "../test/apiError.js";
import { AuthProvider } from "./AuthProvider.jsx";

jest.mock("../api/auth.js", () => ({
  getMeRequest: jest.fn(),
  loginRequest: jest.fn(),
  logoutRequest: jest.fn(),
  signupRequest: jest.fn(),
}));

/**
 * Small consumer that shows the auth state and has login/logout buttons.
 * @returns {JSX.Element}
 */
const Probe = () => {
  const { user, loading, login, logout } = useAuth();
  let status = "anonymous";
  if (loading) status = "loading";
  else if (user) status = `user:${user.name}`;

  return (
    <div>
      <p>{status}</p>
      <button onClick={() => login("rida@example.com", "123456")}>login</button>
      <button onClick={logout}>logout</button>
    </div>
  );
};

/**
 * Renders the probe inside the provider.
 * @returns {import("@testing-library/react").RenderResult}
 */
const renderProbe = () =>
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  );

describe("AuthProvider", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("starts anonymous when there is no saved token", () => {
    renderProbe();
    expect(screen.getByText("anonymous")).toBeInTheDocument();
  });

  it("restores the session from a saved token", () => {
    localStorage.setItem("token", "abc");
    getMeRequest.mockResolvedValue({ user: { name: "Rida" } });
    renderProbe();
    expect(screen.getByText("loading")).toBeInTheDocument();
    return screen.findByText("user:Rida");
  });

  it("removes the token when the server says it is invalid", () => {
    localStorage.setItem("token", "abc");
    getMeRequest.mockRejectedValue(apiError(401, "Not authorized"));
    renderProbe();
    return screen.findByText("anonymous").then(() => {
      expect(localStorage.getItem("token")).toBeNull();
    });
  });

  it("keeps the token when the server fails", () => {
    localStorage.setItem("token", "abc");
    getMeRequest.mockRejectedValue(apiError(500, "Server error"));
    renderProbe();
    return screen.findByText("anonymous").then(() => {
      expect(localStorage.getItem("token")).toBe("abc");
    });
  });

  it("stores the token and user on login", () => {
    loginRequest.mockResolvedValue({
      token: "new-token",
      user: { name: "Rida" },
    });
    renderProbe();
    fireEvent.click(screen.getByText("login"));
    return screen.findByText("user:Rida").then(() => {
      expect(localStorage.getItem("token")).toBe("new-token");
    });
  });

  it("clears the token and user on logout", () => {
    loginRequest.mockResolvedValue({
      token: "new-token",
      user: { name: "Rida" },
    });
    logoutRequest.mockResolvedValue();
    renderProbe();
    fireEvent.click(screen.getByText("login"));
    return screen
      .findByText("user:Rida")
      .then(() => {
        fireEvent.click(screen.getByText("logout"));
        return screen.findByText("anonymous");
      })
      .then(() => {
        expect(localStorage.getItem("token")).toBeNull();
      });
  });

  it("ignores a login that finishes after logout", () => {
    let resolveLogin;
    loginRequest.mockReturnValue(
      new Promise((resolve) => {
        resolveLogin = resolve;
      }),
    );
    logoutRequest.mockResolvedValue();
    renderProbe();
    fireEvent.click(screen.getByText("login"));
    fireEvent.click(screen.getByText("logout"));
    resolveLogin({ token: "late-token", user: { name: "Rida" } });
    return screen
      .findByText("anonymous")
      .then(() => new Promise((resolve) => setTimeout(resolve, 0)))
      .then(() => {
        expect(screen.getByText("anonymous")).toBeInTheDocument();
        expect(localStorage.getItem("token")).toBeNull();
      });
  });
});
