// Client for the backend's GET /api/version (TEST-08, TEST-10): components never
// call fetch directly.

import { API_BASE_URL } from "./baseUrl";

type VersionResponse = { version: string; commit: string };

export type AppVersionInfo = { version: string; commit: string | null };

const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend answers this when its package metadata or build commit is missing; it is not a value.
const UNKNOWN_VALUE = "unknown";

// The backend sends 12 characters; the footer shows the conventional short form.
const COMMIT_DISPLAY_LENGTH = 7;

/** The first characters of a usable commit, or null for a missing, empty, non-string or `unknown` one. */
function shortCommit(commit: unknown): string | null {
  if (typeof commit !== "string" || commit === "" || commit === UNKNOWN_VALUE) {
    return null;
  }

  return commit.slice(0, COMMIT_DISPLAY_LENGTH);
}

/**
 * Fetches the backend's version and short build commit. Resolves null when the
 * backend has no version to report (the `unknown` sentinel or a malformed body)
 * and throws on a non-OK response.
 */
export async function getAppVersion(): Promise<AppVersionInfo | null> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as Partial<VersionResponse> | null;
  const version = body?.version;

  if (typeof version !== "string" || version === "" || version === UNKNOWN_VALUE) {
    return null;
  }

  return { version, commit: shortCommit(body?.commit) };
}
