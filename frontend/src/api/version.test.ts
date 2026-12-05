import { describe, it, expect, vi, afterEach } from "vitest";
import { fetchBackendVersion } from "./version";

function stubFetch(response: Partial<Response> & { json?: () => Promise<unknown> }) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("fetchBackendVersion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("returns the version and the commit from GET /api/version", async () => {
    const fetchMock = stubFetch({
      ok: true,
      json: async () => ({ version: "0.1.0", commit: "0123456789ab" }),
    });

    await expect(fetchBackendVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: "0123456789ab",
    });
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:8010/api/version");
  });

  it("returns a null commit when the backend reports the unknown sentinel", async () => {
    stubFetch({
      ok: true,
      json: async () => ({ version: "0.1.0", commit: "unknown" }),
    });

    await expect(fetchBackendVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: null,
    });
  });

  it("returns a null commit when the commit is empty, missing or not a string", async () => {
    for (const body of [
      { version: "0.1.0", commit: "" },
      { version: "0.1.0" },
      { version: "0.1.0", commit: 123 },
      { version: "0.1.0", commit: null },
    ]) {
      stubFetch({ ok: true, json: async () => body });

      await expect(fetchBackendVersion()).resolves.toEqual({
        version: "0.1.0",
        commit: null,
      });
    }
  });

  it("throws when the response is not OK", async () => {
    stubFetch({ ok: false, status: 500, statusText: "Server Error" });

    await expect(fetchBackendVersion()).rejects.toThrow("500");
  });

  it("throws when the body has no string version", async () => {
    stubFetch({ ok: true, json: async () => ({ version: 1 }) });

    await expect(fetchBackendVersion()).rejects.toThrow("malformed");
  });

  it("throws when the version is an empty string", async () => {
    stubFetch({ ok: true, json: async () => ({ version: "" }) });

    await expect(fetchBackendVersion()).rejects.toThrow("malformed");
  });

  it("throws when the backend answers with the unknown sentinel", async () => {
    stubFetch({ ok: true, json: async () => ({ version: "unknown" }) });

    await expect(fetchBackendVersion()).rejects.toThrow("unknown");
  });

  it("calls the configured base URL when VITE_API_BASE_URL is set", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.example.test");
    vi.resetModules();
    const fetchMock = stubFetch({
      ok: true,
      json: async () => ({ version: "2.0.0" }),
    });

    const { fetchBackendVersion: freshFetch } = await import("./version");

    await expect(freshFetch()).resolves.toEqual({ version: "2.0.0", commit: null });
    expect(fetchMock).toHaveBeenCalledWith("https://api.example.test/api/version");
  });
});
