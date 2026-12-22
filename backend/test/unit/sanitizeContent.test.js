import { expect } from "chai";
import sanitizeContent from "../../src/utils/sanitizeContent.js";

describe("sanitizeContent", () => {
  it("keeps allowed formatting tags", () => {
    const html =
      "<h1>Title</h1><p><strong>Bold</strong> and <em>italic</em></p><ul><li>One</li></ul>";
    expect(sanitizeContent(html)).to.equal(html);
  });

  it("removes script tags and their content", () => {
    expect(sanitizeContent("<p>Hi</p><script>alert(1)</script>")).to.equal(
      "<p>Hi</p>",
    );
  });

  it("strips event handler attributes", () => {
    expect(sanitizeContent('<p onclick="alert(1)">Hi</p>')).to.equal(
      "<p>Hi</p>",
    );
  });

  it("blocks javascript: links", () => {
    expect(
      sanitizeContent('<a href="javascript:alert(1)">x</a>'),
    ).to.not.include("javascript:");
  });

  it("escapes ampersands", () => {
    expect(sanitizeContent("<p>a & b</p>")).to.equal("<p>a &amp; b</p>");
  });
});
