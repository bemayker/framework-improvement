import { readFileSync } from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";

// The footer's single source is the backend's [project].version, so the expected
// value is read from backend/pyproject.toml rather than typed into the spec.
const pyprojectPath = path.resolve(__dirname, "../../backend/pyproject.toml");
const projectSection = readFileSync(pyprojectPath, "utf-8").split(/^\[project\]\s*$/m)[1] ?? "";
const backendVersion = /^version\s*=\s*"([^"]+)"/m.exec(projectSection)?.[1] ?? "";

test.describe("TEST-08 footer app version", () => {
  test("shows the backend version from GET /api/version in the footer", async ({ page }) => {
    expect(backendVersion).not.toBe("");

    await page.goto("/");

    await expect(page.getByTestId("app-footer")).toHaveText(`Task Notes v${backendVersion}`);
    await expect(page.getByTestId("app-footer-version")).toBeVisible();
  });

  test("shows the app name without a version when GET /api/version is unreachable", async ({
    page,
  }) => {
    await page.route("**/api/version", (route) => route.abort());

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText("Task Notes");
    await expect(page.getByTestId("app-footer-version")).toHaveCount(0);
    await expect(footer).not.toContainText(/undefined|null|unknown/);
  });
});
