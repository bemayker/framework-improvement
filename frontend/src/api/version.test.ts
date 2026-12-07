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

    await expect(getAppVersion()).resolves.toEqual({ version: "0.1.0", commit: "abc" });
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:8010/api/version");
  });

  it("returns the version and the commit cut to 7 characters", async () => {
    stubFetch({
      ok: true,
      json: async () => ({ version: "0.1.0", commit: "abc1234def56" }),
    });

    await expect(getAppVersion()).resolves.toEqual({ version: "0.1.0", commit: "abc1234" });
  });

  it("returns a null commit when the backend reports the unknown sentinel or no commit", async () => {
    const bodies = [
      { version: "0.1.0", commit: "unknown" },
      { version: "0.1.0" },
      { version: "0.1.0", commit: "" },
      { version: "0.1.0", commit: 12345 },
    ];

    for (const body of bodies) {
      stubFetch({ ok: true, json: async () => body });
      await expect(getAppVersion()).resolves.toEqual({ version: "0.1.0", commit: null });
    }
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
