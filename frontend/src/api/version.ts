import { API_BASE_URL } from "./config";

export type VersionResponse = {
  version: string;
  commit: string;
};

export type BackendVersion = {
  version: string;
  commit: string | null;
};

// The backend's own "cannot resolve" answer for both fields, see
// backend/app/services/version_service.py (UNKNOWN_VERSION) and
// backend/app/core/config.py (DEFAULT_BUILD_COMMIT).
const BACKEND_UNKNOWN = "unknown";

const VERSION_URL = `${API_BASE_URL}/api/version`;

/** A string the backend sent that is worth showing, or null for absent, blank or "unknown". */
function usableText(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (trimmed === "" || trimmed === BACKEND_UNKNOWN) {
    return null;
  }

  return trimmed;
}

/** Fetches the backend version and build commit, or null when the backend reports no usable version. */
export async function fetchBackendVersion(): Promise<BackendVersion | null> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body: unknown = await response.json();
  const fields = body as Partial<VersionResponse> | null;
  const version = fields?.version;

  if (
    typeof version !== "string" ||
    version === "" ||
    version === BACKEND_UNKNOWN
  ) {
    return null;
  }

  return { version, commit: usableText(fields?.commit) };
}
