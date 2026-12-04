import { test, expect, type APIRequestContext } from "@playwright/test";

const API_BASE_URL = process.env.PLAYWRIGHT_API_BASE_URL ?? "http://localhost:8010";
const VERSION_PATH = "/api/version";

/**
 * Matches the backend call on its exact path. A substring check is not enough:
 * Vite serves the module `src/api/version.ts` from a URL containing "/api/version".
 */
function isVersionApiUrl(url: URL): boolean {
  return url.pathname === VERSION_PATH;
}

async function readBackendVersion(request: APIRequestContext): Promise<string> {
  const response = await request.get(`${API_BASE_URL}${VERSION_PATH}`);
  expect(response.ok()).toBeTruthy();
  const { version } = (await response.json()) as { version: string };
  expect(version).not.toBe("unknown");
  return version;
}

test.describe("TEST-08 footer app version", () => {
  test("shows the backend version in the landing page footer", async ({ page, request }) => {
    const version = await readBackendVersion(request);

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(page.getByTestId("app-version")).toBeVisible();
    await expect(footer).toHaveText(`Task Notes v${version}`);
  });

  test("shows only the app name when the version endpoint is unreachable", async ({ page }) => {
    await page.route(isVersionApiUrl, (route) => route.abort("connectionrefused"));

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
    await expect(page.getByTestId("app-version")).toHaveCount(0);
  });
});
