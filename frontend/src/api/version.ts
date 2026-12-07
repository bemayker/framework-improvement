// Client for the backend's GET /api/version (TEST-08): components never call
// fetch directly.

import { API_BASE_URL } from "./baseUrl";

type VersionResponse = { version: string };

const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend answers this when its package metadata is missing; it is not a version.
const UNKNOWN_VERSION = "unknown";

/**
 * Fetches the backend's version. Resolves null when the backend has none to
 * report (the `unknown` sentinel or a malformed body) and throws on a non-OK
 * response.
 */
export async function getAppVersion(): Promise<string | null> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as Partial<VersionResponse> | null;
  const version = body?.version;

  if (typeof version !== "string" || version === "" || version === UNKNOWN_VERSION) {
    return null;
  }

  return version;
}
