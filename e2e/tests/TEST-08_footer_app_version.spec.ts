import { test, expect } from "@playwright/test";

const VERSION_ENDPOINT = "**/api/version";

test.describe("TEST-08 footer shows the app version", () => {
  test("shows the backend version in the landing page footer", async ({ page }) => {
    // The expected value is whatever the browser itself receives from the
    // backend, so the spec hardcodes neither a version nor a backend URL.
    const versionResponse = page.waitForResponse(
      (response) => response.url().endsWith("/api/version") && response.ok(),
    );
    await page.goto("/");
    const { version } = (await (await versionResponse).json()) as { version: string };

    await expect(page.getByTestId("app-footer")).toHaveText(`Task Notes v${version}`);
  });

  test("reads exactly Task Notes when the version endpoint fails", async ({ page }) => {
    await page.route(VERSION_ENDPOINT, (route) => route.abort());
    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
    await expect(page.getByTestId("app-footer-version")).toHaveCount(0);
  });
});
