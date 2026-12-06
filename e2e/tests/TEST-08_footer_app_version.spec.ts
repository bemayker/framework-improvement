import { test, expect, type Request } from "@playwright/test";

const VERSION_PATH = "/api/version";

/**
 * Matches the backend version call on its exact path.
 *
 * A substring check on "/api/version" would also match the Vite-served module
 * `src/api/version.ts`, so the pathname is compared whole.
 */
function isVersionApiRequest(request: Request): boolean {
  return request.method() === "GET" && new URL(request.url()).pathname === VERSION_PATH;
}

test.describe("TEST-08 footer app version", () => {
  test("shows the backend's version in the landing page footer", async ({ page }) => {
    const versionResponse = page.waitForResponse(
      (response) => isVersionApiRequest(response.request()) && response.ok(),
    );

    await page.goto("/");

    // Expected value comes from the page's own response, so no host or port is hardcoded here.
    const { version } = (await (await versionResponse).json()) as { version: string };

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText(`Task Notes v${version}`);
    await expect(page.getByTestId("app-version")).toHaveText(version);
  });

  test("shows only the app name when /api/version is unavailable", async ({ page }) => {
    await page.route(
      (url) => url.pathname === VERSION_PATH,
      (route) => route.abort(),
    );

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
    await expect(page.getByTestId("app-version")).toHaveCount(0);
  });
});
