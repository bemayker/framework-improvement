import { API_BASE_URL } from "./baseUrl";

export type VersionResponse = {
  version: string;
  commit: string;
};

export type BackendVersion = {
  version: string;
  commit: string | null;
};

const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend answers with this placeholder when its package metadata or
// build commit is missing; it is not a value, so the client treats it as unresolved.
const UNKNOWN_SENTINEL = "unknown";

const SHORT_COMMIT_LENGTH = 7;

/** Cuts a usable commit to its short form; anything else becomes null. */
function shortCommit(commit: unknown): string | null {
  if (
    typeof commit !== "string" ||
    commit.trim() === "" ||
    commit === UNKNOWN_SENTINEL
  ) {
    return null;
  }
  return commit.slice(0, SHORT_COMMIT_LENGTH);
}

/** Fetches the backend's version and short commit; throws when no usable version comes back. */
export async function fetchBackendVersion(): Promise<BackendVersion> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as Partial<VersionResponse> | null;
  const version = body?.version;

  if (
    typeof version !== "string" ||
    version.trim() === "" ||
    version === UNKNOWN_SENTINEL
  ) {
    throw new Error("The backend did not report a usable version");
  }

  return { version, commit: shortCommit(body?.commit) };
}
