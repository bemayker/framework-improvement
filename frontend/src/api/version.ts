// Client for the backend's version endpoint (TEST-08).
import { API_BASE_URL } from "./client";

const VERSION_URL = `${API_BASE_URL}/api/version`;

/** The value the backend reports when its package metadata is not installed. */
export const UNRESOLVED_BACKEND_VERSION = "unknown";

/**
 * Fetches the backend's version. Resolves to null when the backend reports no
 * usable version (empty or the `unknown` sentinel); rejects on a failed request
 * or an unexpected response shape.
 */
export async function getBackendVersion(): Promise<string | null> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as { version?: unknown } | null;

  if (typeof body?.version !== "string") {
    throw new Error("Unexpected version response");
  }

  const version = body.version.trim();
  return version === "" || version === UNRESOLVED_BACKEND_VERSION
    ? null
    : version;
}
