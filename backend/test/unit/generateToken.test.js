import jwt from "jsonwebtoken";
import { expect } from "chai";
import generateToken from "../../src/utils/generateToken.js";

describe("generateToken", () => {
  it("signs a token that contains the user id and an expiry", () => {
    const payload = jwt.verify(generateToken("abc123"), process.env.JWT_SECRET);
    expect(payload.id).to.equal("abc123");
    expect(payload).to.have.property("exp");
  });

  it("produces a token that fails verification with another secret", () => {
    expect(() =>
      jwt.verify(
        generateToken("abc123"),
        `${process.env.JWT_SECRET}-different`,
      ),
    ).to.throw();
  });
});
