import { test, expect, type APIRequestContext } from "@playwright/test";

const API_BASE_URL = process.env.PLAYWRIGHT_API_BASE_URL ?? "http://localhost:8010";

/** The footer shows the backend's version (TEST-08), so the backend is the source of truth. */
async function readBackendVersion(request: APIRequestContext): Promise<string> {
  const response = await request.get(`${API_BASE_URL}/api/version`);
  expect(response.ok()).toBeTruthy();
  const { version } = (await response.json()) as { version: string };
  expect(version).not.toBe("unknown");
  return version;
}

test.describe("TEST-04 page footer", () => {
  test("shows a footer with the app name and the version from GET /api/version", async ({
    page,
    request,
  }) => {
    const version = await readBackendVersion(request);
    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toContainText("Task Notes");
    await expect(footer).toContainText(version);
  });

  test("exposes the footer as a contentinfo landmark", async ({ page, request }) => {
    const version = await readBackendVersion(request);
    await page.goto("/");

    await expect(page.getByRole("contentinfo")).toContainText(version);
  });

  test("leaves the existing landing-page heading and subtitle unchanged", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByTestId("landing-page")).toBeVisible();
    await expect(page.getByTestId("landing-title")).toHaveText("Task Notes");
    await expect(page.getByRole("heading", { name: "Task Notes" })).toBeVisible();
    await expect(
      page.getByText("A minimal task-notes app for keeping track of what needs doing."),
    ).toBeVisible();
  });

  test("keeps the footer visible on a mobile viewport", async ({ page, request }) => {
    const version = await readBackendVersion(request);
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toBeVisible();
    await expect(footer).toContainText(version);
  });
});
