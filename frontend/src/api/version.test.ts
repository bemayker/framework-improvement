import { describe, it, expect, vi, afterEach } from "vitest";
import { fetchAppVersion } from "./version";
import { API_BASE_URL } from "./baseUrl";

function stubFetch(response: Partial<Response> | Error) {
  const fetchMock = vi.fn(async () => {
    if (response instanceof Error) {
      throw response;
    }
    return response as Response;
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function jsonResponse(body: unknown, ok = true): Partial<Response> {
  return { ok, json: async () => body };
}

describe("fetchAppVersion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the version the backend reports, from the default base URL", async () => {
    const fetchMock = stubFetch(jsonResponse({ version: " 4.2.1 " }));

    await expect(fetchAppVersion()).resolves.toEqual({
      version: "4.2.1",
      commit: null,
    });
    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE_URL}/api/version`);
  });

  it("returns null when the request fails", async () => {
    stubFetch(new Error("network down"));

    await expect(fetchAppVersion()).resolves.toBeNull();
  });

  it("returns null when the response is not OK", async () => {
    stubFetch(jsonResponse({ version: "4.2.1" }, false));

    await expect(fetchAppVersion()).resolves.toBeNull();
  });

  it("returns null when the body has no usable version", async () => {
    stubFetch(jsonResponse({ version: 7 }));
    await expect(fetchAppVersion()).resolves.toBeNull();

    stubFetch(jsonResponse(null));
    await expect(fetchAppVersion()).resolves.toBeNull();

    stubFetch({
      ok: true,
      json: async () => {
        throw new SyntaxError("bad json");
      },
    });
    await expect(fetchAppVersion()).resolves.toBeNull();
  });

  it("returns null when the version is blank", async () => {
    stubFetch(jsonResponse({ version: "   " }));

    await expect(fetchAppVersion()).resolves.toBeNull();
  });

  it("returns null for the backend's unknown sentinel", async () => {
    stubFetch(jsonResponse({ version: "unknown" }));

    await expect(fetchAppVersion()).resolves.toBeNull();
  });

  it("returns the version and the commit cut to its first 7 characters", async () => {
    stubFetch(jsonResponse({ version: "0.1.0", commit: " 1b2117a9c3d4 " }));
    await expect(fetchAppVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: "1b2117a",
    });

    stubFetch(jsonResponse({ version: "0.1.0", commit: "abc" }));
    await expect(fetchAppVersion()).resolves.toEqual({
      version: "0.1.0",
      commit: "abc",
    });
  });

  it("returns a null commit when the commit is missing, blank, not a string or unknown", async () => {
    for (const body of [
      { version: "0.1.0" },
      { version: "0.1.0", commit: "   " },
      { version: "0.1.0", commit: 12345678 },
      { version: "0.1.0", commit: "unknown" },
    ]) {
      stubFetch(jsonResponse(body));
      await expect(fetchAppVersion()).resolves.toEqual({
        version: "0.1.0",
        commit: null,
      });
    }
  });
});
