import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { API_BASE_URL } from "./baseUrl";
import { fetchBackendVersion } from "./version";

const VERSION_URL = `${API_BASE_URL}/api/version`;

function okResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    statusText: "OK",
    json: async () => body,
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

  it("returns the version the backend reported", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ version: "0.1.0", commit: "1b2117a2a35e" }),
    );

    await expect(fetchBackendVersion()).resolves.toMatchObject({
      version: "0.1.0",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(VERSION_URL);
  });

  it("returns the version and the first 7 characters of the commit", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ version: "0.1.0", commit: "1b2117a2a35e" }),
    );

    await expect(fetchBackendVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: "1b2117a",
    });
  });

  it("returns a null commit when the backend reports unknown", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ version: "0.1.0", commit: "unknown" }),
    );

    await expect(fetchBackendVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: null,
    });
  });

  it("returns a null commit when the commit is missing or not a string", async () => {
    for (const commit of [undefined, null, "", 42, { sha: "abc" }]) {
      fetchMock.mockResolvedValue(okResponse({ version: "0.1.0", commit }));

      await expect(fetchBackendVersion()).resolves.toEqual({
        version: "0.1.0",
        commit: null,
      });
    }
  });

  it("throws when the response is not OK", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 503,
      statusText: "Service Unavailable",
      json: async () => ({}),
    } as Response);

    await expect(fetchBackendVersion()).rejects.toThrow(
      "Loading the version failed: 503 Service Unavailable",
    );
  });

  it("throws when the body carries no version string", async () => {
    for (const body of [{}, { version: 3 }, { version: "" }, null]) {
      fetchMock.mockResolvedValue(okResponse(body));

      await expect(fetchBackendVersion()).rejects.toThrow(
        "no version in the response",
      );
    }
  });

  it("throws when the backend reports the unknown sentinel", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "unknown" }));

    await expect(fetchBackendVersion()).rejects.toThrow(
      "the backend reports unknown",
    );
  });

  it("propagates a network failure", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(fetchBackendVersion()).rejects.toThrow("Failed to fetch");
  });
});
