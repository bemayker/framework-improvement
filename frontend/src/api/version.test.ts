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

  it("returns the version and commit from GET /api/version", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ version: "0.1.0", commit: "a1b2c3d4e5f6" }),
    );

    await expect(getBackendVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: "a1b2c3d4e5f6",
    });

    expect(fetchMock).toHaveBeenCalledWith("http://localhost:8010/api/version");
  });

  it("returns a null commit when the body carries no usable commit", async () => {
    const unusableCommits = [{}, { commit: "" }, { commit: 7 }, { commit: "unknown" }];

    for (const extra of unusableCommits) {
      fetchMock.mockResolvedValueOnce(okResponse({ version: "0.1.0", ...extra }));
      await expect(getBackendVersion()).resolves.toEqual({
        version: "0.1.0",
        commit: null,
      });
    }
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
