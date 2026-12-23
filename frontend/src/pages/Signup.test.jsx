import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import { apiError } from "../test/apiError.js";
import Signup from "./Signup.jsx";

jest.mock("../hooks/useAuth.js", () => ({
  __esModule: true,
  default: jest.fn(),
}));

const signup = jest.fn();

/**
 * Renders the signup page with a stand-in dashboard route.
 * @returns {import("@testing-library/react").RenderResult}
 */
const renderSignup = () =>
  render(
    <MemoryRouter initialEntries={["/signup"]}>
      <Routes>
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<p>Login page</p>} />
        <Route path="/dashboard" element={<p>Dashboard page</p>} />
      </Routes>
    </MemoryRouter>,
  );

/** Fills in the form and submits it. */
const fillAndSubmit = () => {
  fireEvent.change(screen.getByLabelText("Name"), {
    target: { value: "Rida Khan" },
  });
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "rida@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "123456" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Sign up" }));
};

describe("Signup page", () => {
  beforeEach(() => {
    useAuth.mockReturnValue({ signup });
  });

  it("renders the form and a link to login", () => {
    renderSignup();
    expect(screen.getByLabelText("Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toHaveAttribute("minlength", "6");
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  it("creates the account and goes to the dashboard", () => {
    signup.mockResolvedValue(true);
    renderSignup();
    fillAndSubmit();
    return screen.findByText("Dashboard page").then(() => {
      expect(signup).toHaveBeenCalledWith(
        "Rida Khan",
        "rida@example.com",
        "123456",
      );
    });
  });

  it("shows the server's error message when signup fails", () => {
    signup.mockRejectedValue(apiError(409, "Email already registered"));
    renderSignup();
    fillAndSubmit();
    return screen.findByRole("alert").then((alert) => {
      expect(alert).toHaveTextContent("Email already registered");
      expect(screen.queryByText("Dashboard page")).not.toBeInTheDocument();
    });
  });

  it("does not navigate when the signup attempt was superseded", () => {
    signup.mockResolvedValue(false);
    renderSignup();
    fillAndSubmit();

    return screen.findByRole("button", { name: "Sign up" }).then(() => {
      expect(screen.queryByText("Dashboard page")).not.toBeInTheDocument();
    });
  });
});
