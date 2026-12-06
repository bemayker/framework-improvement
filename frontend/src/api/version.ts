// Client for the backend's version endpoint: the footer reads the version at
// runtime from the backend instead of bundling its own.
import { API_BASE_URL, requestFailed } from "./client";

type VersionResponse = {
  version: string;
  commit: string;
};

export type BackendVersion = {
  version: string | null;
  commit: string | null;
};

// The backend answers this when it cannot resolve its own package metadata
// or when BUILD_COMMIT is unset.
const UNKNOWN_VERSION = "unknown";

// The backend serves a longer commit; the footer only needs the short form.
const SHORT_COMMIT_LENGTH = 7;

function shortCommit(commit: unknown): string | null {
  if (typeof commit !== "string") {
    return null;
  }
  const trimmed = commit.trim();
  return trimmed === "" || trimmed === UNKNOWN_VERSION
    ? null
    : trimmed.slice(0, SHORT_COMMIT_LENGTH);
}

/** Fetches the backend version and short commit; each is null when blank, unusable or `unknown`. */
export async function fetchBackendVersion(): Promise<BackendVersion> {
  const response = await fetch(`${API_BASE_URL}/api/version`);

  if (!response.ok) {
    throw requestFailed("Loading the version", response);
  }

  const body = (await response.json()) as Partial<VersionResponse> | null;

  if (typeof body?.version !== "string") {
    throw new Error("Loading the version failed: response has no version");
  }

  const version = body.version.trim();
  return {
    version: version === "" || version === UNKNOWN_VERSION ? null : version,
    commit: shortCommit(body.commit),
  };
}
