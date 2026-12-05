// TEST-10: the footer shows the first 7 characters of the build commit next to
// the version. `/api/version` is fulfilled through page.route so the specs prove
// the browser rendering without depending on the backend's build commit.
import { test, expect } from "@playwright/test";

const versionEndpoint = "**/api/version";

test.describe("TEST-10 footer shows the build commit", () => {
  test("shows the short build commit next to the version in the landing page footer", async ({
    page,
  }) => {
    await page.route(versionEndpoint, (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ version: "9.9.9-backend", commit: "a1b2c3d4e5f6" }),
      }),
    );

    await page.goto("/");

    await expect(page.getByTestId("app-footer")).toHaveText("Task Notes v9.9.9-backend (a1b2c3d)");
  });

  test("renders the first 7 characters of the backend commit next to the version", async ({
    page,
  }) => {
    await page.route(versionEndpoint, (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ version: "9.9.9-backend", commit: "0123456789ab" }),
      }),
    );

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toContainText("(0123456)");
    await expect(footer).not.toContainText("0123456789ab");
  });

  test("renders the version alone when the backend reports an unknown commit in the browser", async ({
    page,
  }) => {
    await page.route(versionEndpoint, (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ version: "9.9.9-backend", commit: "unknown" }),
      }),
    );

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toHaveText("Task Notes v9.9.9-backend");
    await expect(footer).not.toContainText("unknown");
  });
});
