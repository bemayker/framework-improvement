import { API_BASE_URL } from "./baseUrl";

// Mirrors UNKNOWN_VERSION in backend/app/services/version_service.py: the backend
// answers 200 with this value when it cannot read its own version, and the footer
// must treat that as "no version" rather than print it.
const BACKEND_UNKNOWN_VERSION = "unknown";

const VERSION_URL = `${API_BASE_URL}/api/version`;

type VersionResponse = {
  version?: unknown;
};

/** Fetches the backend's version, or null when the backend reports it as unknown. */
export async function getBackendVersion(): Promise<string | null> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as VersionResponse;

  if (typeof body.version !== "string" || body.version === "") {
    throw new Error("Loading the version failed: unexpected response");
  }

  return body.version === BACKEND_UNKNOWN_VERSION ? null : body.version;
}
