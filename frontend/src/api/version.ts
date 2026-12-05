// Client for the backend version endpoint: the footer never calls fetch itself.
import { API_BASE_URL } from "./baseUrl";

const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend answers with this sentinel when it cannot read its own metadata.
const UNKNOWN_VERSION = "unknown";
// Same sentinel for the build commit when BUILD_COMMIT is not set.
const UNKNOWN_COMMIT = "unknown";

export type BackendVersion = {
  version: string;
  commit: string | null;
};

type VersionResponse = {
  version?: unknown;
  commit?: unknown;
};

/**
 * Fetches the backend version and build commit, or null when the backend has
 * no usable version to report. The commit is null when it is missing, empty,
 * not a string or the unknown sentinel. Other response fields are ignored; a
 * non-OK response throws.
 */
export async function fetchBackendVersion(): Promise<BackendVersion | null> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as VersionResponse;
  const { version, commit } = body;

  if (typeof version !== "string" || version === "" || version === UNKNOWN_VERSION) {
    return null;
  }

  const usableCommit =
    typeof commit === "string" && commit !== "" && commit !== UNKNOWN_COMMIT
      ? commit
      : null;

  return { version, commit: usableCommit };
}
