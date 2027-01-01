import api from "./axios.js";
import {
  getMeRequest,
  loginRequest,
  logoutRequest,
  signupRequest,
} from "./auth.js";

jest.mock("./axios.js", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() },
}));

describe("auth API", () => {
  it("signupRequest posts the details and returns the data", () => {
    api.post.mockResolvedValue({ data: { token: "t", user: { id: "1" } } });
    return signupRequest("Rida", "rida@example.com", "123456").then((data) => {
      expect(api.post).toHaveBeenCalledWith("/auth/signup", {
        name: "Rida",
        email: "rida@example.com",
        password: "123456",
      });
      expect(data.token).toBe("t");
    });
  });

  it("loginRequest posts the credentials", () => {
    api.post.mockResolvedValue({ data: { token: "t", user: { id: "1" } } });
    return loginRequest("rida@example.com", "123456").then((data) => {
      expect(api.post).toHaveBeenCalledWith("/auth/login", {
        email: "rida@example.com",
        password: "123456",
      });
      expect(data.user.id).toBe("1");
    });
  });

  it("logoutRequest sends the given token explicitly", () => {
    api.post.mockResolvedValue({ data: {} });
    return logoutRequest("abc").then(() => {
      expect(api.post).toHaveBeenCalledWith("/auth/logout", null, {
        headers: { Authorization: "Bearer abc" },
      });
    });
  });

  it("getMeRequest returns the current user", () => {
    api.get.mockResolvedValue({ data: { user: { name: "Rida" } } });
    return getMeRequest().then((data) => {
      expect(api.get).toHaveBeenCalledWith("/auth/me");
      expect(data.user.name).toBe("Rida");
    });
  });
});
