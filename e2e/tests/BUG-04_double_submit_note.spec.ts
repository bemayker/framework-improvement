// BUG-04: saving a note twice quickly stored it twice. This spec reproduces the
// double submit in a real browser: the first POST is held open, the form is
// submitted a second time while it is in flight, and only then is the POST
// released, so the race window is guaranteed instead of timing-dependent.
//
// The double click is `click({ clickCount: 2 })`: one Playwright action that
// delivers two browser-level clicks back to back, the way a user's fast double
// click does. On the unfixed form both clicks submit and two POSTs go out. On the
// fixed form the first click disables the button, so the browser itself never
// fires the second click. Two separate `click({ force: true })` calls were not
// chosen: each is its own awaited action, so the gap between them is Playwright
// round-trip time rather than a double click, and `force` only skips Playwright's
// own actionability check.
import { randomUUID } from "node:crypto";
import { test, expect, type Page, type Request, type Route } from "@playwright/test";

const NOTES_PATH = "/api/notes";

/**
 * Matches the backend notes call on its exact path and method.
 *
 * A substring check on "/api/notes" is not enough: Vite serves the frontend
 * module `src/api/notes.ts` from a URL that contains the same substring.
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
 * Holds every `POST /api/notes` until `release()` is called, and counts them.
 * Other requests, the list `GET` included, pass straight through.
 */
async function holdCreateRequests(page: Page): Promise<{
  createRequests: Request[];
  release: () => void;
}> {
  const createRequests: Request[] = [];
  let release: () => void = () => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });

  await page.route("**/api/notes", async (route: Route) => {
    const request = route.request();
    if (!isNotesApiRequest(request, "POST")) {
      await route.continue();
      return;
    }
    createRequests.push(request);
    await released;
    await route.continue();
  });

  return { createRequests, release };
}

/** Asserts the note was stored once: one list entry carries the text. */
async function expectListedOnce(page: Page, noteText: string): Promise<void> {
  const matchingItems = page
    .getByTestId("note-list")
    .locator("li", { hasText: noteText });
  await expect(matchingItems).toHaveCount(1);
  await expect(matchingItems.first()).toHaveText(noteText);
}

test.describe("BUG-04 double submit of the note form", () => {
  test("stores a note once when Save note is double-clicked", async ({ page }) => {
    const noteText = uniqueNoteText("click");
    await openLandingPage(page);
    const { createRequests, release } = await holdCreateRequests(page);

    await page.getByTestId("note-input").fill(noteText);
    await page.getByTestId("note-submit").click({ clickCount: 2 });
    release();

    await expectListedOnce(page, noteText);
    await expect(page.getByTestId("note-input")).toHaveValue("");
    expect(createRequests).toHaveLength(1);
  });

  test("sends one create request when the form is submitted twice before the save completes", async ({
    page,
  }) => {
    const noteText = uniqueNoteText("enter");
    await openLandingPage(page);
    const { createRequests, release } = await holdCreateRequests(page);

    const noteInput = page.getByTestId("note-input");
    await noteInput.fill(noteText);
    await noteInput.press("Enter");
    await noteInput.press("Enter");
    release();

    await expectListedOnce(page, noteText);
    expect(createRequests).toHaveLength(1);
  });
});
