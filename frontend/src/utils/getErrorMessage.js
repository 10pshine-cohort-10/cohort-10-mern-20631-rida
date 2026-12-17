import axios from "axios";

/**
 * Turns an error into a user-friendly message.
 * @param {unknown} err
 * @returns {string}
 */
const getErrorMessage = (err) => {
  if (axios.isAxiosError(err)) {
    if (!err.response) return "Cannot reach the server. Please try again.";
    return (
      err.response.data?.message || "Something went wrong. Please try again."
    );
  }
  return "Something went wrong. Please try again.";
};

export default getErrorMessage;
