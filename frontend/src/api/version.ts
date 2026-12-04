// Client for the backend's version endpoint. It never throws: every failure
// mode collapses into null, so the footer has one "cannot be resolved" case.

import { API_BASE_URL } from "./baseUrl";

export type AppVersion = { version: string; commit: string | null };

type VersionResponse = { version: string; commit: string };

const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend answers with this sentinel for both version and commit when its own metadata is missing.
const UNKNOWN_SENTINEL = "unknown";

const SHORT_COMMIT_LENGTH = 7;

/** Trims a backend value; blank, non-string and the unknown sentinel give null. */
function usableValue(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed === "" || trimmed === UNKNOWN_SENTINEL ? null : trimmed;
}

/** Returns the backend's version and short commit, or null when the version cannot be resolved. */
export async function fetchAppVersion(): Promise<AppVersion | null> {
  try {
    const response = await fetch(VERSION_URL);
    if (!response.ok) {
      return null;
    }

    const body = (await response.json()) as Partial<VersionResponse> | null;
    const version = usableValue(body?.version);
    if (version === null) {
      return null;
    }

    const commit = usableValue(body?.commit);
    return {
      version,
      commit: commit === null ? null : commit.slice(0, SHORT_COMMIT_LENGTH),
    };
  } catch {
    return null;
  }
}
