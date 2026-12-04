import { test, expect } from "@playwright/test";

// The real-backend test reads what the browser received instead of repeating a
// literal, because the commit depends on how the backend was started (a set
// BUILD_COMMIT, or "unknown" when unset). The stubbed tests pin both shapes.
const COMMIT_DISPLAY_LENGTH = 7;

test.describe("TEST-10 footer build commit", () => {
  test("shows the first 7 characters of the commit GET /api/version reports", async ({ page }) => {
    const versionResponse = page.waitForResponse(
      (response) => response.url().endsWith("/api/version") && response.request().method() === "GET",
    );

    await page.goto("/");

    const { version, commit } = (await (await versionResponse).json()) as {
      version: string;
      commit: string;
    };
    const footer = page.getByTestId("app-footer");

    if (commit === "unknown") {
      await expect(footer).toHaveText(`Task Notes v${version}`);
      await expect(page.getByTestId("app-footer-commit")).toHaveCount(0);
    } else {
      await expect(footer).toHaveText(
        `Task Notes v${version} (${commit.slice(0, COMMIT_DISPLAY_LENGTH)})`,
      );
      await expect(page.getByTestId("app-footer-commit")).toBeVisible();
    }
    await expect(footer).toHaveAttribute("data-version-state", "resolved");
  });

  test("shortens a 12-character commit to 7 characters next to the version", async ({ page }) => {
    await page.route("**/api/version", (route) =>
      route.fulfill({ json: { version: "0.1.0", commit: "1b2117a2a35e" } }),
    );

    await page.goto("/");

    const footer = page.getByTestId("app-footer");

    await expect(footer).toHaveText("Task Notes v0.1.0 (1b2117a)");
    await expect(page.getByTestId("app-footer-commit")).toBeVisible();
    await expect(footer).not.toContainText("1b2117a2");
  });

  test("shows the version alone when /api/version reports an unknown commit", async ({ page }) => {
    await page.route("**/api/version", (route) =>
      route.fulfill({ json: { version: "0.1.0", commit: "unknown" } }),
    );

    await page.goto("/");

    const footer = page.getByTestId("app-footer");

    await expect(footer).toHaveText("Task Notes v0.1.0");
    await expect(page.getByTestId("app-footer-commit")).toHaveCount(0);
    await expect(footer).not.toContainText(/undefined|null|unknown|\(\)/);
  });
});
