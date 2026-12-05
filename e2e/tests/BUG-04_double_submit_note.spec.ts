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

/** Unique per test, so specs stay independent and parallel-safe. */
function uniqueNoteText(label: string): string {
  return `BUG-04 ${label} ${randomUUID().slice(0, 8)}`;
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

/**
 * Holds every `POST /api/notes` open until `release` is called and counts the
 * ones that reach the network, so the double submit happens while the first
 * save is in flight, without any fixed wait.
 */
async function holdSaveRequestOpen(page: Page): Promise<{
  release: () => void;
  postCount: () => number;
}> {
  let postsSeen = 0;
  let release: () => void = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });

  await page.route(
    (url) => url.pathname === NOTES_PATH,
    async (route) => {
      if (route.request().method() !== "POST") {
        await route.fallback();
        return;
      }
      postsSeen += 1;
      await released;
      await route.continue();
    },
  );

  return { release, postCount: () => postsSeen };
}

test.describe("BUG-04 double submit of a note", () => {
  test("stores a double-clicked note once", async ({ page }) => {
    const noteText = uniqueNoteText("dblclick");
    await openLandingPage(page);
    const save = await holdSaveRequestOpen(page);

    await page.getByTestId("note-input").fill(noteText);
    const createResponse = page.waitForResponse(
      (response) =>
        isNotesApiRequest(response.request(), "POST") && response.status() === 201,
    );
    // The second click may land on the already-disabled button; the assertions
    // below hold either way.
    await page.getByTestId("note-submit").dblclick();
    save.release();
    await createResponse;

    const matchingItems = page
      .getByTestId("note-list")
      .getByText(noteText, { exact: true });
    await expect(matchingItems).toHaveCount(1);
    expect(save.postCount()).toBe(1);

    // A reload shows what the backend stored: still one note with this text.
    const reloadedNotes = page.waitForResponse(
      (response) => isNotesApiRequest(response.request(), "GET") && response.ok(),
    );
    await page.reload();
    await reloadedNotes;
    await expect(
      page.getByTestId("note-list").getByText(noteText, { exact: true }),
    ).toHaveCount(1);
  });

  test("sends one save request when the form is submitted twice before the first save settles", async ({
    page,
  }) => {
    const noteText = uniqueNoteText("click-then-enter");
    await openLandingPage(page);
    const save = await holdSaveRequestOpen(page);

    await page.getByTestId("note-input").fill(noteText);
    const createResponse = page.waitForResponse(
      (response) =>
        isNotesApiRequest(response.request(), "POST") && response.status() === 201,
    );
    await page.getByTestId("note-submit").click();
    await expect(page.getByTestId("note-submit")).toBeDisabled();
    // Enter in the field submits the form a second time while the save is held.
    await page.getByTestId("note-input").press("Enter");
    save.release();
    await createResponse;

    await expect(page.getByTestId("note-submit")).toBeEnabled();
    await expect(
      page.getByTestId("note-list").getByText(noteText, { exact: true }),
    ).toHaveCount(1);
    expect(save.postCount()).toBe(1);
  });
});
