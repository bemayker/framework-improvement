import { test, expect, type Page, type Response } from "@playwright/test";

const VERSION_PATH = "/api/version";

/**
 * Matches the backend version call on its exact path.
 *
 * A substring check on "/api/version" is not enough: Vite serves the frontend
 * module `src/api/version.ts` from a URL that contains the same substring, so a
 * substring matcher catches the module fetch instead of the API call.
 */
function isVersionApiUrl(url: string): boolean {
  return new URL(url).pathname === VERSION_PATH;
}

const SHORT_COMMIT_LENGTH = 7;
const UNKNOWN_COMMIT = "unknown";

/**
 * Builds the footer text the page should show for a `/api/version` body.
 *
 * Mirrors the frontend rule (TEST-10): a commit that is a non-blank string other
 * than the backend's "unknown" sentinel is appended, cut to its first 7
 * characters; otherwise the version stands alone. Deriving it from the page's own
 * response keeps the assertion green whether or not BUILD_COMMIT is set.
 */
function expectedFooterText(body: { version: string; commit?: unknown }): string {
  const commit = typeof body.commit === "string" ? body.commit.trim() : "";
  const base = `Task Notes v${body.version}`;
  return commit === "" || commit === UNKNOWN_COMMIT
    ? base
    : `${base} (${commit.slice(0, SHORT_COMMIT_LENGTH)})`;
}

/** Opens the landing page and returns the footer text its own request implies. */
async function openLandingPageAndReadExpectedFooter(page: Page): Promise<string> {
  const versionResponse: Promise<Response> = page.waitForResponse(
    (response) => isVersionApiUrl(response.url()) && response.ok(),
  );

  await page.goto("/");

  const body = (await (await versionResponse).json()) as {
    version: string;
    commit?: unknown;
  };
  return expectedFooterText(body);
}

test.describe("TEST-08 footer shows the app version", () => {
  test("shows the version from GET /api/version in the landing page footer", async ({
    page,
  }) => {
    const expectedText = await openLandingPageAndReadExpectedFooter(page);

    await expect(page.getByTestId("app-footer")).toHaveText(expectedText);
  });

  test("shows version unavailable in the footer when GET /api/version is unreachable", async ({
    page,
  }) => {
    await page.route(
      (url) => isVersionApiUrl(url.toString()),
      (route) => route.abort(),
    );

    await page.goto("/");

    const footer = page.getByTestId("app-footer");
    await expect(footer).toHaveText("Task Notes · version unavailable");
    await expect(footer).not.toContainText("undefined");
    await expect(footer).not.toContainText("null");
  });
});
