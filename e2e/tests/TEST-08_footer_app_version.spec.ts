import { readFileSync } from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";

const backendPyprojectPath = path.resolve(__dirname, "../../backend/pyproject.toml");
const projectSection = /\[project\][^[]*?^version\s*=\s*"([^"]+)"/ms.exec(
  readFileSync(backendPyprojectPath, "utf-8"),
);
if (!projectSection) {
  throw new Error("backend/pyproject.toml has no [project].version");
}
const backendVersion = projectSection[1];

test.describe("TEST-08 footer app version", () => {
  test("shows the backend-reported version in the footer of the landing page", async ({
    page,
  }) => {
    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toContainText(`Task Notes v${backendVersion}`);
  });

  test("shows the footer without a version when /api/version is unreachable", async ({
    page,
  }) => {
    await page.route("**/api/version", (route) => route.abort());
    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText(/^\s*Task Notes\s*$/);
    await expect(footer).not.toContainText(/unknown|undefined|null/);
  });
});
