// Client for the backend's GET /api/version: the footer shows the backend's
// version at runtime, so a rebuilt frontend never reports its own.
import { API_BASE_URL } from "./apiBaseUrl";

type VersionResponse = { version: string };

// The backend answers this when its package metadata is not installed
// (UNKNOWN_VERSION in backend/app/services/version_service.py): it means
// "cannot be resolved", so it is treated the same as a failed request.
const UNKNOWN_VERSION = "unknown";

const VERSION_URL = `${API_BASE_URL}/api/version`;

/** Resolves to the backend's version, or null whenever it cannot be resolved. Never throws. */
export async function fetchAppVersion(): Promise<string | null> {
  try {
    const response = await fetch(VERSION_URL);

    if (!response.ok) {
      return null;
    }

    const body = (await response.json()) as Partial<VersionResponse> | null;
    const version = body?.version;

    if (typeof version !== "string") {
      return null;
    }

    const trimmed = version.trim();
    return trimmed === "" || trimmed === UNKNOWN_VERSION ? null : trimmed;
  } catch {
    return null;
  }
}
