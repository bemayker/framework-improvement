import { test, expect, type Page } from "@playwright/test";

// The version response is fulfilled here so the commit is deterministic whatever
// BUILD_COMMIT the running stack was built with.
const isVersionRequest = (url: URL) => url.pathname === "/api/version";

async function stubVersionResponse(page: Page, body: { version: string; commit: string }) {
  await page.route(isVersionRequest, (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify(body),
    }),
  );
}

test.describe("TEST-10 footer shows the build commit", () => {
  test("shows the first 7 characters of the build commit next to the version", async ({ page }) => {
    await stubVersionResponse(page, { version: "0.1.0", commit: "0123456789ab" });

    await page.goto("/");

    await expect(page.getByTestId("app-footer")).toHaveText("Task Notes v0.1.0 (0123456)");
    await expect(page.getByTestId("app-version")).toHaveText("v0.1.0");
    await expect(page.getByTestId("app-commit")).toHaveText("(0123456)");
  });

  test("shows the version alone when the backend reports the unknown commit", async ({ page }) => {
    await stubVersionResponse(page, { version: "0.1.0", commit: "unknown" });

    await page.goto("/");

    await expect(page.getByTestId("app-footer")).toHaveText("Task Notes v0.1.0");
    await expect(page.getByTestId("app-commit")).toHaveCount(0);
  });
});
