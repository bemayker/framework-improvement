// Single source of the backend base URL for every API client module, so a
// deployment-dependent value is resolved in one place only.

const DEFAULT_API_BASE_URL = "http://localhost:8010";

export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;
