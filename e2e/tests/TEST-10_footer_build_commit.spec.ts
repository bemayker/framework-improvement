import { test, expect, type Page } from "@playwright/test";

const SERVED_VERSION = "0.1.0";

// The local stack serves commit "unknown" (BUILD_COMMIT is unset), so the response is fulfilled to make the commit deterministic.
// The frontend calls the backend cross-origin, so the fulfilled response carries the CORS header the browser requires.
async function fulfilVersion(page: Page, commit: string) {
  await page.route("**/api/version", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({ version: SERVED_VERSION, commit }),
    }),
  );
}

test.describe("TEST-10 footer build commit", () => {
  test("shows the short build commit next to the version in the footer", async ({ page }) => {
    await fulfilVersion(page, "0123456789ab");

    await page.goto("/");

    await expect(page.getByTestId("app-footer")).toHaveText(`Task Notes v${SERVED_VERSION} (0123456)`);
    await expect(page.getByTestId("app-footer-commit")).toHaveText(" (0123456)");
  });

  test("shows the version alone when the backend reports the unknown commit", async ({ page }) => {
    await fulfilVersion(page, "unknown");

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toHaveText(`Task Notes v${SERVED_VERSION}`);
    await expect(page.getByTestId("app-footer-commit")).toHaveCount(0);
    await expect(footer).not.toContainText(/undefined|null|unknown|\(/);
  });
});
