// Client for the backend version endpoint: the footer never calls fetch itself.
import { API_BASE_URL } from "./baseUrl";

const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend answers with this sentinel when it cannot read its own metadata.
const UNKNOWN_VERSION = "unknown";

type VersionResponse = {
  version?: unknown;
};

/**
 * Fetches the backend version, or null when the backend has none to report.
 * Extra response fields are ignored; a non-OK response throws.
 */
export async function fetchBackendVersion(): Promise<string | null> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as VersionResponse;
  const { version } = body;

  if (typeof version !== "string" || version === "" || version === UNKNOWN_VERSION) {
    return null;
  }

  return version;
}
