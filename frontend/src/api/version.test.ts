import { describe, it, expect, vi, afterEach } from "vitest";
import { fetchBackendVersion } from "./version";

function stubResponse(response: Partial<Response> & { json?: () => unknown }) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("fetchBackendVersion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the version the backend reports from /api/version", async () => {
    const fetchMock = stubResponse({
      ok: true,
      json: async () => ({ version: "0.1.0" }),
    });

    await expect(fetchBackendVersion()).resolves.toBe("0.1.0");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/api\/version$/);
  });

  it("returns null when the backend answers non-OK", async () => {
    stubResponse({ ok: false, status: 500, json: async () => ({ version: "0.1.0" }) });

    await expect(fetchBackendVersion()).resolves.toBeNull();
  });

  it("returns null when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("network")));

    await expect(fetchBackendVersion()).resolves.toBeNull();
  });

  it("returns null for the unknown sentinel", async () => {
    stubResponse({ ok: true, json: async () => ({ version: "unknown" }) });

    await expect(fetchBackendVersion()).resolves.toBeNull();
  });

  it("returns null when the body is not JSON", async () => {
    stubResponse({
      ok: true,
      json: async () => {
        throw new SyntaxError("bad json");
      },
    });

    await expect(fetchBackendVersion()).resolves.toBeNull();
  });

  it("returns null when the version is missing, not a string or blank", async () => {
    stubResponse({ ok: true, json: async () => ({}) });
    await expect(fetchBackendVersion()).resolves.toBeNull();

    stubResponse({ ok: true, json: async () => ({ version: 1 }) });
    await expect(fetchBackendVersion()).resolves.toBeNull();

    stubResponse({ ok: true, json: async () => ({ version: "   " }) });
    await expect(fetchBackendVersion()).resolves.toBeNull();
  });
});
