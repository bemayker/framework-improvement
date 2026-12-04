// Client for GET /api/version (TEST-08): the footer shows the backend's version,
// so every response that is not a usable version is an error the caller can
// turn into "no version" instead of rendering a placeholder.
import { API_BASE_URL } from "./baseUrl";

const VERSION_URL = `${API_BASE_URL}/api/version`;

// What the backend returns when its package metadata is not installed.
const UNKNOWN_VERSION = "unknown";

// What the backend returns when BUILD_COMMIT is unset (TEST-09).
const UNKNOWN_COMMIT = "unknown";

// The footer shows a short commit (TEST-10); the backend caps it at 12.
const COMMIT_DISPLAY_LENGTH = 7;

type VersionResponse = {
  version?: unknown;
  commit?: unknown;
};

export type BackendVersion = {
  version: string;
  commit: string | null;
};

/**
 * Fetches the backend version and short commit. Throws unless the version is a
 * real string; an unusable commit is null because the version is still worth showing.
 */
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
    throw new Error("Loading the version failed: no version in the response");
  }

  if (version === UNKNOWN_VERSION) {
    throw new Error("Loading the version failed: the backend reports unknown");
  }

  const commit = body?.commit;
  const usableCommit =
    typeof commit === "string" && commit !== "" && commit !== UNKNOWN_COMMIT;

  return {
    version,
    commit: usableCommit ? commit.slice(0, COMMIT_DISPLAY_LENGTH) : null,
  };
}
