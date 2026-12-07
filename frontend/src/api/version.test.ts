import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getBackendBuildInfo } from "./version";

const DEFAULT_VERSION_URL = "http://localhost:8010/api/version";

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

  it("returns the version the backend reports from the default base URL", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ version: "0.1.0", commit: "0123456789ab" }),
    );

    await expect(getBackendBuildInfo()).resolves.toMatchObject({
      version: "0.1.0",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(DEFAULT_VERSION_URL);
  });

  it("returns the version and the commit the backend reports", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ version: "0.1.0", commit: "0123456789ab" }),
    );

    await expect(getBackendBuildInfo()).resolves.toEqual({
      version: "0.1.0",
      commit: "0123456789ab",
    });
  });

  it("throws with the status and reason when the response is not OK", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
      json: async () => ({}),
    } as Response);

    await expect(getBackendBuildInfo()).rejects.toThrow(
      "Loading the version failed: 500 Internal Server Error",
    );
  });

  it("throws when the body has no string version", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: 3 }));

    await expect(getBackendBuildInfo()).rejects.toThrow(
      "Unexpected version response",
    );
  });

  it("returns a null version when the backend reports the unknown sentinel", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "unknown" }));

    await expect(getBackendBuildInfo()).resolves.toMatchObject({
      version: null,
    });
  });

  it("returns a null version when the backend reports a blank version", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "   " }));

    await expect(getBackendBuildInfo()).resolves.toMatchObject({
      version: null,
    });
  });

  it("propagates a network error", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(getBackendBuildInfo()).rejects.toThrow("Failed to fetch");
  });

  it("returns a null commit when the backend reports the unknown sentinel", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "0.1.0", commit: "unknown" }));

    await expect(getBackendBuildInfo()).resolves.toEqual({
      version: "0.1.0",
      commit: null,
    });
  });

  it("returns a null commit when the response has no commit", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "0.1.0" }));

    await expect(getBackendBuildInfo()).resolves.toEqual({
      version: "0.1.0",
      commit: null,
    });
  });

  it("returns a null commit when the commit is blank or not a string", async () => {
    fetchMock.mockResolvedValueOnce(okResponse({ version: "0.1.0", commit: "  " }));
    fetchMock.mockResolvedValueOnce(okResponse({ version: "0.1.0", commit: 42 }));

    await expect(getBackendBuildInfo()).resolves.toMatchObject({ commit: null });
    await expect(getBackendBuildInfo()).resolves.toMatchObject({ commit: null });
  });

  it("trims the commit the backend reports", async () => {
    fetchMock.mockResolvedValue(
      okResponse({ version: "0.1.0", commit: " 0123456789ab " }),
    );

    await expect(getBackendBuildInfo()).resolves.toMatchObject({
      commit: "0123456789ab",
    });
  });
});
