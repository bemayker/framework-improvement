import { test, expect } from "@playwright/test";

const VERSION_PATH = "/api/version";
const VERSION = "0.1.0";

/**
 * Fulfils the backend version call with a fixed body so the commit is known
 * whatever BUILD_COMMIT the running stack was started with.
 */
async function fulfilVersion(
  page: import("@playwright/test").Page,
  body: { version: string; commit: string },
): Promise<void> {
  await page.route(
    (url) => url.pathname === VERSION_PATH,
    (route) => route.fulfill({ json: body }),
  );
}

test.describe("TEST-10 footer shows the build commit", () => {
  test("shows the short build commit next to the version in the footer", async ({ page }) => {
    await fulfilVersion(page, { version: VERSION, commit: "0123456789ab" });

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toHaveText(`Task Notes v${VERSION} (0123456)`);
    await expect(page.getByTestId("app-footer-commit")).toBeVisible();
    await expect(page.getByTestId("app-footer-commit")).toHaveText("(0123456)");
  });

  test("shows the version alone when the backend reports no build commit", async ({ page }) => {
    await fulfilVersion(page, { version: VERSION, commit: "unknown" });

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toHaveText(`Task Notes v${VERSION}`);
    await expect(page.getByTestId("app-footer-commit")).toHaveCount(0);
  });
});
