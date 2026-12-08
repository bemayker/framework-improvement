// Client for the backend's version endpoint (TEST-08): components never call
// fetch directly, same layering as api/notes.ts.

const DEFAULT_API_BASE_URL = "http://localhost:8010";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;
const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend answers with this when its package metadata is missing: it is
// the backend saying it could not resolve its own version.
const UNKNOWN_VERSION = "unknown";

/**
 * Fetches the version the running backend reports.
 *
 * Rejects on a network error, a non-OK status, a body without a non-empty
 * string `version`, and the backend's `"unknown"` sentinel.
 */
export async function getBackendVersion(): Promise<string> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body: unknown = await response.json();
  const version = (body as { version?: unknown } | null)?.version;

  if (typeof version !== "string" || version.trim() === "") {
    throw new Error("Loading the version failed: response has no version");
  }
  if (version === UNKNOWN_VERSION) {
    throw new Error("Loading the version failed: backend version is unknown");
  }

  return version;
}
