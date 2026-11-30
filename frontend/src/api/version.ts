import { API_BASE_URL } from "./baseUrl";

const VERSION_URL = `${API_BASE_URL}/api/version`;

// Answer of backend/app/services/version_service.py when its distribution
// metadata is missing: a misconfiguration, never a version to display.
const UNKNOWN_VERSION_SENTINEL = "unknown";

// Answer of backend/app/core/config.py (DEFAULT_BUILD_COMMIT) when the build
// commit was not injected: no commit to display.
const UNKNOWN_COMMIT_SENTINEL = "unknown";

const COMMIT_DISPLAY_LENGTH = 7;

export type AppVersion = {
  version: string;
  commit: string | null;
};

/** Cuts a usable commit to its short form, or returns null when none is usable. */
function shortCommit(commit: unknown): string | null {
  if (typeof commit !== "string") {
    return null;
  }
  const trimmed = commit.trim();
  if (trimmed === "" || trimmed === UNKNOWN_COMMIT_SENTINEL) {
    return null;
  }
  return trimmed.slice(0, COMMIT_DISPLAY_LENGTH);
}

/** Fetches the backend's version and short commit, throwing whenever no usable version comes back. */
export async function getAppVersion(): Promise<AppVersion> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as { version?: unknown; commit?: unknown } | null;
  const version = body?.version;

  if (typeof version !== "string") {
    throw new Error("Version unavailable");
  }

  const trimmed = version.trim();
  if (trimmed === "" || trimmed === UNKNOWN_VERSION_SENTINEL) {
    throw new Error("Version unavailable");
  }

  return { version: trimmed, commit: shortCommit(body?.commit) };
}
