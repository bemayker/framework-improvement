import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fetchBackendVersion } from "./version";
import { API_BASE_URL } from "./baseUrl";

const fetchMock = vi.fn();

function jsonResponse(body: unknown, init?: ResponseInit): Response {
  return new Response(JSON.stringify(body), init);
}

describe("fetchBackendVersion", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requests /api/version from the configured API base URL", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ version: "0.1.0" }));

    await fetchBackendVersion();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(`${API_BASE_URL}/api/version`);
  });

  it("returns the version the backend reported", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ version: " 0.1.0 " }));

    await expect(fetchBackendVersion()).resolves.toMatchObject({
      version: "0.1.0",
    });
  });

  it("returns the commit the backend reported", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ version: "0.1.0", commit: " 4c9353034c00 " }),
    );

    await expect(fetchBackendVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: "4c9353034c00",
    });
  });

  it("returns a null commit for a missing, blank or unknown commit", async () => {
    for (const commit of [undefined, "", "   ", 7, null, "unknown"]) {
      fetchMock.mockResolvedValueOnce(jsonResponse({ version: "0.1.0", commit }));
      await expect(fetchBackendVersion()).resolves.toEqual({
        version: "0.1.0",
        commit: null,
      });
    }
  });

  it("returns null when the request fails", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(fetchBackendVersion()).resolves.toBeNull();
  });

  it("returns null when the response is not OK", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ version: "0.1.0" }, { status: 500 }),
    );

    await expect(fetchBackendVersion()).resolves.toBeNull();
  });

  it("returns null when the body has no usable version", async () => {
    for (const body of [{}, { version: "   " }, { version: 3 }, null]) {
      fetchMock.mockResolvedValueOnce(jsonResponse(body));
      await expect(fetchBackendVersion()).resolves.toBeNull();
    }

    fetchMock.mockResolvedValueOnce(new Response("not json"));
    await expect(fetchBackendVersion()).resolves.toBeNull();
  });

  it("returns null for the backend's unknown sentinel", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ version: "unknown" }));

    await expect(fetchBackendVersion()).resolves.toBeNull();
  });
});
