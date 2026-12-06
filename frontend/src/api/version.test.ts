import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const fetchMock = vi.fn<typeof fetch>();

function okResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    statusText: "OK",
    json: async () => body,
  } as Response;
}

// config.ts reads the environment at import time, so each test imports a fresh copy.
async function loadClient() {
  vi.resetModules();
  return import("./version");
}

describe("version API client", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("returns the version the backend reports, from the default base URL", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "0.1.0" }));
    const { fetchAppVersion } = await loadClient();

    await expect(fetchAppVersion()).resolves.toEqual({ version: "0.1.0", commit: null });
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:8010/api/version");
  });

  it("returns the first 7 characters of the commit the backend reports", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ version: "0.1.0", commit: "0123456789ab" }),
    );
    const { fetchAppVersion } = await loadClient();

    await expect(fetchAppVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: "0123456",
    });
  });

  it("returns a null commit when the backend reports none that is usable", async () => {
    const { fetchAppVersion } = await loadClient();

    for (const commit of [undefined, 7, "", "   ", "unknown"]) {
      fetchMock.mockResolvedValueOnce(okResponse({ version: "0.1.0", commit }));
      await expect(fetchAppVersion()).resolves.toEqual({
        version: "0.1.0",
        commit: null,
      });
    }
  });

  it("throws with the status and reason when the response is not OK", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 503,
      statusText: "Service Unavailable",
      json: async () => ({}),
    } as Response);
    const { fetchAppVersion } = await loadClient();

    await expect(fetchAppVersion()).rejects.toThrow(
      "Loading the version failed: 503 Service Unavailable",
    );
  });

  it("returns null when the body has no usable version", async () => {
    const { fetchAppVersion } = await loadClient();

    for (const body of [{}, { version: 3 }, { version: "   " }, null]) {
      fetchMock.mockResolvedValueOnce(okResponse(body));
      await expect(fetchAppVersion()).resolves.toBeNull();
    }
  });

  it("returns null when the backend reports the unknown sentinel", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "unknown" }));
    const { fetchAppVersion } = await loadClient();

    await expect(fetchAppVersion()).resolves.toBeNull();
  });

  it("uses VITE_API_BASE_URL instead of the default when it is configured", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.example.test");
    fetchMock.mockResolvedValue(okResponse({ version: "2.0.0" }));
    const { fetchAppVersion } = await loadClient();

    await fetchAppVersion();

    expect(fetchMock).toHaveBeenCalledWith("https://api.example.test/api/version");
  });
});
