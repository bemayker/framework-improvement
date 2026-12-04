// TEST-10: the footer shows the first 7 characters of the build commit next to the version.
// /api/version is fulfilled through page.route because CI and the default stacks run with
// BUILD_COMMIT unset, so the real backend would only ever report the commit "unknown".
import { test, expect } from "@playwright/test";

const VERSION_PATH = "/api/version";
const FIXED_VERSION = "0.1.0";
const FIXED_COMMIT = "1b2117a9c3d4";
const SHORT_COMMIT = "1b2117a";

test.describe("TEST-10 footer shows the build commit", () => {
  test("shows the first 7 characters of the build commit next to the version", async ({ page }) => {
    await page.route(`**${VERSION_PATH}`, (route) =>
      route.fulfill({ json: { version: FIXED_VERSION, commit: FIXED_COMMIT } }),
    );
    await page.goto("/");

    await expect(page.getByTestId("app-footer")).toHaveText(
      `Task Notes v${FIXED_VERSION} (${SHORT_COMMIT})`,
    );
    await expect(page.getByTestId("app-footer-commit")).toContainText(SHORT_COMMIT);
    await expect(page.getByTestId("app-footer-commit")).not.toContainText(FIXED_COMMIT);
  });

  test("shows the version alone when the backend reports no build commit", async ({ page }) => {
    await page.route(`**${VERSION_PATH}`, (route) =>
      route.fulfill({ json: { version: FIXED_VERSION, commit: "unknown" } }),
    );
    await page.goto("/");

    await expect(page.getByTestId("app-footer")).toHaveText(`Task Notes v${FIXED_VERSION}`);
    await expect(page.getByTestId("app-footer-commit")).toHaveCount(0);
  });
});
