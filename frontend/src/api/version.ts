// Client for the backend's GET /api/version, so the footer shows the version of
// the backend actually serving the page rather than a value baked in at build time.

import { API_BASE_URL } from "./apiBaseUrl";

// Counterpart of UNKNOWN_VERSION in backend/app/services/version_service.py:
// the backend answers with it when it cannot resolve its own version.
export const UNKNOWN_BACKEND_VERSION = "unknown";

const VERSION_URL = `${API_BASE_URL}/api/version`;

/** Fetches the backend's version string; rejects when it cannot be read. */
export async function getBackendVersion(): Promise<string> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as { version?: unknown };

  if (typeof body.version !== "string" || body.version === "") {
    throw new Error("Loading the version failed: no version in the response");
  }

  return body.version;
}
