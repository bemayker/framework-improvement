// Client for the backend's GET /api/version (TEST-08, TEST-10): the footer
// shows the version and build commit the running backend reports. An unusable
// version is one rejection, so the component needs a single failure path; an
// unusable commit never rejects, it resolves as null so the version still shows.

import { API_BASE_URL } from "./baseUrl";

const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend answers with this sentinel when its package metadata is missing.
const UNKNOWN_VERSION = "unknown";

// The backend answers with this sentinel when BUILD_COMMIT is unset or blank.
const UNKNOWN_COMMIT = "unknown";

type VersionResponse = {
  version?: unknown;
  commit?: unknown;
};

export type BackendVersion = {
  version: string;
  commit: string | null;
};

/** Returns the backend's version and commit, or throws when the version cannot be resolved. */
export async function fetchBackendVersion(): Promise<BackendVersion> {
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

  const commit = body?.commit;
  const usableCommit =
    typeof commit === "string" && commit !== "" && commit !== UNKNOWN_COMMIT;

  return { version, commit: usableCommit ? commit : null };
}
