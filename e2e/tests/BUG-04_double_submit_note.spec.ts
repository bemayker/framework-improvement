import { randomUUID } from "node:crypto";
import { test, expect, type Page, type Request } from "@playwright/test";

const NOTES_PATH = "/api/notes";

/**
 * Matches the backend notes call on its exact path and method (a substring
 * check also catches Vite's `src/api/notes.ts` module fetch).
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
}

test.describe("BUG-04 double submit stores one note", () => {
  test("stores one note when Save note is double-clicked while the save is in flight", async ({
    page,
  }) => {
    const noteText = `BUG-04 double ${randomUUID().slice(0, 8)}`;
    await openLandingPage(page);

    // Hold the create response so the first save is still in flight when the
    // second click lands; a duplicate POST would also reach this handler.
    const createRequests: Request[] = [];
    let releaseCreate: () => void = () => undefined;
    const createReleased = new Promise<void>((resolve) => {
      releaseCreate = resolve;
    });
    await page.route(`**${NOTES_PATH}`, async (route) => {
      const request = route.request();
      if (!isNotesApiRequest(request, "POST")) {
        await route.continue();
        return;
      }
      createRequests.push(request);
      await createReleased;
      await route.continue();
    });

    await page.getByTestId("note-input").fill(noteText);
    await page.getByTestId("note-submit").dblclick();

    // The first POST is held back, so the button being disabled shows the save
    // is still in flight when the double click has already happened.
    await expect(page.getByTestId("note-submit")).toBeDisabled();
    releaseCreate();

    await expect(page.getByTestId("note-input")).toHaveValue("");
    await expect(
      page.getByTestId("note-list").getByText(noteText, { exact: true }),
    ).toHaveCount(1);
    expect(createRequests).toHaveLength(1);

    const reloadedNotes = page.waitForResponse(
      (response) => isNotesApiRequest(response.request(), "GET") && response.ok(),
    );
    await page.reload();
    await reloadedNotes;
    await expect(
      page.getByTestId("note-list").getByText(noteText, { exact: true }),
    ).toHaveCount(1);
  });
});
