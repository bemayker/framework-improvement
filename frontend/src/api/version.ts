// TEST-08: client for the backend's version endpoint, so the footer reports
// the API actually being talked to rather than the frontend bundle's version.

import { API_BASE_URL } from "./config";

const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend's own placeholder when its package metadata is missing; it is not a version.
const UNKNOWN_VERSION = "unknown";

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

// Returns the display-ready short commit, or null when none is usable.
function normalizeCommit(commit: unknown): string | null {
  if (typeof commit !== "string") {
    return null;
  }

  const trimmed = commit.trim();
  return trimmed === "" || trimmed === UNKNOWN_VERSION
    ? null
    : trimmed.slice(0, SHORT_COMMIT_LENGTH);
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
  const version = body?.version;

  if (typeof version !== "string") {
    return null;
  }

  const trimmed = version.trim();
  if (trimmed === "" || trimmed === UNKNOWN_VERSION) {
    return null;
  }

  return { version: trimmed, commit: normalizeCommit(body?.commit) };
}
