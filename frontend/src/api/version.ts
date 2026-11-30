import { API_BASE_URL } from "./baseUrl";

export type VersionResponse = {
  version: string;
};

const VERSION_URL = `${API_BASE_URL}/api/version`;

// The backend answers with this placeholder when its package metadata is
// missing; it is not a version, so the client treats it as unresolved.
const UNKNOWN_VERSION = "unknown";

/** Fetches the backend's version; throws when no usable version comes back. */
export async function fetchBackendVersion(): Promise<string> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as Partial<VersionResponse> | null;
  const version = body?.version;

  if (
    typeof version !== "string" ||
    version.trim() === "" ||
    version === UNKNOWN_VERSION
  ) {
    throw new Error("The backend did not report a usable version");
  }

  return version;
}
