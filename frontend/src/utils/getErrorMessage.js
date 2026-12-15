/**
 * Turns an Axios error into a user-friendly message.
 * @param {any} err
 * @returns {string}
 */
const getErrorMessage = (err) => {
  if (!err?.response) return "Cannot reach the server. Please try again.";
  return (
    err.response.data?.message || "Something went wrong. Please try again."
  );
};

export default getErrorMessage;
