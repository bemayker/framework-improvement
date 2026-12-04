import { test, expect } from "@playwright/test";

// The footer takes its version from the backend at runtime, so the spec reads
// what the browser actually received instead of repeating a literal.
test.describe("TEST-08 footer app version", () => {
  test("shows the version the backend reports at GET /api/version", async ({ page }) => {
    const versionResponse = page.waitForResponse(
      (response) => response.url().endsWith("/api/version") && response.request().method() === "GET",
    );

    await page.goto("/");

    const { version, commit } = (await (await versionResponse).json()) as {
      version: string;
      commit: string;
    };
    const footer = page.getByTestId("app-footer");

    // TEST-10 appends the 7-character commit, or nothing when it is "unknown".
    const expectedText =
      commit === "unknown"
        ? `Task Notes v${version}`
        : `Task Notes v${version} (${commit.slice(0, 7)})`;

    await expect(footer).toHaveText(expectedText);
    await expect(footer).toHaveAttribute("data-version-state", "resolved");
  });

  test("shows the app name without a version when /api/version is unreachable", async ({
    page,
  }) => {
    await page.route("**/api/version", (route) => route.abort());

    await page.goto("/");

    const footer = page.getByTestId("app-footer");

    await expect(footer).toHaveAttribute("data-version-state", "unavailable");
    await expect(footer).toHaveText("Task Notes");
    await expect(footer).not.toContainText(/undefined|null|unknown|\bv\d/);
  });
});
