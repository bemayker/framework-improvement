// One source for the backend base URL: every API client imports it from here
// so a deployment configures it once (coding_standards.md Section 5).

const DEFAULT_API_BASE_URL = "http://localhost:8010";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;
