// Client for the backend's version endpoint; components never call fetch directly.
import { API_BASE_URL } from "./baseUrl";

export type VersionResponse = {
  version: string;
  commit: string;
};

/** The version plus the build commit; the commit is null when the backend sent no usable one. */
export type BackendVersion = {
  version: string;
  commit: string | null;
};

const VERSION_URL = `${API_BASE_URL}/api/version`;

/** Fetches the version and commit the running backend reports. Rejects when the version cannot be resolved. */
export async function getBackendVersion(): Promise<BackendVersion> {
  const response = await fetch(VERSION_URL);

  if (!response.ok) {
    throw new Error(
      `Loading the version failed: ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as Partial<VersionResponse> | null;

  if (typeof body?.version !== "string" || body.version.trim() === "") {
    throw new Error("Unexpected version response");
  }

  // A missing commit (a backend older than the commit field) must not cost the footer its version.
  const hasCommit = typeof body.commit === "string" && body.commit.trim() !== "";

  return { version: body.version, commit: hasCommit ? (body.commit as string) : null };
}
