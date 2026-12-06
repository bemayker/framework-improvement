// TEST-08: client for the backend's version endpoint, so the footer reports
// the API actually being talked to rather than the frontend bundle's version.

import { API_BASE_URL } from "./config";

const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend's own placeholder when its package metadata is missing; it is not a version.
const UNKNOWN_VERSION = "unknown";

type VersionResponse = {
  version?: unknown;
};

// Returns the backend's version, or null when it reports none that is usable.
export async function fetchAppVersion(): Promise<string | null> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as VersionResponse | null;
  const version = body?.version;

  if (typeof version !== "string") {
    return null;
  }

  const trimmed = version.trim();
  return trimmed === "" || trimmed === UNKNOWN_VERSION ? null : trimmed;
}
