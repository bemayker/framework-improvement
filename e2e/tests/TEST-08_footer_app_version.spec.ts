import { test, expect, type Page } from "@playwright/test";

// The expected version is read from the response the page itself receives, so no
// URL or version literal is hardcoded here.
const isVersionResponse = (url: string) => new URL(url).pathname === "/api/version";

async function openLandingPageAndReadVersion(page: Page): Promise<string> {
  const versionResponse = page.waitForResponse((response) => isVersionResponse(response.url()));
  await page.goto("/");
  const body = (await (await versionResponse).json()) as { version: string };
  return body.version;
}

test.describe("TEST-08 footer shows the app version", () => {
  test("shows the backend's version in the landing page footer", async ({ page }) => {
    const version = await openLandingPageAndReadVersion(page);

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    // Contains, not equals: a stack built with BUILD_COMMIT appends the commit (TEST-10).
    await expect(footer).toContainText(`Task Notes v${version}`);
    await expect(page.getByTestId("app-version")).toHaveText(`v${version}`);
  });

  test("shows only the app name when the version endpoint is unreachable", async ({ page }) => {
    await page.route((url) => isVersionResponse(url.toString()), (route) => route.abort());

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
    await expect(page.getByTestId("app-version")).toHaveCount(0);
  });
});
