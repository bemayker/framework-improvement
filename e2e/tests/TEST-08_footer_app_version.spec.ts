import { test, expect, type Page, type Response } from "@playwright/test";

const VERSION_PATH = "/api/version";

/**
 * Matches the backend version call on its exact path.
 *
 * A substring check on "/api/version" is not enough: Vite serves the frontend
 * module `src/api/version.ts` from a URL that contains the same substring, so a
 * substring matcher catches the module fetch instead of the API call.
 */
function isVersionApiUrl(url: string): boolean {
  return new URL(url).pathname === VERSION_PATH;
}

/** Opens the landing page and returns the version the page's own request got. */
async function openLandingPageAndReadVersion(page: Page): Promise<string> {
  const versionResponse: Promise<Response> = page.waitForResponse(
    (response) => isVersionApiUrl(response.url()) && response.ok(),
  );

  await page.goto("/");

  const body = (await (await versionResponse).json()) as { version: string };
  return body.version;
}

test.describe("TEST-08 footer shows the app version", () => {
  test("shows the version from GET /api/version in the landing page footer", async ({
    page,
  }) => {
    const version = await openLandingPageAndReadVersion(page);

    await expect(page.getByTestId("app-footer")).toHaveText(`Task Notes v${version}`);
  });

  test("shows version unavailable in the footer when GET /api/version is unreachable", async ({
    page,
  }) => {
    await page.route(
      (url) => isVersionApiUrl(url.toString()),
      (route) => route.abort(),
    );

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toHaveText("Task Notes · version unavailable");
    await expect(footer).not.toContainText("undefined");
    await expect(footer).not.toContainText("null");
  });
});
