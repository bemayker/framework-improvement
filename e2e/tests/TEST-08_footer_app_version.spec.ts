// TEST-08: the footer shows the version the backend reports, not the frontend bundle's own.
// The expected value is read from the page's own /api/version response so the spec never
// types a version literal that would go stale on the next release.
import { test, expect } from "@playwright/test";

const VERSION_PATH = "/api/version";

test.describe("TEST-08 footer shows the backend version", () => {
  test("shows the version the backend reports in the footer", async ({ page }) => {
    const versionResponse = page.waitForResponse(
      (response) => new URL(response.url()).pathname === VERSION_PATH,
    );
    await page.goto("/");
    const { version } = (await (await versionResponse).json()) as { version: string };

    await expect(page.getByTestId("app-footer")).toContainText(`Task Notes v${version}`);
    await expect(page.getByTestId("app-footer-version")).toContainText(version);
  });

  test("shows only the app name when the version endpoint is unreachable", async ({ page }) => {
    await page.route(`**${VERSION_PATH}`, (route) => route.abort());
    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
    await expect(page.getByTestId("app-footer-version")).toHaveCount(0);
  });
});
