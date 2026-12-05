import { test, expect } from "@playwright/test";

// /api/version is fulfilled here because the local and CI backends run with
// BUILD_COMMIT unset and would answer "unknown", which hides the commit.
test.describe("TEST-10 footer build commit", () => {
  test("shows the short build commit next to the version in the landing page footer", async ({
    page,
  }) => {
    await page.route("**/api/version", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ version: "0.1.0", commit: "0123456789ab" }),
      }),
    );

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer.getByTestId("app-commit")).toHaveText(" (0123456)");
    await expect(footer).toHaveText("Task Notes v0.1.0 (0123456)");
  });

  test("shows the version alone in the footer when the backend reports an unknown commit", async ({
    page,
  }) => {
    await page.route("**/api/version", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ version: "0.1.0", commit: "unknown" }),
      }),
    );

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes v0.1.0");
    await expect(page.getByTestId("app-commit")).toHaveCount(0);
  });
});
