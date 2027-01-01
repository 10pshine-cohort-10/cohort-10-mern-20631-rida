import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import { apiError } from "../test/apiError.js";
import Login from "./Login.jsx";

jest.mock("../hooks/useAuth.js", () => ({
  __esModule: true,
  default: jest.fn(),
}));

const login = jest.fn();

/**
 * Renders the login page with a stand-in dashboard route.
 * @returns {import("@testing-library/react").RenderResult}
 */
const renderLogin = () =>
  render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<p>Signup page</p>} />
        <Route path="/dashboard" element={<p>Dashboard page</p>} />
      </Routes>
    </MemoryRouter>,
  );

/** Fills in the form and submits it. */
const fillAndSubmit = () => {
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "rida@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "123456" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Log in" }));
};

describe("Login page", () => {
  beforeEach(() => {
    useAuth.mockReturnValue({ login });
  });

  it("renders the form and a link to signup", () => {
    renderLogin();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Create an account" }),
    ).toHaveAttribute("href", "/signup");
  });

  it("logs in and goes to the dashboard", () => {
    login.mockResolvedValue(true);
    renderLogin();
    fillAndSubmit();
    return screen.findByText("Dashboard page").then(() => {
      expect(login).toHaveBeenCalledWith("rida@example.com", "123456");
    });
  });

  it("shows the server's error message when login fails", () => {
    login.mockRejectedValue(apiError(401, "Invalid email or password"));
    renderLogin();
    fillAndSubmit();
    return screen.findByRole("alert").then((alert) => {
      expect(alert).toHaveTextContent("Invalid email or password");
      expect(screen.queryByText("Dashboard page")).not.toBeInTheDocument();
    });
  });

  it("does not navigate when the login attempt was superseded", () => {
    login.mockResolvedValue(false);
    renderLogin();
    fillAndSubmit();
    return screen.findByRole("button", { name: "Log in" }).then(() => {
      expect(screen.queryByText("Dashboard page")).not.toBeInTheDocument();
    });
  });
});
