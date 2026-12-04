import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fetchVersion } from "./version";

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
    vi.unstubAllEnvs();
  });

  it("requests GET /api/version from the default base URL", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "0.1.0", commit: "abcdef123456" }));

    await fetchVersion();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(DEFAULT_VERSION_URL);
  });

  it("returns the version with the first 7 characters of the commit", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "0.1.0", commit: "abcdef123456" }));

    await expect(fetchVersion()).resolves.toEqual({ version: "0.1.0", commit: "abcdef1" });
  });

  it("returns a commit shorter than 7 characters whole", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "0.1.0", commit: "abc" }));

    await expect(fetchVersion()).resolves.toEqual({ version: "0.1.0", commit: "abc" });
  });

  it("returns a null commit when the commit is missing, blank or unknown", async () => {
    for (const commit of [undefined, "", "   ", "unknown", 42, null]) {
      fetchMock.mockResolvedValue(okResponse({ version: "0.1.0", commit }));

      await expect(fetchVersion()).resolves.toEqual({ version: "0.1.0", commit: null });
    }
  });

  it("returns null when the response is not OK", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
      json: async () => ({ version: "0.1.0" }),
    } as Response);

    await expect(fetchVersion()).resolves.toBeNull();
  });

  it("returns null when the request rejects", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(fetchVersion()).resolves.toBeNull();
  });

  it("returns null when the body has no usable version", async () => {
    for (const body of [{}, { version: "" }, { version: "   " }, { version: 3 }, null]) {
      fetchMock.mockResolvedValue(okResponse(body));

      await expect(fetchVersion()).resolves.toBeNull();
    }
  });

  it("returns null when the body is not valid JSON", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      statusText: "OK",
      json: async () => {
        throw new SyntaxError("Unexpected token");
      },
    } as unknown as Response);

    await expect(fetchVersion()).resolves.toBeNull();
  });

  it("returns null when the backend reports the unknown sentinel", async () => {
    fetchMock.mockResolvedValue(okResponse({ version: "unknown" }));

    await expect(fetchVersion()).resolves.toBeNull();
  });

  it("uses VITE_API_BASE_URL instead of the default when it is configured", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://notes.example.test");
    vi.resetModules();
    const { fetchVersion: fetchVersionWithConfiguredBase } = await import("./version");
    fetchMock.mockResolvedValue(okResponse({ version: "2.0.0" }));

    await fetchVersionWithConfiguredBase();

    expect(fetchMock).toHaveBeenCalledWith("https://notes.example.test/api/version");
  });
});
