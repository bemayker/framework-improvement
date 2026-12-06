import { test, expect } from "@playwright/test";

// The real backend reports `unknown` as its commit unless BUILD_COMMIT is set, so the
// version answer is stubbed to make the commit deterministic in the browser.
const STUBBED_VERSION = "0.1.0";

test.describe("TEST-10 footer build commit", () => {
  test("shows the version and the short commit from GET /api/version in the footer", async ({
    page,
  }) => {
    await page.route("**/api/version", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ version: STUBBED_VERSION, commit: "0123456789ab" }),
      }),
    );

    await page.goto("/");

    await expect(page.getByTestId("app-footer")).toHaveText(`Task Notes v${STUBBED_VERSION} (0123456)`);
    await expect(page.getByTestId("app-footer-commit")).toBeVisible();
  });

  test("shows the version alone when GET /api/version reports an unknown commit", async ({
    page,
  }) => {
    await page.route("**/api/version", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ version: STUBBED_VERSION, commit: "unknown" }),
      }),
    );

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toHaveText(`Task Notes v${STUBBED_VERSION}`);
    await expect(page.getByTestId("app-footer-commit")).toHaveCount(0);
    await expect(footer).not.toContainText(/undefined|null|unknown/);
  });
});
