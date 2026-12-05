// Client for the backend's GET /api/version (TEST-08): the footer shows the
// version the running backend reports, so every unresolved case is one
// rejection and the component needs a single failure path.

import { API_BASE_URL } from "./baseUrl";

const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend answers with this sentinel when its package metadata is missing.
const UNKNOWN_VERSION = "unknown";

type VersionResponse = {
  version?: unknown;
};

/** Returns the backend's version, or throws when it cannot be resolved. */
export async function fetchBackendVersion(): Promise<string> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as VersionResponse | null;
  const version = body?.version;

  if (typeof version !== "string" || version === "") {
    throw new Error("Loading the version failed: malformed response");
  }
  if (version === UNKNOWN_VERSION) {
    throw new Error("Loading the version failed: backend reports unknown");
  }

  return version;
}
