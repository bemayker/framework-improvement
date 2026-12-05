import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getBackendVersion } from "./version";

// `fetch` is stubbed, so the real client body runs for every outcome.
const fetchMock = vi.fn<typeof fetch>();

function okResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    statusText: "OK",
    json: async () => body,
  } as Response;
}

describe("version API client", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the version string from GET /api/version", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "0.1.0" }));

    await expect(getBackendVersion()).resolves.toBe("0.1.0");

    expect(fetchMock).toHaveBeenCalledWith("http://localhost:8010/api/version");
  });

  it("rejects when the response is not ok", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 503,
      statusText: "Service Unavailable",
      json: async () => ({}),
    } as Response);

    await expect(getBackendVersion()).rejects.toThrow(
      "Loading the version failed: 503 Service Unavailable",
    );
  });

  it("rejects when the body carries no non-empty version string", async () => {
    fetchMock.mockResolvedValueOnce(okResponse({}));
    await expect(getBackendVersion()).rejects.toThrow("no version");

    fetchMock.mockResolvedValueOnce(okResponse({ version: "" }));
    await expect(getBackendVersion()).rejects.toThrow("no version");

    fetchMock.mockResolvedValueOnce(okResponse({ version: 3 }));
    await expect(getBackendVersion()).rejects.toThrow("no version");
  });

  it("rejects when the network request fails", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(getBackendVersion()).rejects.toThrow("Failed to fetch");
  });
});
