import { test, expect, type Response } from "@playwright/test";

const VERSION_PATH = "/api/version";

/**
 * Matches the backend version call on its exact path: a substring check would
 * also catch Vite's module request for `src/api/version.ts`.
 */
function isVersionApiResponse(response: Response): boolean {
  return (
    response.request().method() === "GET" &&
    new URL(response.url()).pathname === VERSION_PATH
  );
}

test.describe("TEST-08 footer app version", () => {
  test("shows the version the backend reports in the landing page footer", async ({
    page,
  }) => {
    const versionResponse = page.waitForResponse(
      (response) => isVersionApiResponse(response) && response.ok(),
    );

    await page.goto("/");

    const { version, commit } = (await (await versionResponse).json()) as {
      version: string;
      commit?: unknown;
    };
    // The stack may be built with or without BUILD_COMMIT: the footer shows the
    // commit only when the backend reports a usable one ("unknown" is not one).
    const hasUsableCommit =
      typeof commit === "string" && commit.trim() !== "" && commit !== "unknown";
    const expectedText = hasUsableCommit
      ? `Task Notes v${version} (${commit.slice(0, 7)})`
      : `Task Notes v${version}`;
    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(page.getByTestId("app-version")).toBeVisible();
    await expect(footer).toHaveText(expectedText);
  });

  test("shows only the app name when the version endpoint fails", async ({ page }) => {
    await page.route(
      (url) => url.pathname === VERSION_PATH,
      (route) => route.fulfill({ status: 500, body: "boom" }),
    );
    const failedResponse = page.waitForResponse(
      (response) => isVersionApiResponse(response) && response.status() === 500,
    );

    await page.goto("/");
    await failedResponse;

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
    await expect(page.getByTestId("app-version")).toHaveCount(0);
  });
});
