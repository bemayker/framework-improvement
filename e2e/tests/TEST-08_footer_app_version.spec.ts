import { readFileSync } from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";

// The footer shows the backend's version, which lives in backend/pyproject.toml.
const backendPyprojectPath = path.resolve(__dirname, "../../backend/pyproject.toml");
const backendVersion = /^version\s*=\s*"([^"]+)"/m.exec(
  readFileSync(backendPyprojectPath, "utf-8"),
)?.[1];

test.describe("TEST-08 footer app version", () => {
  test("shows the backend version from GET /api/version in the footer", async ({ page }) => {
    expect(backendVersion).toBeTruthy();

    await page.goto("/");

    await expect(page.getByTestId("app-version")).toHaveText(` v${backendVersion}`);
    await expect(page.getByTestId("app-footer")).toContainText(`Task Notes v${backendVersion}`);
  });

  test("shows the app name alone when GET /api/version is unreachable", async ({ page }) => {
    await page.route("**/api/version", (route) => route.abort());

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
    await expect(page.getByTestId("app-version")).toHaveCount(0);
    await expect(footer).not.toContainText("unknown");
    await expect(footer).not.toContainText("undefined");
  });
});
