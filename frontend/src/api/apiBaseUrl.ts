// TEST-08: the one place the backend base URL is declared, shared by every
// API client so a deployment overrides it with VITE_API_BASE_URL in one spot.

const DEFAULT_API_BASE_URL = "http://localhost:8010";

export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;
