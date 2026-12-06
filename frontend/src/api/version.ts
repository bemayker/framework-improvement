// Client for the backend's version endpoint: the footer reads the version at
// runtime from the backend instead of bundling its own.
import { API_BASE_URL, requestFailed } from "./client";

type VersionResponse = {
  version: string;
};

// The backend answers this when it cannot resolve its own package metadata.
const UNKNOWN_VERSION = "unknown";

/** Fetches the backend version; resolves null when it is empty or the `unknown` sentinel. */
export async function fetchBackendVersion(): Promise<string | null> {
  const response = await fetch(`${API_BASE_URL}/api/version`);

  if (!response.ok) {
    throw requestFailed("Loading the version", response);
  }

  const body = (await response.json()) as Partial<VersionResponse> | null;

  if (typeof body?.version !== "string") {
    throw new Error("Loading the version failed: response has no version");
  }

  const version = body.version.trim();
  return version === "" || version === UNKNOWN_VERSION ? null : version;
}
