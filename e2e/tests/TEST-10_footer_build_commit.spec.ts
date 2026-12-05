import { test, expect } from "@playwright/test";

test.describe("TEST-10 footer build commit", () => {
  test("shows the first 7 characters of the build commit next to the version", async ({
    page,
  }) => {
    // Stubbed so the result does not depend on the stack's BUILD_COMMIT; the
    // CORS header is needed because the page calls the API on another origin.
    await page.route("**/api/version", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: { "access-control-allow-origin": "*" },
        body: JSON.stringify({ version: "0.1.0", commit: "0123456789ab" }),
      }),
    );
    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toHaveText(/^\s*Task Notes v0\.1\.0 \(0123456\)\s*$/);
    await expect(footer).not.toContainText("0123456789");
  });

  test("shows the app name without undefined when /api/version fails", async ({
    page,
  }) => {
    await page.route("**/api/version", (route) => route.abort());
    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText(/^\s*Task Notes\s*$/);
    await expect(footer).not.toContainText(/unknown|undefined|null|\(/);
  });
});
