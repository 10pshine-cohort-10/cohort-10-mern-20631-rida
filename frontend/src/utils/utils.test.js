import { AxiosError } from "axios";
import formatDate from "./formatDate.js";
import getErrorMessage from "./getErrorMessage.js";
import htmlToText from "./htmlToText.js";

describe("getErrorMessage", () => {
  it("returns the server's message", () => {
    const err = new AxiosError("fail", "ERR", undefined, undefined, {
      status: 409,
      data: { message: "Email already registered" },
    });
    expect(getErrorMessage(err)).toBe("Email already registered");
  });

  it("says the server is unreachable when there is no response", () => {
    expect(getErrorMessage(new AxiosError("Network Error"))).toBe(
      "Cannot reach the server. Please try again.",
    );
  });

  it("falls back to a generic message", () => {
    const err = new AxiosError("fail", "ERR", undefined, undefined, {
      status: 500,
      data: {},
    });
    expect(getErrorMessage(err)).toBe(
      "Something went wrong. Please try again.",
    );
    expect(getErrorMessage(new Error("boom"))).toBe(
      "Something went wrong. Please try again.",
    );
  });
});

describe("htmlToText", () => {
  it("removes tags", () => {
    expect(htmlToText("<p>Hello <strong>world</strong></p>")).toBe(
      "Hello world",
    );
  });

  it("keeps words from separate blocks apart", () => {
    expect(htmlToText("<h1>Title</h1><ul><li>A</li><li>B</li></ul>")).toBe(
      "Title A B",
    );
  });

  it("returns an empty string for empty content", () => {
    expect(htmlToText("")).toBe("");
  });
});

describe("formatDate", () => {
  it("formats an ISO date", () => {
    const formatted = formatDate("2026-12-18T12:00:00.000Z");
    expect(formatted).toContain("2026");
    expect(formatted).toContain("18");
  });
});
