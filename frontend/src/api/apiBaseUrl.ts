// The one place the backend base URL is resolved, so the notes and version
// clients cannot drift apart (one value, one source).

const DEFAULT_API_BASE_URL = "http://localhost:8010";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;
