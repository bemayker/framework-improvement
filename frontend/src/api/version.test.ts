import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { API_BASE_URL } from "./baseUrl";
import { getBackendBuildInfo } from "./version";

// Resolved from the same module the client uses, so the test covers the wiring, not a literal.
const VERSION_URL = `${API_BASE_URL}/api/version`;

function okResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    statusText: "OK",
    json: async () => body,
  } as Response;
}

function failedResponse(status: number, statusText: string): Response {
  return {
    ok: false,
    status,
    statusText,
    json: async () => ({}),
  } as Response;
}

const fetchMock = vi.fn<typeof fetch>();

describe("version API client", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the version and the commit from GET /api/version", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ version: "0.1.0", commit: "0123456789ab" }),
    );

    await expect(getBackendBuildInfo()).resolves.toEqual({
      version: "0.1.0",
      commit: "0123456789ab",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(VERSION_URL);
  });

  it("returns a null version when the backend reports the unknown sentinel", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ version: "unknown", commit: "0123456789ab" }),
    );

    await expect(getBackendBuildInfo()).resolves.toEqual({
      version: null,
      commit: "0123456789ab",
    });
  });

  it("returns a null commit when the backend reports the unknown commit sentinel", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ version: "0.1.0", commit: "unknown" }),
    );

    await expect(getBackendBuildInfo()).resolves.toEqual({
      version: "0.1.0",
      commit: null,
    });
  });

  it("returns a null commit when the response carries no string commit", async () => {
    for (const body of [
      { version: "0.1.0" },
      { version: "0.1.0", commit: 42 },
      { version: "0.1.0", commit: null },
      { version: "0.1.0", commit: "" },
    ]) {
      fetchMock.mockResolvedValue(okResponse(body));

      await expect(getBackendBuildInfo()).resolves.toEqual({
        version: "0.1.0",
        commit: null,
      });
    }
  });

  it("throws with the status and reason when the version response is not OK", async () => {
    fetchMock.mockResolvedValue(failedResponse(503, "Service Unavailable"));

    await expect(getBackendBuildInfo()).rejects.toThrow(
      "Loading the version failed: 503 Service Unavailable",
    );
  });

  it("throws when the version response has no string version", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: 1, commit: "0123456789ab" }));

    await expect(getBackendBuildInfo()).rejects.toThrow(
      "Loading the version failed: unexpected response",
    );
  });
});
