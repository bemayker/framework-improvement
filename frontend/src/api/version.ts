import { API_BASE_URL } from "./config";

export type VersionResponse = {
  version: string;
};

// The backend's own "cannot resolve" answer, see
// backend/app/services/version_service.py (UNKNOWN_VERSION).
const BACKEND_UNKNOWN_VERSION = "unknown";

const VERSION_URL = `${API_BASE_URL}/api/version`;

/** Fetches the backend version, or null when the backend reports no usable one. */
export async function fetchBackendVersion(): Promise<string | null> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body: unknown = await response.json();
  const version = (body as Partial<VersionResponse> | null)?.version;

  if (
    typeof version !== "string" ||
    version === "" ||
    version === BACKEND_UNKNOWN_VERSION
  ) {
    return null;
  }

  return version;
}
