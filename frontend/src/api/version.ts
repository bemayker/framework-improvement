// TEST-08: client for the backend's version endpoint, so the footer reports
// the API actually being talked to rather than the frontend bundle's version.

import { API_BASE_URL } from "./config";

const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend's own placeholder when its version or commit metadata is missing; it is neither.
const UNKNOWN_SENTINEL = "unknown";

// TEST-10: the backend already cuts the commit to 12 characters; the footer shows 7,
// so a later change to the backend's length does not change what is displayed.
const SHORT_COMMIT_LENGTH = 7;

type VersionResponse = {
  version?: unknown;
  commit?: unknown;
};

export type AppVersion = {
  version: string;
  commit: string | null;
};

// Returns the trimmed text, or null when the value is not a string, blank or the sentinel.
function usableText(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed === "" || trimmed === UNKNOWN_SENTINEL ? null : trimmed;
}

// Returns the backend's version and short commit, or null when it reports no usable version.
export async function fetchAppVersion(): Promise<AppVersion | null> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as VersionResponse | null;
  const version = usableText(body?.version);

  if (version === null) {
    return null;
  }

  const commit = usableText(body?.commit);
  return {
    version,
    commit: commit === null ? null : commit.slice(0, SHORT_COMMIT_LENGTH),
  };
}
