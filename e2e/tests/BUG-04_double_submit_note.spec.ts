import { randomUUID } from "node:crypto";
import { test, expect, type Page, type Request } from "@playwright/test";

const NOTES_PATH = "/api/notes";

/**
 * Matches the backend notes call on its exact path and method (a substring
 * check would also catch Vite's `src/api/notes.ts` module fetch).
 */
function isNotesApiRequest(request: Request, method: "GET" | "POST"): boolean {
  return (
    request.method() === method && new URL(request.url()).pathname === NOTES_PATH
  );
}

/** Waits for the mount `GET /api/notes` to settle before interacting. */
async function openLandingPage(page: Page): Promise<void> {
  const mountLoad = page.waitForResponse(
    (response) => isNotesApiRequest(response.request(), "GET") && response.ok(),
  );

  await page.goto("/");

  await mountLoad;
  await expect(page.getByTestId("note-form")).toBeVisible();
  await expect(page.getByTestId("note-list")).toBeAttached();
}

test.describe("BUG-04 double submit stores the note once", () => {
  test("a double click on Save note stores the note once", async ({ page }) => {
    const noteText = `BUG-04 double click ${randomUUID().slice(0, 8)}`;
    await openLandingPage(page);

    // Hold the first POST open so the second click is guaranteed to land while
    // the save is in flight; every POST that reaches the route is counted.
    let postCount = 0;
    let releaseHeldPost: () => void = () => {};
    const postHeld = new Promise<void>((resolve) => {
      releaseHeldPost = resolve;
    });
    await page.route(
      (url) => url.pathname === NOTES_PATH,
      async (route) => {
        if (route.request().method() !== "POST") {
          await route.continue();
          return;
        }
        postCount += 1;
        await postHeld;
        await route.continue();
      },
    );

    const createResponse = page.waitForResponse(
      (response) =>
        isNotesApiRequest(response.request(), "POST") && response.status() === 201,
    );

    await page.getByTestId("note-input").fill(noteText);
    await page.getByTestId("note-submit").dblclick();

    releaseHeldPost();
    const created = (await (await createResponse).json()) as { id: number };

    const savedItem = page.getByTestId(`note-list-item-${created.id}`);
    await expect(savedItem).toHaveText(noteText);
    await expect(page.getByTestId("note-list").getByText(noteText)).toHaveCount(1);
    expect(postCount).toBe(1);
  });
});
