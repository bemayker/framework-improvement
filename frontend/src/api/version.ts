// Client for the backend's version endpoint. It never throws: every failure
// mode collapses into null, so the footer has one "cannot be resolved" case.

import { API_BASE_URL } from "./baseUrl";

type VersionResponse = { version: string };

const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend answers with this sentinel when its own metadata is missing.
const UNKNOWN_VERSION = "unknown";

/** Returns the backend's version, or null when it cannot be resolved. */
export async function fetchAppVersion(): Promise<string | null> {
  try {
    const response = await fetch(VERSION_URL);
    if (!response.ok) {
      return null;
    }

    const body = (await response.json()) as Partial<VersionResponse> | null;
    if (typeof body?.version !== "string") {
      return null;
    }

    const version = body.version.trim();
    return version === "" || version === UNKNOWN_VERSION ? null : version;
  } catch {
    return null;
  }
}
