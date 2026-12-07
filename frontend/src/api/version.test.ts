import { describe, it, expect, vi, afterEach } from "vitest";
import { getAppVersion } from "./version";

function stubFetch(response: Partial<Response> & { json?: () => Promise<unknown> }) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("getAppVersion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the version the backend sent, from the default base URL", async () => {
    const fetchMock = stubFetch({
      ok: true,
      json: async () => ({ version: "0.1.0", commit: "abc" }),
    });

    await expect(getAppVersion()).resolves.toBe("0.1.0");
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:8010/api/version");
  });

  it("returns null when the backend reports the unknown sentinel", async () => {
    stubFetch({ ok: true, json: async () => ({ version: "unknown" }) });

    await expect(getAppVersion()).resolves.toBeNull();
  });

  it("returns null when the body has no usable version", async () => {
    stubFetch({ ok: true, json: async () => ({ version: 3 }) });
    await expect(getAppVersion()).resolves.toBeNull();

    stubFetch({ ok: true, json: async () => ({ version: "" }) });
    await expect(getAppVersion()).resolves.toBeNull();

    stubFetch({ ok: true, json: async () => null });
    await expect(getAppVersion()).resolves.toBeNull();
  });

  it("throws with the status and reason when the response is not OK", async () => {
    stubFetch({ ok: false, status: 503, statusText: "Service Unavailable" });

    await expect(getAppVersion()).rejects.toThrow(
      "Loading the version failed: 503 Service Unavailable",
    );
  });
});
