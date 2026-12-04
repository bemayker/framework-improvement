// Client for the backend's version endpoint. Every unresolvable outcome maps to
// null so the footer can render without a version instead of showing a broken one.

type VersionResponse = {
  version: string;
};

const DEFAULT_API_BASE_URL = "http://localhost:8010";
const UNKNOWN_VERSION = "unknown";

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

/** Resolves to the backend's version, or null when it cannot be resolved. Never throws. */
export async function fetchVersion(): Promise<string | null> {
  try {
    const response = await fetch(VERSION_URL);

    if (!response.ok) {
      return null;
    }

    return usableVersion((await response.json()) as Partial<VersionResponse> | null);
  } catch {
    return null;
  }
}
