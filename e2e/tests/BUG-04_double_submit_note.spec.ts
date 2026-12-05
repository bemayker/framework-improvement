import { randomUUID } from "node:crypto";
import { test, expect, type Page, type Request, type Route } from "@playwright/test";

const NOTES_PATH = "/api/notes";

type CreatedNote = {
  id: number;
  text: string;
};

/**
 * Matches the backend notes call on its exact path and method (a substring
 * check also catches Vite's `src/api/notes.ts` module request).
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

/** Waits for the mount `GET /api/notes`, so a late list load cannot drop a new note. */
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
 * Holds every `POST /api/notes` at the route until `release` is called, so the
 * second submit is dispatched while the first save is provably still in flight.
 * Each held request is recorded; `release` forwards them to the real backend.
 */
async function holdCreateRequests(page: Page): Promise<{
  heldRequests: Request[];
  release: () => Promise<void>;
}> {
  const heldRequests: Request[] = [];
  const heldRoutes: Route[] = [];

  await page.route(
    (url) => url.pathname === NOTES_PATH,
    async (route) => {
      if (route.request().method() !== "POST") {
        await route.continue();
        return;
      }
      heldRequests.push(route.request());
      heldRoutes.push(route);
    },
  );

  return {
    heldRequests,
    release: async () => {
      await Promise.all(heldRoutes.map((route) => route.continue()));
    },
  };
}

/** Releases the held save and returns the note the backend stored. */
async function releaseAndReadStoredNote(
  page: Page,
  release: () => Promise<void>,
): Promise<CreatedNote> {
  const createResponse = page.waitForResponse(
    (response) =>
      isNotesApiRequest(response.request(), "POST") && response.status() === 201,
  );

  await release();

  return (await (await createResponse).json()) as CreatedNote;
}

test.describe("BUG-04 double submit of the note form", () => {
  test("stores one note when Save note is clicked twice quickly", async ({
    page,
  }) => {
    const noteText = uniqueNoteText("double click");
    await openLandingPage(page);
    const { heldRequests, release } = await holdCreateRequests(page);

    await page.getByTestId("note-input").fill(noteText);
    const submitButton = page.getByTestId("note-submit");
    // Two clicks while the first POST is held; the guard disables the button
    // after the first, so the second must be dispatched without actionability
    // checks to model a user who clicks again regardless.
    await submitButton.click();
    await submitButton.click({ force: true });

    await expect.poll(() => heldRequests.length).toBeGreaterThanOrEqual(1);
    const storedNote = await releaseAndReadStoredNote(page, release);

    expect(storedNote.text).toBe(noteText);
    await expect(page.getByTestId(`note-list-item-${storedNote.id}`)).toHaveText(
      noteText,
    );
    await expect(page.getByTestId("note-input")).toHaveValue("");
    expect(heldRequests).toHaveLength(1);
    await expect(
      page.getByTestId("note-list").getByText(noteText, { exact: true }),
    ).toHaveCount(1);
  });

  test("stores one note when Save note is clicked and Enter is pressed before the save completes", async ({
    page,
  }) => {
    const noteText = uniqueNoteText("click then enter");
    await openLandingPage(page);
    const { heldRequests, release } = await holdCreateRequests(page);

    const input = page.getByTestId("note-input");
    await input.fill(noteText);
    await page.getByTestId("note-submit").click();
    await expect.poll(() => heldRequests.length).toBe(1);
    await input.press("Enter");

    const storedNote = await releaseAndReadStoredNote(page, release);

    expect(storedNote.text).toBe(noteText);
    await expect(page.getByTestId(`note-list-item-${storedNote.id}`)).toHaveText(
      noteText,
    );
    expect(heldRequests).toHaveLength(1);
    await expect(
      page.getByTestId("note-list").getByText(noteText, { exact: true }),
    ).toHaveCount(1);
  });
});
