// TEST-08: the one source of the backend base URL, shared by the notes and
// version clients so a deployment configures it in a single place.

const DEFAULT_API_BASE_URL = "http://localhost:8010";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;
