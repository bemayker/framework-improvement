import { API_BASE_URL } from "./apiBaseUrl";

const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend's own placeholder when its package metadata is missing: it is
// not a version, so the footer treats it as unresolved.
const UNKNOWN_VERSION = "unknown";

/**
 * Asks the backend which version it runs. Resolves to null whenever the
 * version cannot be resolved, and never throws, so callers have one "absent" path.
 */
export async function fetchBackendVersion(): Promise<string | null> {
  try {
    const response = await fetch(VERSION_URL);
    if (!response.ok) {
      return null;
    }

    const body: unknown = await response.json();
    const version = (body as { version?: unknown } | null)?.version;
    if (typeof version !== "string") {
      return null;
    }

    const trimmed = version.trim();
    return trimmed === "" || trimmed === UNKNOWN_VERSION ? null : trimmed;
  } catch {
    return null;
  }
}
