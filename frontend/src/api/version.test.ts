import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getAppVersion } from "./version";

const DEFAULT_VERSION_URL = "http://localhost:8010/api/version";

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
    fetchMock.mockResolvedValue(okResponse({ version: " 1.2.3 " }));

    await expect(getAppVersion()).resolves.toEqual({ version: "1.2.3", commit: null });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(DEFAULT_VERSION_URL);
  });

  it("cuts the commit to its first 7 characters", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ version: "1.2.3", commit: " 0123456789ab " }),
    );

    await expect(getAppVersion()).resolves.toEqual({
      version: "1.2.3",
      commit: "0123456",
    });
  });

  it("returns a null commit when it is missing, blank or unknown", async () => {
    const bodies = [
      { version: "1.2.3" },
      { version: "1.2.3", commit: "   " },
      { version: "1.2.3", commit: "unknown" },
      { version: "1.2.3", commit: 12345 },
      { version: "1.2.3", commit: null },
    ];
    for (const body of bodies) {
      fetchMock.mockResolvedValueOnce(okResponse(body));

      await expect(getAppVersion()).resolves.toEqual({ version: "1.2.3", commit: null });
    }
  });

  it("throws with the status and reason when the response is not OK", async () => {
    fetchMock.mockResolvedValue(failedResponse(503, "Service Unavailable"));

    await expect(getAppVersion()).rejects.toThrow(
      "Loading the version failed: 503 Service Unavailable",
    );
  });

  it("throws when the body carries no usable version", async () => {
    for (const body of [{}, { version: 7 }, { version: null }, { version: "   " }, null]) {
      fetchMock.mockResolvedValueOnce(okResponse(body));

      await expect(getAppVersion()).rejects.toThrow("Version unavailable");
    }
  });

  it("throws on the backend's unknown sentinel", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "unknown" }));

    await expect(getAppVersion()).rejects.toThrow("Version unavailable");
  });
});
