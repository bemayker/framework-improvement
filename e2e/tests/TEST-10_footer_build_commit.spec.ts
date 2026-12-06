import { test, expect, type Page } from "@playwright/test";

const VERSION_PATH = "/api/version";

/** Matches the backend call on its exact path; Vite also serves src/api/version.ts. */
function isVersionApiUrl(url: string): boolean {
  return new URL(url).pathname === VERSION_PATH;
}

/**
 * Fulfils GET /api/version so the result does not depend on whether the stack
 * under test was started with BUILD_COMMIT.
 */
async function fulfilVersion(page: Page, body: { version: string; commit: string }): Promise<void> {
  await page.route((url) => isVersionApiUrl(url.toString()), (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify(body),
    }),
  );
}

test.describe("TEST-10 footer build commit", () => {
  test("shows the first 7 characters of the build commit next to the version", async ({ page }) => {
    await fulfilVersion(page, { version: "0.1.0", commit: "3f9c2ab71d04" });

    await page.goto("/");

    await expect(page.getByTestId("app-footer")).toHaveText("Task Notes v0.1.0 (3f9c2ab)");
    await expect(page.getByTestId("app-commit")).toHaveText("(3f9c2ab)");
  });

  test("shows the version alone when the backend reports an unknown commit", async ({ page }) => {
    await fulfilVersion(page, { version: "0.1.0", commit: "unknown" });

    await page.goto("/");

    await expect(page.getByTestId("app-footer")).toHaveText("Task Notes v0.1.0");
    await expect(page.getByTestId("app-commit")).toHaveCount(0);
  });
});
