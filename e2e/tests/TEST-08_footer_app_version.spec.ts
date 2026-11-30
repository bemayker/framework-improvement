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

test.describe("TEST-08 footer shows the app version", () => {
  test("shows the version the backend reports in the landing page footer", async ({
    page,
  }) => {
    const versionResponse = page.waitForResponse(
      (response) => isVersionApiRequest(response.request()) && response.ok(),
    );

    await page.goto("/");

    const { version } = (await (await versionResponse).json()) as { version: string };
    const footer = page.getByTestId("app-footer");
    // TEST-10 appends the build commit whenever BUILD_COMMIT is set, so the
    // footer is no longer exactly `Task Notes v{version}`.
    await expect(page.getByTestId("app-footer-version")).toHaveText(`v${version}`);
    await expect(footer).toContainText(`Task Notes v${version}`);
  });

  test("renders the footer without a version when /api/version fails", async ({ page }) => {
    await page.route(
      (url) => url.pathname === VERSION_PATH,
      (route) => route.abort(),
    );
    const failedRequest = page.waitForEvent(
      "requestfailed",
      (request) => isVersionApiRequest(request),
    );

    await page.goto("/");
    await failedRequest;

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
    await expect(page.getByTestId("app-footer-version")).toHaveCount(0);
  });
});
