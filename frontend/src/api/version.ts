// Client for GET /api/version (TEST-08): the footer shows the backend's version,
// so every response that is not a usable version is an error the caller can
// turn into "no version" instead of rendering a placeholder.
import { API_BASE_URL } from "./baseUrl";

const VERSION_URL = `${API_BASE_URL}/api/version`;

// What the backend returns when its package metadata is not installed.
const UNKNOWN_VERSION = "unknown";

type VersionResponse = {
  version?: unknown;
};

/** Fetches the backend version, throwing unless it is a real version string. */
export async function fetchBackendVersion(): Promise<string> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as VersionResponse | null;
  const version = body?.version;

  if (typeof version !== "string" || version === "") {
    throw new Error("Loading the version failed: no version in the response");
  }

  if (version === UNKNOWN_VERSION) {
    throw new Error("Loading the version failed: the backend reports unknown");
  }

  return version;
}
