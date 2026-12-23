import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import Profile from "./Profile.jsx";

jest.mock("../hooks/useAuth.js", () => ({
  __esModule: true,
  default: jest.fn(),
}));

/**
 * Renders the profile page for a user.
 * @param {{name: string, email: string}} user
 * @returns {import("@testing-library/react").RenderResult}
 */
const renderProfile = (user) => {
  useAuth.mockReturnValue({ user, logout: jest.fn() });
  return render(
    <MemoryRouter>
      <Profile />
    </MemoryRouter>,
  );
};

describe("Profile page", () => {
  it("shows the user's name, email and initials", () => {
    renderProfile({ name: "Rida Khan", email: "rida@example.com" });
    expect(
      screen.getByRole("heading", { name: "Rida Khan" }),
    ).toBeInTheDocument();
    expect(screen.getByText("rida@example.com")).toBeInTheDocument();
    expect(screen.getByText("RK")).toBeInTheDocument();
  });

  it("keeps whole characters in the initials", () => {
    renderProfile({ name: "𠮷 田中", email: "k@example.com" });
    expect(screen.getByText("𠮷田")).toBeInTheDocument();
  });
});
