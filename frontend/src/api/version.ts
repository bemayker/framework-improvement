// Client for the backend's version endpoint: components never call fetch
// directly (coding_standards.md Section 4, applied to this project's backend).
import { API_BASE_URL } from "./baseUrl";

const VERSION_URL = `${API_BASE_URL}/api/version`;

// What the backend reports when its package metadata is not installed
// (version_service.UNKNOWN_VERSION), and when BUILD_COMMIT is unset or blank.
const UNKNOWN_VALUE = "unknown";

export const SHORT_COMMIT_LENGTH = 7;

export type BackendBuild = {
  version: string | null;
  commit: string | null;
};

type VersionResponse = {
  version: string;
  commit?: unknown;
};

function isVersionResponse(body: unknown): body is VersionResponse {
  return (
    typeof body === "object" &&
    body !== null &&
    typeof (body as { version?: unknown }).version === "string"
  );
}

function shortCommit(commit: unknown): string | null {
  if (typeof commit !== "string" || commit === "" || commit === UNKNOWN_VALUE) {
    return null;
  }

  return commit.slice(0, SHORT_COMMIT_LENGTH);
}

/**
 * Fetches the backend's version and build commit from one request. Each field
 * is null when the backend reports nothing usable for it; throws on a network,
 * HTTP or response-shape failure.
 */
export async function getBackendBuild(): Promise<BackendBuild> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body: unknown = await response.json();

  if (!isVersionResponse(body)) {
    throw new Error("Loading the version failed: unexpected response shape");
  }

  const version =
    body.version === "" || body.version === UNKNOWN_VALUE ? null : body.version;

  return { version, commit: shortCommit(body.commit) };
}
