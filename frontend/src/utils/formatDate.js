/**
 * Formats an ISO date string like "Dec 18, 2026".
 * @param {string} iso
 * @returns {string}
 */
const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export default formatDate;
