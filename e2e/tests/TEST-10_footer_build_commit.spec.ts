import { test, expect } from "@playwright/test";

const VERSION_ENDPOINT = "**/api/version";
const FAKE_COMMIT = "0123456789ab";

test.describe("TEST-10 footer shows the build commit", () => {
  test("shows the first 7 characters of the build commit next to the version", async ({ page }) => {
    // Forward the real response and override only the commit, so the expected
    // text is fixed whatever BUILD_COMMIT the environment under test has.
    let version = "";
    await page.route(VERSION_ENDPOINT, async (route) => {
      const response = await route.fetch();
      const body = (await response.json()) as { version: string; commit: string };
      version = body.version;
      await route.fulfill({ response, json: { ...body, commit: FAKE_COMMIT } });
    });
    const fulfilled = page.waitForResponse(
      (response) => response.url().endsWith("/api/version") && response.ok(),
    );
    await page.goto("/");
    await fulfilled;

    const commit = page.getByTestId("app-footer-commit");
    await expect(commit).toHaveText(" (0123456)");
    await expect(page.getByTestId("app-footer")).toHaveText(`Task Notes v${version} (0123456)`);
  });
});
