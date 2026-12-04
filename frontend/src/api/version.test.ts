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

    await expect(fetchAppVersion()).resolves.toBe("4.2.1");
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
});
