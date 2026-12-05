import { API_BASE_URL } from "./baseUrl";

// Mirrors UNKNOWN_VERSION in backend/app/services/version_service.py: the backend
// answers 200 with this value when it cannot read its own version, and the footer
// must treat that as "no version" rather than print it.
const BACKEND_UNKNOWN_VERSION = "unknown";

// Mirrors DEFAULT_BUILD_COMMIT in backend/app/core/config.py: the backend answers
// this when BUILD_COMMIT is unset, and slicing it would print a word that reads
// like a commit.
const BACKEND_UNKNOWN_COMMIT = "unknown";

const VERSION_URL = `${API_BASE_URL}/api/version`;

export type BackendBuildInfo = {
  version: string | null;
  commit: string | null;
};

type VersionResponse = {
  version?: unknown;
  commit?: unknown;
};

/** Fetches the backend's version and build commit, each null when the backend reports it as unknown or absent. */
export async function getBackendBuildInfo(): Promise<BackendBuildInfo> {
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

  // An older backend without the commit field must still show its version.
  const hasUsableCommit =
    typeof body.commit === "string" &&
    body.commit !== "" &&
    body.commit !== BACKEND_UNKNOWN_COMMIT;

  return {
    version: body.version === BACKEND_UNKNOWN_VERSION ? null : body.version,
    commit: hasUsableCommit ? (body.commit as string) : null,
  };
}
