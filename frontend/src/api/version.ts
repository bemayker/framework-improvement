// Client for the backend's GET /api/version, the footer's single version source.
import { API_BASE_URL } from "./baseUrl";

export type VersionResponse = {
  version: string;
};

const VERSION_URL = `${API_BASE_URL}/api/version`;

/** Fetches the version the running backend reports. */
export async function getBackendVersion(): Promise<string> {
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

  return body.version;
}
