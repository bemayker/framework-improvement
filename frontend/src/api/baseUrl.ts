// The one declaration of the backend base URL, shared by every API client so a
// deployment-dependent value has a single source (coding_standards.md Section 5).
const DEFAULT_API_BASE_URL = "http://localhost:8010";

export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;
