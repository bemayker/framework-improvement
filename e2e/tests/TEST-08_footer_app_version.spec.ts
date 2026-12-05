// TEST-08: the footer shows the version the backend reports at runtime. These
// specs prove it in a browser: the real backend value, a backend value that
// differs from the frontend bundle's own (the partial-deploy case), and an
// unreachable endpoint (the footer then shows the app name alone).
import { readFileSync } from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";

const backendPyprojectPath = path.resolve(__dirname, "../../backend/pyproject.toml");
const backendVersion = /^version\s*=\s*"([^"]+)"/m.exec(
  readFileSync(backendPyprojectPath, "utf-8"),
)?.[1] as string;

const versionEndpoint = "**/api/version";

test.describe("TEST-08 footer shows the backend version", () => {
  test("shows the backend version in the landing page footer", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByTestId("app-footer")).toHaveText(`Task Notes v${backendVersion}`);
  });

  test("shows the backend version, not the frontend bundle version", async ({ page }) => {
    await page.route(versionEndpoint, (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ version: "9.9.9-backend" }),
      }),
    );

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toHaveText("Task Notes v9.9.9-backend");
    await expect(footer).not.toContainText("v0.0.0");
  });

  test("renders the footer without a version when the version endpoint is unreachable", async ({
    page,
  }) => {
    await page.route(versionEndpoint, (route) => route.abort());

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
  });
});
