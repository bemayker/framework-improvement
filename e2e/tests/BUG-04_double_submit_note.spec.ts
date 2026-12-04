import { randomUUID } from "node:crypto";
import { test, expect, type Page, type Request } from "@playwright/test";

const NOTES_PATH = "/api/notes";

/**
 * Matches the backend notes call on its exact path and method, because Vite
 * serves the frontend module `src/api/notes.ts` from a URL that contains
 * "/api/notes" too.
 */
function isNotesApiRequest(request: Request, method: "GET" | "POST"): boolean {
  return (
    request.method() === method && new URL(request.url()).pathname === NOTES_PATH
  );
}

/** Opens the landing page and waits for the mount `GET /api/notes` to settle. */
async function openLandingPage(page: Page): Promise<void> {
  const mountLoad = page.waitForResponse(
    (response) => isNotesApiRequest(response.request(), "GET") && response.ok(),
  );

  await page.goto("/");

  await mountLoad;
  await expect(page.getByTestId("note-form")).toBeVisible();
  await expect(page.getByTestId("note-list")).toBeAttached();
}

test.describe("BUG-04 double submit of a note", () => {
  test("stores a double-clicked note once", async ({ page }) => {
    const noteText = `BUG-04 double click ${randomUUID().slice(0, 8)}`;
    await openLandingPage(page);

    // Hold every create request until released, so the first save is still in
    // flight when the second click arrives.
    const createRequests: Request[] = [];
    let releaseSave: () => void = () => {};
    const saveReleased = new Promise<void>((resolve) => {
      releaseSave = resolve;
    });
    await page.route(
      (url) => url.pathname === NOTES_PATH,
      async (route) => {
        if (route.request().method() !== "POST") {
          await route.continue();
          return;
        }
        createRequests.push(route.request());
        await saveReleased;
        await route.continue();
      },
    );

    const submitButton = page.getByTestId("note-submit");
    await page.getByTestId("note-input").fill(noteText);
    await submitButton.dblclick();

    await expect(submitButton).toBeDisabled();
    // The route handler records the POST asynchronously, so poll rather than
    // assert once right after the button is disabled.
    await expect.poll(() => createRequests.length).toBe(1);

    const createResponse = page.waitForResponse(
      (response) =>
        isNotesApiRequest(response.request(), "POST") && response.status() === 201,
    );
    releaseSave();
    await createResponse;

    await expect(submitButton).toBeEnabled();
    await expect(
      page.locator('[data-testid^="note-list-item-"]', { hasText: noteText }),
    ).toHaveCount(1);
    expect(createRequests).toHaveLength(1);
  });
});
