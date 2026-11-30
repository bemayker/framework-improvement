import { API_BASE_URL } from "./baseUrl";

const VERSION_URL = `${API_BASE_URL}/api/version`;

// Answer of backend/app/services/version_service.py when its distribution
// metadata is missing: a misconfiguration, never a version to display.
const UNKNOWN_VERSION_SENTINEL = "unknown";

/** Fetches the backend's version, throwing whenever no usable version comes back. */
export async function getAppVersion(): Promise<string> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as { version?: unknown } | null;
  const version = body?.version;

  if (typeof version !== "string") {
    throw new Error("Version unavailable");
  }

  const trimmed = version.trim();
  if (trimmed === "" || trimmed === UNKNOWN_VERSION_SENTINEL) {
    throw new Error("Version unavailable");
  }

  return trimmed;
}
