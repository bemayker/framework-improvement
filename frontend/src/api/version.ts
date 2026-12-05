// Client for the backend's GET /api/version, so the footer shows the version of
// the backend actually serving the page rather than a value baked in at build time.

import { API_BASE_URL } from "./apiBaseUrl";

// Counterpart of UNKNOWN_VERSION in backend/app/services/version_service.py:
// the backend answers with it when it cannot resolve its own version.
export const UNKNOWN_BACKEND_VERSION = "unknown";

const VERSION_URL = `${API_BASE_URL}/api/version`;

/** The backend's version and build commit; commit is null when it is unusable. */
export interface BackendVersion {
  version: string;
  commit: string | null;
}

/** Fetches the backend's version and commit; rejects when the version cannot be read. */
export async function getBackendVersion(): Promise<BackendVersion> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as {
    version?: unknown;
    commit?: unknown;
  };

  if (typeof body.version !== "string" || body.version === "") {
    throw new Error("Loading the version failed: no version in the response");
  }

  // A bad commit never rejects: the footer then shows the version alone.
  const hasUsableCommit =
    typeof body.commit === "string" &&
    body.commit !== "" &&
    body.commit !== UNKNOWN_BACKEND_VERSION;

  return {
    version: body.version,
    commit: hasUsableCommit ? (body.commit as string) : null,
  };
}
