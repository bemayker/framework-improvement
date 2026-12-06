import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fetchAppVersion } from "./version";

// `fetch` is stubbed (not the module), so the real client body runs.
function okResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    statusText: "OK",
    json: async () => body,
  } as Response;
}

const fetchMock = vi.fn<typeof fetch>();

describe("fetchAppVersion", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("returns the version the backend reports from /api/version", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "3.2.1-test", commit: "0123456789ab" }));

    await expect(fetchAppVersion()).resolves.toEqual({
      version: "3.2.1-test",
      commit: "0123456789ab",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/api\/version$/);
  });

  it("returns the commit the backend reports alongside the version", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "1.0.0", commit: " abcdef123456 " }));

    const info = await fetchAppVersion();

    expect(info?.commit).toBe("abcdef123456");
  });

  it("returns a null commit when it is missing, blank or the unknown sentinel", async () => {
    for (const body of [
      { version: "1.0.0" },
      { version: "1.0.0", commit: "   " },
      { version: "1.0.0", commit: 42 },
      { version: "1.0.0", commit: "unknown" },
    ]) {
      fetchMock.mockResolvedValueOnce(okResponse(body));
      await expect(fetchAppVersion()).resolves.toEqual({ version: "1.0.0", commit: null });
    }
  });

  it("returns null when the response is not OK", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
      json: async () => ({ version: "1.0.0" }),
    } as Response);

    await expect(fetchAppVersion()).resolves.toBeNull();
  });

  it("returns null when the request fails", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(fetchAppVersion()).resolves.toBeNull();
  });

  it("returns null when the body carries no usable version", async () => {
    for (const body of [{}, { version: 3 }, { version: "   " }, null]) {
      fetchMock.mockResolvedValueOnce(okResponse(body));
      await expect(fetchAppVersion()).resolves.toBeNull();
    }

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: "OK",
      json: async () => {
        throw new SyntaxError("not JSON");
      },
    } as unknown as Response);
    await expect(fetchAppVersion()).resolves.toBeNull();
  });

  it("returns null for the backend's unknown sentinel", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "unknown" }));

    await expect(fetchAppVersion()).resolves.toBeNull();
  });

  it("requests /api/version from VITE_API_BASE_URL when it is configured", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://notes.example.test");
    vi.resetModules();
    const { fetchAppVersion: fetchWithConfiguredBase } = await import("./version");
    fetchMock.mockResolvedValue(okResponse({ version: "1.0.0" }));

    await fetchWithConfiguredBase();

    expect(fetchMock).toHaveBeenCalledWith("https://notes.example.test/api/version");
  });
});
