import { test, expect } from "@playwright/test";

const COMMIT_DISPLAY_LENGTH = 7;

test.describe("TEST-10 footer build commit", () => {
  test("shows the first 7 characters of the /api/version commit next to the version in the footer", async ({
    page,
  }) => {
    const versionResponse = page.waitForResponse("**/api/version");
    await page.goto("/");
    const body = (await (await versionResponse).json()) as { version: string; commit: string };

    expect(body.commit).toBeTruthy();

    const footer = page.getByTestId("app-footer");
    const version = page.getByTestId("app-footer-version");
    const commit = page.getByTestId("app-footer-commit");

    await expect(commit).toHaveText(`(${body.commit.slice(0, COMMIT_DISPLAY_LENGTH)})`);
    await expect(version).toHaveText(`v${body.version}`);
    await expect(footer).toHaveText(
      `Task Notes v${body.version} (${body.commit.slice(0, COMMIT_DISPLAY_LENGTH)})`,
    );
  });

  test("shows the version alone when /api/version carries no commit", async ({ page }) => {
    await page.route("**/api/version", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: '{"version": "0.1.0"}' }),
    );

    await page.goto("/");

    await expect(page.getByTestId("app-footer-version")).toHaveText("v0.1.0");
    await expect(page.getByTestId("app-footer-commit")).toHaveCount(0);
    await expect(page.getByTestId("app-footer")).toHaveText("Task Notes v0.1.0");
  });
});
