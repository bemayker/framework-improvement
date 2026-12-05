import { API_BASE_URL } from "./apiBaseUrl";

const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend's own placeholder when its package metadata or build commit is
// missing: it is not a real value, so the footer treats it as unresolved.
const UNKNOWN_VALUE = "unknown";

export type BackendVersion = { version: string; commit: string | null };

/** Trims a backend string field; null when it is not a string, blank or the placeholder. */
function usableString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed === "" || trimmed === UNKNOWN_VALUE ? null : trimmed;
}

/**
 * Asks the backend which version and build commit it runs. Resolves to null
 * whenever the version cannot be resolved (the commit alone is never enough),
 * and never throws, so callers have one "absent" path.
 */
export async function fetchBackendVersion(): Promise<BackendVersion | null> {
  try {
    const response = await fetch(VERSION_URL);
    if (!response.ok) {
      return null;
    }

    const body = (await response.json()) as {
      version?: unknown;
      commit?: unknown;
    } | null;
    const version = usableString(body?.version);
    if (version === null) {
      return null;
    }

    return { version, commit: usableString(body?.commit) };
  } catch {
    return null;
  }
}
