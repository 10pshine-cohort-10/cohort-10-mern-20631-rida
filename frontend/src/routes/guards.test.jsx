import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import ProtectedRoute from "./ProtectedRoute.jsx";
import PublicRoute from "./PublicRoute.jsx";

jest.mock("../hooks/useAuth.js", () => ({
  __esModule: true,
  default: jest.fn(),
}));

/**
 * Renders both guards with simple pages behind them, starting at a path.
 * @param {string} path
 * @returns {import("@testing-library/react").RenderResult}
 */
const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/private" element={<p>Private page</p>} />
        </Route>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<p>Login page</p>} />
        </Route>
        <Route path="/dashboard" element={<p>Dashboard page</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe("ProtectedRoute", () => {
  it("redirects visitors to the login page", () => {
    useAuth.mockReturnValue({ user: null, loading: false });
    renderAt("/private");
    expect(screen.getByText("Login page")).toBeInTheDocument();
  });

  it("shows the page to logged-in users", () => {
    useAuth.mockReturnValue({ user: { name: "Rida" }, loading: false });
    renderAt("/private");
    expect(screen.getByText("Private page")).toBeInTheDocument();
  });

  it("shows a loading message while the session is restored", () => {
    useAuth.mockReturnValue({ user: null, loading: true });
    renderAt("/private");
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });
});

describe("PublicRoute", () => {
  it("shows the login page to visitors", () => {
    useAuth.mockReturnValue({ user: null, loading: false });
    renderAt("/login");
    expect(screen.getByText("Login page")).toBeInTheDocument();
  });

  it("sends logged-in users to the dashboard", () => {
    useAuth.mockReturnValue({ user: { name: "Rida" }, loading: false });
    renderAt("/login");
    expect(screen.getByText("Dashboard page")).toBeInTheDocument();
  });
});
