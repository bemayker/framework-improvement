import { readFileSync } from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";

// The backend's declared version: the one `version = "..."` line under [project].
const backendPyprojectPath = path.resolve(__dirname, "../../backend/pyproject.toml");
const backendVersion = /^version\s*=\s*"([^"]+)"/m.exec(
  readFileSync(backendPyprojectPath, "utf-8"),
)?.[1];

test.describe("TEST-08 footer app version", () => {
  test("shows the backend version from backend/pyproject.toml in the landing-page footer", async ({
    page,
  }) => {
    expect(backendVersion).toBeTruthy();

    await page.goto("/");

    // The version span, not the whole footer: TEST-10 appends the build commit after it.
    await expect(page.getByTestId("app-footer-version")).toHaveText(`v${backendVersion}`);
  });

  test("shows only the app name when /api/version is unreachable", async ({ page }) => {
    await page.route("**/api/version", (route) => route.abort());

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
    await expect(page.getByTestId("app-footer-version")).toHaveCount(0);
  });
});
