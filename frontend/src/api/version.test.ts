import { describe, it, expect, vi, afterEach } from "vitest";
import { getBackendVersion } from "./version";

function stubFetch(response: Partial<Response> & { json?: () => Promise<unknown> }) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("getBackendVersion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("returns the version and the commit the backend sent", async () => {
    const fetchMock = stubFetch({
      ok: true,
      json: async () => ({ version: "0.1.0", commit: "0123456789ab" }),
    });

    await expect(getBackendVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: "0123456789ab",
    });
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:8010/api/version");
  });

  it("returns a null commit when the commit is missing, blank, not a string or unknown", async () => {
    const bodies = [
      { version: "0.1.0" },
      { version: "0.1.0", commit: "   " },
      { version: "0.1.0", commit: 12345 },
      { version: "0.1.0", commit: null },
      { version: "0.1.0", commit: "unknown" },
    ];

    for (const body of bodies) {
      stubFetch({ ok: true, json: async () => body });
      await expect(getBackendVersion()).resolves.toEqual({
        version: "0.1.0",
        commit: null,
      });
    }
  });

  it("uses VITE_API_BASE_URL instead of the default when it is configured", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://notes.example.test");
    vi.resetModules();
    const { getBackendVersion: getVersionWithConfiguredBase } = await import("./version");
    const fetchMock = stubFetch({
      ok: true,
      json: async () => ({ version: "0.1.0" }),
    });

    await getVersionWithConfiguredBase();

    expect(fetchMock).toHaveBeenCalledWith("https://notes.example.test/api/version");
  });

  it("rejects when the response is not OK", async () => {
    stubFetch({ ok: false, status: 500, statusText: "Server Error" });

    await expect(getBackendVersion()).rejects.toThrow(
      "Loading the version failed: 500 Server Error",
    );
  });

  it("rejects when the body carries no version string", async () => {
    stubFetch({ ok: true, json: async () => ({ version: 3 }) });
    await expect(getBackendVersion()).rejects.toThrow();

    stubFetch({ ok: true, json: async () => ({ version: "  " }) });
    await expect(getBackendVersion()).rejects.toThrow();

    stubFetch({ ok: true, json: async () => ({}) });
    await expect(getBackendVersion()).rejects.toThrow();
  });

  it("rejects when the backend reports the unknown sentinel", async () => {
    stubFetch({ ok: true, json: async () => ({ version: "unknown" }) });

    await expect(getBackendVersion()).rejects.toThrow();
  });

  it("rejects when the network request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));

    await expect(getBackendVersion()).rejects.toThrow("offline");
  });
});
