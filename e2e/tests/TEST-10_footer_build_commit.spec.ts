import { test, expect, type Page } from "@playwright/test";

const VERSION_PATH = "/api/version";
const BACKEND_VERSION = "0.1.0";

/**
 * Matches the backend call on its exact path. A substring check is not enough:
 * Vite serves the module `src/api/version.ts` from a URL containing "/api/version".
 */
function isVersionApiUrl(url: URL): boolean {
  return url.pathname === VERSION_PATH;
}

/**
 * Fixes the version response, because CI runs the backend with BUILD_COMMIT unset
 * and the commit is the value under test.
 */
async function fulfilVersion(page: Page, commit: string): Promise<void> {
  await page.route(isVersionApiUrl, (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({ version: BACKEND_VERSION, commit }),
    }),
  );
}

test.describe("TEST-10 footer build commit", () => {
  test("shows the short build commit next to the version in the footer", async ({ page }) => {
    await fulfilVersion(page, "abcdef123456");

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(page.getByTestId("app-commit")).toHaveText("(abcdef1)");
    await expect(footer).toHaveText(`Task Notes v${BACKEND_VERSION} (abcdef1)`);
  });

  test("shows the version alone when the backend reports no usable commit", async ({ page }) => {
    await fulfilVersion(page, "unknown");

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText(`Task Notes v${BACKEND_VERSION}`);
    await expect(page.getByTestId("app-commit")).toHaveCount(0);
  });
});
