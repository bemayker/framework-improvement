import { test, expect } from "@playwright/test";
import { waitForBackendVersion } from "../helpers/backendVersion";

test.describe("TEST-04 page footer", () => {
  test("shows a footer with the app name and the version from the backend", async ({ page }) => {
    const backendVersion = waitForBackendVersion(page);
    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toContainText("Task Notes");
    await expect(footer).toContainText(await backendVersion);
  });

  test("exposes the footer as a contentinfo landmark", async ({ page }) => {
    const backendVersion = waitForBackendVersion(page);
    await page.goto("/");

    await expect(page.getByRole("contentinfo")).toContainText(await backendVersion);
  });

  test("leaves the existing landing-page heading and subtitle unchanged", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByTestId("landing-page")).toBeVisible();
    await expect(page.getByTestId("landing-title")).toHaveText("Task Notes");
    await expect(page.getByRole("heading", { name: "Task Notes" })).toBeVisible();
    await expect(
      page.getByText("A minimal task-notes app for keeping track of what needs doing."),
    ).toBeVisible();
  });

  test("keeps the footer visible on a mobile viewport", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    const backendVersion = waitForBackendVersion(page);
    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toContainText(await backendVersion);
  });
});
