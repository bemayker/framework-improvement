import { test, expect, type Request } from "@playwright/test";

const VERSION_PATH = "/api/version";

/**
 * Matches the backend version call on its exact path and method.
 *
 * A substring check is not enough: Vite serves the frontend module
 * `src/api/version.ts` from a URL that contains the same substring.
 */
function isVersionApiRequest(request: Request): boolean {
  return request.method() === "GET" && new URL(request.url()).pathname === VERSION_PATH;
}

test.describe("TEST-08 footer app version", () => {
  test("shows the backend's version in the footer on the landing page", async ({ page }) => {
    const versionResponse = page.waitForResponse(
      (response) => isVersionApiRequest(response.request()) && response.ok(),
    );

    await page.goto("/");

    // The expected value is what the browser's own request returned, never a
    // literal and never the frontend package version.
    const { version } = (await (await versionResponse).json()) as { version: string };
    expect(version).toBeTruthy();

    const footer = page.getByTestId("app-footer");
    await expect(footer).toContainText("Task Notes");
    await expect(footer).toContainText(`v${version}`);
    await expect(page.getByTestId("app-version")).toHaveText(`v${version}`);
  });

  test("shows only the app name in the footer when the version request fails", async ({
    page,
  }) => {
    await page.route(
      (url) => url.pathname === VERSION_PATH,
      (route) => route.abort(),
    );
    const failedRequest = page.waitForEvent("requestfailed", isVersionApiRequest);

    await page.goto("/");
    await failedRequest;

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
    await expect(page.getByTestId("app-version")).toHaveCount(0);
    await expect(footer).not.toContainText(/undefined|null|unknown|\bv\d/);
  });
});
