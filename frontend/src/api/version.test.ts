import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { API_BASE_URL } from "./baseUrl";
import { getBackendVersion } from "./version";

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

  it("requests GET /api/version from the default base URL and returns the version", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "0.1.0" }));

    await expect(getBackendVersion()).resolves.toBe("0.1.0");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(VERSION_URL);
  });

  it("returns null when the backend reports the unknown sentinel", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "unknown" }));

    await expect(getBackendVersion()).resolves.toBeNull();
  });

  it("throws with the status and reason when the version response is not OK", async () => {
    fetchMock.mockResolvedValue(failedResponse(503, "Service Unavailable"));

    await expect(getBackendVersion()).rejects.toThrow(
      "Loading the version failed: 503 Service Unavailable",
    );
  });

  it("throws when the version response has no string version", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: 1 }));

    await expect(getBackendVersion()).rejects.toThrow(
      "Loading the version failed: unexpected response",
    );
  });
});
