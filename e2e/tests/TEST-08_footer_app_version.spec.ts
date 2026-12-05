import { test, expect } from "@playwright/test";

test.describe("TEST-08 footer app version", () => {
  test("shows the backend version from GET /api/version in the footer", async ({ page }) => {
    // Registered before goto so the response cannot be missed. The expected value
    // is read from the live response, so the assertion holds whatever the
    // deployed backend reports.
    const versionResponse = page.waitForResponse(
      (response) => response.url().endsWith("/api/version") && response.ok(),
    );
    await page.goto("/");
    const { version, commit } = (await (await versionResponse).json()) as {
      version: string;
      commit?: unknown;
    };
    // TEST-10: the footer appends the first 7 characters of a real commit, and
    // shows the version alone when the backend reports none or `unknown`.
    const commitSegment =
      typeof commit === "string" && commit !== "" && commit !== "unknown"
        ? ` (${commit.slice(0, 7)})`
        : "";

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText(`Task Notes v${version}${commitSegment}`);
    await expect(page.getByTestId("app-footer-version")).toBeVisible();
  });

  test("shows the app name without a version when /api/version is unreachable", async ({
    page,
  }) => {
    await page.route("**/api/version", (route) => route.abort());
    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
    await expect(page.getByTestId("app-footer-version")).toHaveCount(0);
  });
});
