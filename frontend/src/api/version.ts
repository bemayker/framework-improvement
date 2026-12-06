// Client for the backend's GET /api/version, the footer's single version and commit source.
import { API_BASE_URL } from "./baseUrl";

export type VersionResponse = {
  version: string;
  commit: string | null;
};

const VERSION_URL = `${API_BASE_URL}/api/version`;

/** Fetches the version and build commit the running backend reports. */
export async function getBackendVersion(): Promise<VersionResponse> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as Partial<VersionResponse>;
  if (typeof body.version !== "string") {
    throw new Error("Loading the version failed: the response has no version");
  }

  // An older backend sends no commit; the version is still usable without it.
  return {
    version: body.version,
    commit: typeof body.commit === "string" ? body.commit : null,
  };
}
