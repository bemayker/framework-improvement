import { test, expect } from "@playwright/test";
import { backendVersion } from "../helpers/backendVersion";

test.describe("TEST-08 footer app version", () => {
  test("shows the backend version in the landing page footer", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByTestId("app-footer")).toContainText(`Task Notes v${backendVersion}`);
  });

  test("shows only the app name when /api/version is unreachable", async ({ page }) => {
    await page.route("**/api/version", (route) => route.abort());
    // Wait for the aborted request so the assertion runs after the failure, not during loading.
    const versionRequestFailed = page.waitForEvent("requestfailed", (request) =>
      request.url().endsWith("/api/version"),
    );

    await page.goto("/");
    await versionRequestFailed;

    const footer = page.getByTestId("app-footer");
    await expect(footer).toHaveText("Task Notes");
    await expect(footer).not.toContainText(/undefined|null|unknown/);
  });
});
