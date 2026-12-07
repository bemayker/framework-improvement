// Client for the backend's version endpoint (TEST-08, build commit added in TEST-10).
import { API_BASE_URL } from "./client";

const VERSION_URL = `${API_BASE_URL}/api/version`;

/** The value the backend reports when its package metadata or build commit is not set. */
export const UNRESOLVED_BACKEND_VERSION = "unknown";

/** What the backend reports about its build; each field is null when unusable. */
export interface BackendBuildInfo {
  version: string | null;
  commit: string | null;
}

/** Trims a reported field; null when it is not a string, blank or the `unknown` sentinel. */
function normalizeField(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" || trimmed === UNRESOLVED_BACKEND_VERSION
    ? null
    : trimmed;
}

/**
 * Fetches the backend's version and build commit. Each resolves to null when the
 * backend reports nothing usable (missing, blank or the `unknown` sentinel); a bad
 * commit never rejects the call. Rejects on a failed request or a non-string version.
 */
export async function getBackendBuildInfo(): Promise<BackendBuildInfo> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as {
    version?: unknown;
    commit?: unknown;
  } | null;

  if (typeof body?.version !== "string") {
    throw new Error("Unexpected version response");
  }

  return {
    version: normalizeField(body.version),
    commit: normalizeField(body.commit),
  };
}
