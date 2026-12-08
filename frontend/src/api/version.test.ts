import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getBackendVersion } from "./version";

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

  it("returns the version the backend sent, from the default base URL", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "0.1.0", commit: "577e259711e6" }));

    await expect(getBackendVersion()).resolves.toMatchObject({ version: "0.1.0" });
    expect(fetchMock).toHaveBeenCalledWith(DEFAULT_VERSION_URL);
  });

  it("returns the commit the backend sent alongside the version", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "0.1.0", commit: "577e259711e6" }));

    await expect(getBackendVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: "577e259711e6",
    });
  });

  it("returns a null commit when the response carries no commit string", async () => {
    for (const body of [
      { version: "0.1.0" },
      { version: "0.1.0", commit: 42 },
      { version: "0.1.0", commit: "  " },
      { version: "0.1.0", commit: null },
    ]) {
      fetchMock.mockResolvedValue(okResponse(body));

      await expect(getBackendVersion()).resolves.toEqual({ version: "0.1.0", commit: null });
    }
  });

  it("throws when the backend answers with a non-OK status", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
      json: async () => ({}),
    } as Response);

    await expect(getBackendVersion()).rejects.toThrow(
      "Loading the version failed: 500 Internal Server Error",
    );
  });

  it("throws when the response carries no version string", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: 3 }));
    await expect(getBackendVersion()).rejects.toThrow("Unexpected version response");

    fetchMock.mockResolvedValue(okResponse({}));
    await expect(getBackendVersion()).rejects.toThrow("Unexpected version response");

    fetchMock.mockResolvedValue(okResponse({ version: "  " }));
    await expect(getBackendVersion()).rejects.toThrow("Unexpected version response");
  });

  it("propagates a network error", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(getBackendVersion()).rejects.toThrow("Failed to fetch");
  });
});
