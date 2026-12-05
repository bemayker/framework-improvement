import { test, expect, type Request } from "@playwright/test";

const VERSION_PATH = "/api/version";

/**
 * Matches the backend version call on its exact path, never a substring: Vite
 * serves the frontend module `src/api/version.ts` from a URL that contains the
 * same text. The host and port are deliberately not part of the match.
 */
function isVersionApiRequest(request: Request): boolean {
  return request.method() === "GET" && new URL(request.url()).pathname === VERSION_PATH;
}

test.describe("TEST-08 footer shows the backend version", () => {
  test("shows the backend version from GET /api/version in the landing page footer", async ({
    page,
  }) => {
    const versionResponse = page.waitForResponse(
      (response) => isVersionApiRequest(response.request()) && response.ok(),
    );

    await page.goto("/");

    const { version } = (await (await versionResponse).json()) as { version: string };
    await expect(page.getByTestId("app-footer")).toHaveText(`Task Notes v${version}`);
  });

  test("renders exactly Task Notes in the footer when GET /api/version is unreachable", async ({
    page,
  }) => {
    await page.route((url) => url.pathname === VERSION_PATH, (route) => route.abort());
    const failedRequest = page.waitForEvent(
      "requestfailed",
      (request) => isVersionApiRequest(request),
    );

    await page.goto("/");
    await failedRequest;

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
  });
});
