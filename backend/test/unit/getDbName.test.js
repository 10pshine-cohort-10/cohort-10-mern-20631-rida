import { expect } from "chai";
import { getDbName } from "../helpers/db.js";

describe("getDbName", () => {
  it("reads the database name from an Atlas URI", () => {
    expect(
      getDbName(
        "mongodb+srv://u:p@cluster.mongodb.net/notes_app_test?retryWrites=true",
      ),
    ).to.equal("notes_app_test");
  });

  it("reads the database name from a local URI", () => {
    expect(getDbName("mongodb://127.0.0.1:27017/notes_app")).to.equal(
      "notes_app",
    );
  });

  it("ignores query-only differences", () => {
    expect(
      getDbName("mongodb://127.0.0.1:27017/notes_app?appName=tests"),
    ).to.equal("notes_app");
  });

  it("returns null when no database is named", () => {
    expect(getDbName("mongodb://127.0.0.1:27017")).to.equal(null);
    expect(getDbName(undefined)).to.equal(null);
  });
});
