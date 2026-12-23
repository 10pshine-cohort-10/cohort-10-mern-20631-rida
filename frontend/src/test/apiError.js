import { AxiosError } from "axios";

/**
 * Builds an Axios error like the one the API client rejects with.
 * @param {number} status
 * @param {string} message - Message sent in the response body.
 * @returns {AxiosError}
 */
export const apiError = (status, message) =>
  new AxiosError("Request failed", "ERR_BAD_RESPONSE", undefined, undefined, {
    status,
    data: { message },
  });
