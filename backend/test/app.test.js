import request from "supertest";
import { expect } from "chai";
import app from "../src/app.js";

describe("App basics", () => {
  it("GET /health returns ok", () =>
    request(app)
      .get("/health")
      .then((res) => {
        expect(res.status).to.equal(200);
        expect(res.body).to.deep.equal({ status: "ok" });
      }));

  it("returns 404 JSON for unknown routes", () =>
    request(app)
      .get("/nope")
      .then((res) => {
        expect(res.status).to.equal(404);
        expect(res.body.message).to.equal("Route not found");
      }));

  it("returns 400 for a malformed JSON body", () =>
    request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{ bad")
      .then((res) => {
        expect(res.status).to.equal(400);
        expect(res.body.message).to.equal("Invalid JSON body");
      }));
});
