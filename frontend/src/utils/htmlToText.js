/**
 * Converts note HTML to plain text for previews.
 * DOMParser never runs scripts, and we only read textContent.
 * @param {string} html
 * @returns {string}
 */
const htmlToText = (html) => {
  const spaced = html.replace(
    /<\/(p|li|h[1-6]|blockquote|pre)>|<br\s*\/?>/gi,
    " $&",
  );
  const doc = new DOMParser().parseFromString(spaced, "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
};

export default htmlToText;
