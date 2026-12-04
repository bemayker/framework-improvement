import { test, expect } from "@playwright/test";
import { waitForBackendVersion } from "../helpers/backendVersion";

test.describe("TEST-08 footer app version", () => {
  test("shows the backend version from GET /api/version in the footer on the landing page", async ({
    page,
  }) => {
    const backendVersion = waitForBackendVersion(page);
    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText(`Task Notes v${await backendVersion}`);
  });

  test("renders the app name alone when GET /api/version is unreachable", async ({ page }) => {
    await page.route(
      (url) => url.pathname === "/api/version",
      (route) => route.abort(),
    );
    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
    await expect(footer).not.toContainText(/undefined|null|unknown|\bv\d/);
  });
});
