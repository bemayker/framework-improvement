// Shared base URL and error helper for the API client modules, so every client
// reads one deployment-dependent value from one place.

const DEFAULT_API_BASE_URL = "http://localhost:8010";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;

/** Builds the error thrown when a request answers with a non-2xx status. */
export function requestFailed(operation: string, response: Response): Error {
  return new Error(
    `${operation} failed: ${response.status} ${response.statusText}`,
  );
}
