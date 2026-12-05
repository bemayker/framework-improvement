// Client for the backend's version endpoint. Every unresolved case collapses
// to null so the footer never has to distinguish why the version is missing.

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
const REQUEST_TIMEOUT_MS = 5000;
// The backend answers with this when its package metadata is not installed.
const UNKNOWN_VERSION = "unknown";
// The backend answers with this when it was built without BUILD_COMMIT.
const UNKNOWN_COMMIT = "unknown";

/** Trims a commit, or returns null when it is missing, blank or the unknown sentinel. */
function normalizeCommit(commit: unknown): string | null {
  if (typeof commit !== "string") {
    return null;
  }
  const trimmed = commit.trim();
  return trimmed === "" || trimmed === UNKNOWN_COMMIT ? null : trimmed;
}

/** Resolves to the backend's version and commit, or null whenever the version cannot be resolved. */
export async function fetchBackendVersion(): Promise<BackendVersion | null> {
  try {
    const response = await fetch(VERSION_URL, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      return null;
    }

    const body = (await response.json()) as Partial<VersionResponse> | null;
    const version = body?.version;

    if (typeof version !== "string") {
      return null;
    }

    const trimmed = version.trim();
    if (trimmed === "" || trimmed === UNKNOWN_VERSION) {
      return null;
    }

    return { version: trimmed, commit: normalizeCommit(body?.commit) };
  } catch {
    return null;
  }
}
