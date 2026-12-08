// The one place the backend's base URL is resolved, shared by every API client
// so a deployment-dependent value has a single source.

const DEFAULT_API_BASE_URL = "http://localhost:8010";

/** Backend base URL: `VITE_API_BASE_URL` when set, otherwise the local default. */
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;
