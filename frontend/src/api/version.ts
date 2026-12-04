// Client for the backend's version endpoint. Every unresolvable outcome maps to
// null so the footer can render without a version instead of showing a broken one.

type VersionResponse = {
  version: string;
  commit: string;
};

export type AppVersion = {
  version: string;
  commit: string | null;
};

const DEFAULT_API_BASE_URL = "http://localhost:8010";
const UNKNOWN_VERSION = "unknown";
const UNKNOWN_COMMIT = "unknown";
const SHORT_COMMIT_LENGTH = 7;

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;
const VERSION_URL = `${API_BASE_URL}/api/version`;

function usableVersion(body: Partial<VersionResponse> | null): string | null {
  const version = body?.version;

  if (typeof version !== "string" || version.trim() === "") {
    return null;
  }

  // The backend answers "unknown" when its own metadata is missing.
  return version === UNKNOWN_VERSION ? null : version;
}

function usableCommit(body: Partial<VersionResponse> | null): string | null {
  const commit = body?.commit;

  if (typeof commit !== "string" || commit.trim() === "" || commit === UNKNOWN_COMMIT) {
    return null;
  }

  return commit.slice(0, SHORT_COMMIT_LENGTH);
}

/** Resolves to the backend's version and short commit, or null when the version cannot be resolved. Never throws. */
export async function fetchVersion(): Promise<AppVersion | null> {
  try {
    const response = await fetch(VERSION_URL);

    if (!response.ok) {
      return null;
    }

    const body = (await response.json()) as Partial<VersionResponse> | null;
    const version = usableVersion(body);

    return version === null ? null : { version, commit: usableCommit(body) };
  } catch {
    return null;
  }
}
