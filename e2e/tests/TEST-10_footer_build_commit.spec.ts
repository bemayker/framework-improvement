import { test, expect, type Page } from "@playwright/test";

const VERSION_PATH = "/api/version";

/**
 * Fulfils the page's own GET /api/version call with a fixed body, so the spec does
 * not depend on the BUILD_COMMIT the backend under test happens to run with.
 *
 * Matches on the exact pathname: Vite serves the frontend module `src/api/version.ts`
 * from a URL that contains the same substring. The CORS header is needed because the
 * page and the API sit on different origins.
 */
async function fulfillVersion(page: Page, body: { version: string; commit: string }) {
  await page.route(
    (url) => url.pathname === VERSION_PATH,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: { "access-control-allow-origin": "*" },
        body: JSON.stringify(body),
      }),
  );
}

test.describe("TEST-10 footer build commit", () => {
  test("shows the version and the short build commit in the footer on the landing page", async ({
    page,
  }) => {
    await fulfillVersion(page, { version: "0.1.0", commit: "abc1234def56" });
    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes v0.1.0 (abc1234)");
    await expect(page.getByTestId("app-footer-commit")).toHaveText("(abc1234)");
  });

  test("shows the version alone when the backend reports the commit as unknown", async ({
    page,
  }) => {
    await fulfillVersion(page, { version: "0.1.0", commit: "unknown" });
    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes v0.1.0");
    await expect(page.getByTestId("app-footer-commit")).toHaveCount(0);
    await expect(footer).not.toContainText(/undefined|null|unknown|\(\)/);
  });
});
