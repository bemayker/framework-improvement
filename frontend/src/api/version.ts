// Client for the backend's GET /api/version: the footer shows the backend's
// version at runtime, so a rebuilt frontend never reports its own.
import { API_BASE_URL } from "./apiBaseUrl";

type VersionResponse = { version: string; commit: string };

/** The usable parts of the backend's /api/version answer; commit is null when none is configured. */
export type AppVersionInfo = { version: string; commit: string | null };

// The backend answers this when its package metadata is not installed, or when
// no build commit is configured (UNKNOWN_VERSION in
// backend/app/services/version_service.py): it means "cannot be resolved", so
// it is treated the same as a failed request (version) or an absent value (commit).
const UNKNOWN_VERSION = "unknown";

const VERSION_URL = `${API_BASE_URL}/api/version`;

/** Trims a reported string and maps blank, non-string and "unknown" values to null. */
function normalizeReported(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed === "" || trimmed === UNKNOWN_VERSION ? null : trimmed;
}

/** Resolves to the backend's version and commit, or null whenever the version cannot be resolved. Never throws. */
export async function fetchAppVersion(): Promise<AppVersionInfo | null> {
  try {
    const response = await fetch(VERSION_URL);

    if (!response.ok) {
      return null;
    }

    const body = (await response.json()) as Partial<VersionResponse> | null;
    const version = normalizeReported(body?.version);

    if (version === null) {
      return null;
    }

    return { version, commit: normalizeReported(body?.commit) };
  } catch {
    return null;
  }
}
