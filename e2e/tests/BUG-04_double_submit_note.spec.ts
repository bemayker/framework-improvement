import { randomUUID } from "node:crypto";
import { test, expect, type Page, type Request } from "@playwright/test";

const NOTES_PATH = "/api/notes";

/**
 * Matches the backend notes call on its exact path and method.
 *
 * A substring check on "/api/notes" would also catch Vite's module fetch for
 * `src/api/notes.ts`.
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

test.describe("BUG-04 double submit note", () => {
  test("stores a note once when Save note is double-clicked", async ({ page }) => {
    const noteText = uniqueNoteText("double click");
    await openLandingPage(page);

    const createRequests: Request[] = [];
    page.on("request", (request) => {
      if (isNotesApiRequest(request, "POST")) {
        createRequests.push(request);
      }
    });

    // Hold the first save open, so both clicks happen while it is in flight.
    // Without the fix the second click would send a second request here.
    let releaseFirstSave: () => void = () => undefined;
    const firstSaveHeld = new Promise<void>((resolve) => {
      releaseFirstSave = resolve;
    });
    await page.route(
      (url) => url.pathname === NOTES_PATH,
      async (route) => {
        if (route.request().method() !== "POST") {
          await route.continue();
          return;
        }
        await firstSaveHeld;
        await route.continue();
      },
    );

    await page.getByTestId("note-input").fill(noteText);
    const savedResponse = page.waitForResponse(
      (response) =>
        isNotesApiRequest(response.request(), "POST") && response.status() === 201,
    );

    await page.getByTestId("note-submit").dblclick();
    // The disabled button is the visible proof that the first save is in flight
    // and that both clicks have been delivered.
    await expect(page.getByTestId("note-submit")).toBeDisabled();
    releaseFirstSave();

    const created = (await (await savedResponse).json()) as {
      id: number;
      text: string;
    };
    expect(created.text).toBe(noteText);

    await expect(page.getByTestId(`note-list-item-${created.id}`)).toHaveText(
      noteText,
    );
    await expect(page.getByTestId("note-submit")).toBeEnabled();
    expect(createRequests).toHaveLength(1);
    await expect(page.getByText(noteText, { exact: true })).toHaveCount(1);

    const reloadedNotes = page.waitForResponse(
      (response) => isNotesApiRequest(response.request(), "GET") && response.ok(),
    );
    await page.reload();
    await reloadedNotes;
    await expect(page.getByText(noteText, { exact: true })).toHaveCount(1);
  });
});
