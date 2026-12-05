// Client for the backend's version endpoint. Every unresolved case collapses
// to null so the footer never has to distinguish why the version is missing.

import { API_BASE_URL } from "./baseUrl";

export type VersionResponse = {
  version: string;
};

const VERSION_URL = `${API_BASE_URL}/api/version`;
const REQUEST_TIMEOUT_MS = 5000;
// The backend answers with this when its package metadata is not installed.
const UNKNOWN_VERSION = "unknown";

/** Resolves to the backend's version, or null whenever it cannot be resolved. */
export async function fetchBackendVersion(): Promise<string | null> {
  try {
    const response = await fetch(VERSION_URL, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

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
