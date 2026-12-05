import { test, expect } from "@playwright/test";
import { readBackendVersion } from "../helpers/backendVersion";

test.describe("TEST-08 footer app version", () => {
  test("shows the version the running backend reports in the landing page footer", async ({
    page,
    request,
  }) => {
    const backendVersion = await readBackendVersion(request);

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer.getByTestId("app-version")).toContainText(backendVersion);
    await expect(footer).toHaveText(`Task Notes v${backendVersion}`);
  });

  test("shows the app name alone in the footer when the version request is aborted", async ({
    page,
  }) => {
    await page.route("**/api/version", (route) => route.abort());

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
    await expect(page.getByTestId("app-version")).toHaveCount(0);
  });
});
