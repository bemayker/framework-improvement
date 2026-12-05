// Single source of the backend base URL (TEST-08): the notes and version
// clients both read it here so a deployment-dependent value is defined once.

const DEFAULT_API_BASE_URL = "http://localhost:8010";

export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;
