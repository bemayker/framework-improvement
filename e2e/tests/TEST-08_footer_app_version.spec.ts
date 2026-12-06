import { test, expect, type Page } from "@playwright/test";

const VERSION_PATH = "/api/version";

/**
 * Matches the backend call on its exact path. A substring check is not enough:
 * Vite serves the frontend module `src/api/version.ts` from a URL that contains
 * the same substring.
 */
function isVersionApiUrl(url: string): boolean {
  return new URL(url).pathname === VERSION_PATH;
}

/**
 * Opens the landing page and returns the version the backend itself answered
 * with, so the expected value is never a literal and never frontend/package.json.
 */
async function openLandingPageAndReadBackendVersion(page: Page): Promise<string> {
  const versionResponse = page.waitForResponse(
    (response) => isVersionApiUrl(response.url()) && response.ok(),
  );

  await page.goto("/");

  const body = (await (await versionResponse).json()) as { version: string };
  return body.version;
}

test.describe("TEST-08 footer app version", () => {
  test("shows the backend version in the footer", async ({ page }) => {
    const backendVersion = await openLandingPageAndReadBackendVersion(page);

    const footer = page.getByTestId("app-footer");
    // Contains, not exact: the footer also shows the commit when BUILD_COMMIT is set (TEST-10).
    await expect(footer).toContainText(`Task Notes v${backendVersion}`);
    await expect(page.getByTestId("app-version")).toHaveText(`v${backendVersion}`);
  });

  test("shows exactly Task Notes when GET /api/version fails", async ({ page }) => {
    await page.route((url) => isVersionApiUrl(url.toString()), (route) => route.abort());

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
    await expect(page.getByTestId("app-version")).toHaveCount(0);
  });
});
