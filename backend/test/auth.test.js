import request from "supertest";
import { expect } from "chai";
import app from "../src/app.js";
import User from "../src/models/User.js";
import { bearer, defaultUser, registerUser, signup } from "./helpers/auth.js";

describe("Auth API", () => {
  beforeEach(() => User.deleteMany({}));

  describe("POST /api/auth/signup", () => {
    it("registers a user and returns a token", () =>
      signup().then((res) => {
        expect(res.status).to.equal(201);
        expect(res.body.token).to.be.a("string");
        expect(res.body.user.email).to.equal(defaultUser.email);
        expect(res.body.user).to.not.have.property("password");
      }));

    it("stores only a bcrypt hash of the password", () =>
      signup()
        .then(() =>
          User.findOne({ email: defaultUser.email }).select("+password"),
        )
        .then((user) => {
          expect(user.password).to.not.equal(defaultUser.password);
          expect(user.password).to.match(/^\$2[aby]\$/);
        }));

    it("normalizes the email to lowercase", () =>
      signup({ email: "Test@Example.COM" }).then((res) => {
        expect(res.status).to.equal(201);
        expect(res.body.user.email).to.equal("test@example.com");
      }));

    it("rejects a duplicate email with 409", () =>
      signup()
        .then(() => signup())
        .then((res) => {
          expect(res.status).to.equal(409);
          expect(res.body.message).to.equal("Email already registered");
        }));

    it("rejects missing fields with 400", () =>
      signup({ name: "" }).then((res) => {
        expect(res.status).to.equal(400);
      }));

    it("rejects a password shorter than 6 characters", () =>
      signup({ password: "123" }).then((res) => {
        expect(res.status).to.equal(400);
      }));

    it("rejects a password longer than 72 bytes", () =>
      signup({ password: "a".repeat(73) }).then((res) => {
        expect(res.status).to.equal(400);
      }));

    it("rejects non-string values with 400", () =>
      signup({ password: 123456 }).then((res) => {
        expect(res.status).to.equal(400);
      }));
  });

  describe("POST /api/auth/login", () => {
    beforeEach(() => signup());

    /**
     * Logs in through the API.
     * @param {Record<string, unknown>} body
     * @returns {Promise<import("supertest").Response>}
     */
    const login = (body) => request(app).post("/api/auth/login").send(body);

    it("logs in with correct credentials", () =>
      login({ email: defaultUser.email, password: defaultUser.password }).then(
        (res) => {
          expect(res.status).to.equal(200);
          expect(res.body.token).to.be.a("string");
        },
      ));

    it("ignores email letter case", () =>
      login({ email: "TEST@example.com", password: defaultUser.password }).then(
        (res) => {
          expect(res.status).to.equal(200);
        },
      ));

    it("rejects a wrong password with 401", () =>
      login({ email: defaultUser.email, password: "wrongpass" }).then((res) => {
        expect(res.status).to.equal(401);
        expect(res.body.message).to.equal("Invalid email or password");
      }));

    it("gives the same 401 message for an unknown email", () =>
      login({ email: "nobody@example.com", password: "123456" }).then((res) => {
        expect(res.status).to.equal(401);
        expect(res.body.message).to.equal("Invalid email or password");
      }));

    it("rejects missing fields with 400", () =>
      login({ email: defaultUser.email }).then((res) => {
        expect(res.status).to.equal(400);
      }));

    it("rejects non-string values with 400", () =>
      login({ email: defaultUser.email, password: 123456 }).then((res) => {
        expect(res.status).to.equal(400);
      }));
  });

  describe("protected routes", () => {
    it("GET /me returns 401 without a token", () =>
      request(app)
        .get("/api/auth/me")
        .then((res) => {
          expect(res.status).to.equal(401);
        }));

    it("GET /me returns 401 with an invalid token", () =>
      request(app)
        .get("/api/auth/me")
        .set(bearer("not.a.token"))
        .then((res) => {
          expect(res.status).to.equal(401);
        }));

    it("GET /me returns the current user", () =>
      registerUser()
        .then((token) => request(app).get("/api/auth/me").set(bearer(token)))
        .then((res) => {
          expect(res.status).to.equal(200);
          expect(res.body.user.email).to.equal(defaultUser.email);
        }));

    it("POST /logout works with a valid token and needs one", () =>
      registerUser()
        .then((token) =>
          request(app).post("/api/auth/logout").set(bearer(token)),
        )
        .then((res) => {
          expect(res.status).to.equal(200);
          return request(app).post("/api/auth/logout");
        })
        .then((res) => {
          expect(res.status).to.equal(401);
        }));
  });
});
