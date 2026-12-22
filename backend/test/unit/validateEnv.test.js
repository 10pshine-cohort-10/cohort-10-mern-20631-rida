import { expect } from "chai";
import validateEnv from "../../src/config/validateEnv.js";

describe("validateEnv", () => {
  const original = {
    secret: process.env.JWT_SECRET,
    expires: process.env.JWT_EXPIRES_IN,
  };

  beforeEach(() => {
    process.env.JWT_SECRET = "secret";
    process.env.JWT_EXPIRES_IN = "7d";
  });

  afterEach(() => {
    process.env.JWT_SECRET = original.secret;
    process.env.JWT_EXPIRES_IN = original.expires;
  });

  it("passes with valid values", () => {
    expect(() => validateEnv()).to.not.throw();
  });

  it("throws when JWT_SECRET is missing", () => {
    delete process.env.JWT_SECRET;
    expect(() => validateEnv()).to.throw("JWT_SECRET");
  });

  ["0s", "abc", "7"].forEach((value) => {
    it(`rejects JWT_EXPIRES_IN "${value}"`, () => {
      process.env.JWT_EXPIRES_IN = value;
      expect(() => validateEnv()).to.throw("JWT_EXPIRES_IN");
    });
  });
});
