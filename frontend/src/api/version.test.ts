import { describe, it, expect, vi, afterEach } from "vitest";
import { fetchBackendVersion } from "./version";

function stubFetch(response: Partial<Response> & { json?: () => Promise<unknown> }) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    statusText: "OK",
    ...response,
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("fetchBackendVersion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("fetchBackendVersion returns the version and the first 7 characters of the commit from GET /api/version", async () => {
    const fetchMock = stubFetch({
      json: async () => ({ version: "0.1.0", commit: "0123456789ab" }),
    });

    await expect(fetchBackendVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: "0123456",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/api\/version$/);
  });

  it("fetchBackendVersion resolves a null commit for the unknown sentinel", async () => {
    stubFetch({ json: async () => ({ version: "0.1.0", commit: "unknown" }) });

    await expect(fetchBackendVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: null,
    });
  });

  it("fetchBackendVersion resolves a null commit when the response has no string commit", async () => {
    stubFetch({ json: async () => ({ version: "0.1.0" }) });
    await expect(fetchBackendVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: null,
    });

    stubFetch({ json: async () => ({ version: "0.1.0", commit: 42 }) });
    await expect(fetchBackendVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: null,
    });
  });

  it("fetchBackendVersion resolves a null commit for a blank commit and keeps a short one whole", async () => {
    stubFetch({ json: async () => ({ version: "0.1.0", commit: "   " }) });
    await expect(fetchBackendVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: null,
    });

    stubFetch({ json: async () => ({ version: "0.1.0", commit: " abc " }) });
    await expect(fetchBackendVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: "abc",
    });
  });

  it("fetchBackendVersion resolves a null version for the unknown sentinel", async () => {
    stubFetch({ json: async () => ({ version: "unknown", commit: "0123456789ab" }) });

    await expect(fetchBackendVersion()).resolves.toEqual({
      version: null,
      commit: "0123456",
    });
  });

  it("fetchBackendVersion resolves a null version for an empty version", async () => {
    stubFetch({ json: async () => ({ version: "  " }) });

    await expect(fetchBackendVersion()).resolves.toEqual({
      version: null,
      commit: null,
    });
  });

  it("fetchBackendVersion throws when GET /api/version responds non-OK", async () => {
    stubFetch({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
    });

    await expect(fetchBackendVersion()).rejects.toThrow(
      "Loading the version failed: 500 Internal Server Error",
    );
  });

  it("fetchBackendVersion throws when the response has no string version", async () => {
    stubFetch({ json: async () => ({ version: 3 }) });

    await expect(fetchBackendVersion()).rejects.toThrow("no version");
  });

  it("fetchBackendVersion propagates a network failure", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await expect(fetchBackendVersion()).rejects.toThrow("Failed to fetch");
  });
});
