import { randomUUID } from "node:crypto";
import { test, expect, type Page, type Request, type Route } from "@playwright/test";

const NOTES_PATH = "/api/notes";

/**
 * Matches the backend notes call on its exact path and method.
 *
 * A substring check on "/api/notes" is not enough: Vite serves the frontend
 * module `src/api/notes.ts` from a URL that contains the same substring, so a
 * substring matcher catches the module fetch instead of the API call.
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

/**
 * Opens the landing page and waits for the mount `GET /api/notes` to settle, so
 * a test never interacts with a list that is still loading.
 */
async function openLandingPage(page: Page): Promise<void> {
  const mountLoad = page.waitForResponse(
    (response) => isNotesApiRequest(response.request(), "GET") && response.ok(),
  );

  await page.goto("/");

  await mountLoad;
  await expect(page.getByTestId("note-form")).toBeVisible();
  await expect(page.getByTestId("note-list")).toBeAttached();
}

/** Collects every `POST /api/notes` the page issues from now on. */
function recordCreateRequests(page: Page): Request[] {
  const createRequests: Request[] = [];

  page.on("request", (request) => {
    if (isNotesApiRequest(request, "POST")) {
      createRequests.push(request);
    }
  });

  return createRequests;
}

/**
 * Holds every `POST /api/notes` until `release()` is called, which keeps the
 * save pending long enough to submit a second time, deterministically and
 * without a fixed wait.
 */
async function holdCreateRequests(page: Page): Promise<() => void> {
  let release: () => void = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });

  await page.route(
    (url) => url.pathname === NOTES_PATH,
    async (route: Route) => {
      if (route.request().method() === "POST") {
        await released;
      }
      await route.continue();
    },
  );

  return release;
}

/** Locates the list items that show exactly `text`. */
function noteItemsWithText(page: Page, text: string) {
  return page.getByTestId("note-list").getByText(text, { exact: true });
}

test.describe("BUG-04 double submit of a note", () => {
  test("stores one note when Save note is double-clicked before the save returns", async ({
    page,
  }) => {
    const noteText = uniqueNoteText("double-click");
    await openLandingPage(page);
    const createRequests = recordCreateRequests(page);
    const release = await holdCreateRequests(page);

    await page.getByTestId("note-input").fill(noteText);
    await page.getByTestId("note-submit").dblclick();

    // The save is still held, so the in-flight state is what is on screen.
    await expect(page.getByTestId("note-submit")).toBeDisabled();

    const createResponse = page.waitForResponse(
      (response) =>
        isNotesApiRequest(response.request(), "POST") && response.status() === 201,
    );
    release();
    await createResponse;

    await expect(noteItemsWithText(page, noteText)).toHaveCount(1);
    expect(createRequests).toHaveLength(1);

    const reloadedNotes = page.waitForResponse(
      (response) => isNotesApiRequest(response.request(), "GET") && response.ok(),
    );
    await page.reload();
    await reloadedNotes;

    // One row stored, not two: a second save would show up after the reload.
    await expect(noteItemsWithText(page, noteText)).toHaveCount(1);
  });

  test("sends one save request when the form is submitted twice before the save returns", async ({
    page,
  }) => {
    const noteText = uniqueNoteText("enter-twice");
    await openLandingPage(page);
    const createRequests = recordCreateRequests(page);
    const release = await holdCreateRequests(page);

    const noteInput = page.getByTestId("note-input");
    await noteInput.fill(noteText);
    await noteInput.press("Enter");
    await noteInput.press("Enter");

    await expect(page.getByTestId("note-submit")).toBeDisabled();

    const createResponse = page.waitForResponse(
      (response) =>
        isNotesApiRequest(response.request(), "POST") && response.status() === 201,
    );
    release();
    await createResponse;

    await expect(noteItemsWithText(page, noteText)).toHaveCount(1);
    expect(createRequests).toHaveLength(1);
  });

  test("stores the same text twice when it is saved again after the first save finished", async ({
    page,
  }) => {
    const noteText = uniqueNoteText("deliberate-repeat");
    await openLandingPage(page);
    const createRequests = recordCreateRequests(page);

    for (const expectedCount of [1, 2]) {
      const createResponse = page.waitForResponse(
        (response) =>
          isNotesApiRequest(response.request(), "POST") &&
          response.status() === 201,
      );
      await page.getByTestId("note-input").fill(noteText);
      await page.getByTestId("note-submit").click();
      await createResponse;

      await expect(noteItemsWithText(page, noteText)).toHaveCount(expectedCount);
      await expect(page.getByTestId("note-input")).toHaveValue("");
      await expect(page.getByTestId("note-submit")).toBeEnabled();
    }

    expect(createRequests).toHaveLength(2);
  });
});
