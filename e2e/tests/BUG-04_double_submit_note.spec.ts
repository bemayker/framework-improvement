import { randomUUID } from "node:crypto";
import { test, expect, type Page, type Request } from "@playwright/test";

const NOTES_PATH = "/api/notes";

type StoredNote = {
  id: number;
  text: string;
};

/**
 * Matches the backend notes call on its exact path and method, because Vite
 * serves the frontend module `src/api/notes.ts` from a URL that contains the
 * same substring.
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
 * Holds every `POST /api/notes` until `release()` is called, then lets it
 * through to the real backend. Holding it keeps the save in flight for as long
 * as the test needs, with no fixed wait.
 */
async function holdCreateRequests(page: Page): Promise<{
  posts: Request[];
  release: () => void;
}> {
  const posts: Request[] = [];
  let release: () => void = () => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });

  await page.route(
    (url) => url.pathname === NOTES_PATH,
    async (route) => {
      if (route.request().method() !== "POST") {
        await route.continue();
        return;
      }
      posts.push(route.request());
      await released;
      await route.continue();
    },
  );

  return { posts, release };
}

/** Reads the notes the backend has stored, through the page's own session. */
async function storedNotesWithText(page: Page, text: string): Promise<StoredNote[]> {
  const listResponse = page.waitForResponse(
    (response) => isNotesApiRequest(response.request(), "GET") && response.ok(),
  );
  await page.reload();
  const notes = (await (await listResponse).json()) as StoredNote[];
  return notes.filter((note) => note.text === text);
}

test.describe("BUG-04 double submit of a note", () => {
  test("stores a note once when Save note is double-clicked", async ({ page }) => {
    const noteText = uniqueNoteText("double click");
    await openLandingPage(page);
    const { posts, release } = await holdCreateRequests(page);

    await page.getByTestId("note-input").fill(noteText);
    const submit = page.getByTestId("note-submit");
    await submit.click();

    // The first click has put the save in flight, so the button is disabled. The
    // second click is forced past Playwright's actionability wait; the native
    // disabled attribute is what blocks it from submitting the form. The ref
    // guard in NoteForm is covered by its unit test, not here.
    await expect(submit).toBeDisabled();
    await submit.click({ force: true });

    release();

    await expect(page.getByTestId("note-form-error")).toHaveCount(0);
    await expect(
      page.getByTestId("note-list").getByText(noteText, { exact: true }),
    ).toHaveCount(1);
    await expect(submit).toBeEnabled();
    expect(posts).toHaveLength(1);

    const stored = await storedNotesWithText(page, noteText);
    expect(stored).toHaveLength(1);
  });

  test("sends one save request when the form is submitted twice before the first save settles", async ({
    page,
  }) => {
    const noteText = uniqueNoteText("click then enter");
    await openLandingPage(page);
    const { posts, release } = await holdCreateRequests(page);

    const input = page.getByTestId("note-input");
    await input.fill(noteText);
    await page.getByTestId("note-submit").click();
    await expect(page.getByTestId("note-submit")).toBeDisabled();

    // Enter in the field submits the form again while the first save is held.
    await input.press("Enter");

    release();

    await expect(
      page.getByTestId("note-list").getByText(noteText, { exact: true }),
    ).toHaveCount(1);
    expect(posts).toHaveLength(1);

    const stored = await storedNotesWithText(page, noteText);
    expect(stored).toHaveLength(1);
  });
});
