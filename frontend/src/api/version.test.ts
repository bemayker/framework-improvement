import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getBackendBuild } from "./version";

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

  it("fetches the version from the backend's /api/version endpoint", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ version: "0.1.0", commit: "0123456789ab" }),
    );

    await expect(getBackendBuild()).resolves.toEqual({
      version: "0.1.0",
      commit: "0123456",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(DEFAULT_VERSION_URL);
  });

  it("returns the commit cut to its first 7 characters", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ version: "0.1.0", commit: "0123456789ab" }),
    );

    const build = await getBackendBuild();

    expect(build.commit).toBe("0123456");
  });

  it("returns a null commit when the backend reports its unknown sentinel", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ version: "0.1.0", commit: "unknown" }),
    );

    await expect(getBackendBuild()).resolves.toEqual({
      version: "0.1.0",
      commit: null,
    });
  });

  it("returns a null commit when the commit field is missing", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "0.1.0" }));

    await expect(getBackendBuild()).resolves.toEqual({
      version: "0.1.0",
      commit: null,
    });
  });

  it("returns a null commit when the commit is empty or not a string", async () => {
    fetchMock.mockResolvedValueOnce(okResponse({ version: "0.1.0", commit: "" }));
    fetchMock.mockResolvedValueOnce(okResponse({ version: "0.1.0", commit: 42 }));

    await expect(getBackendBuild()).resolves.toMatchObject({ commit: null });
    await expect(getBackendBuild()).resolves.toMatchObject({ commit: null });
  });

  it("returns a null version when the backend reports its unknown sentinel", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "unknown" }));

    await expect(getBackendBuild()).resolves.toMatchObject({ version: null });
  });

  it("returns a null version when the backend reports an empty version", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "" }));

    await expect(getBackendBuild()).resolves.toMatchObject({ version: null });
  });

  it("throws with the status and reason when the response is not OK", async () => {
    fetchMock.mockResolvedValue(failedResponse(500, "Internal Server Error"));

    await expect(getBackendBuild()).rejects.toThrow(
      "Loading the version failed: 500 Internal Server Error",
    );
  });

  it("throws when the body has no string version", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: 1 }));

    await expect(getBackendBuild()).rejects.toThrow(
      "Loading the version failed",
    );
  });

  it("throws when the body is not an object", async () => {
    fetchMock.mockResolvedValue(okResponse(null));

    await expect(getBackendBuild()).rejects.toThrow(
      "Loading the version failed",
    );
  });

  it("propagates a network failure", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(getBackendBuild()).rejects.toThrow("Failed to fetch");
  });
});
