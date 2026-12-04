import type { Page, Response } from "@playwright/test";

const VERSION_PATH = "/api/version";

/**
 * Matches the backend version call on its exact path and method.
 *
 * A substring check on "/api/version" is not enough: Vite serves the frontend
 * module `src/api/version.ts` from a URL that contains the same substring, so a
 * substring matcher catches the module fetch instead of the API call.
 */
function isVersionApiResponse(response: Response): boolean {
  return (
    response.request().method() === "GET" &&
    new URL(response.url()).pathname === VERSION_PATH
  );
}

/**
 * Resolves with the `version` the page's own GET /api/version response carried.
 *
 * Call it BEFORE `page.goto`: the wait is registered synchronously here, so the
 * response cannot arrive ahead of the listener. Awaiting the returned promise
 * after navigation is what keeps the spec free of that race.
 */
export function waitForBackendVersion(page: Page): Promise<string> {
  const responsePromise = page.waitForResponse(isVersionApiResponse);

  return responsePromise.then(async (response) => {
    const body = (await response.json()) as { version: string };
    return body.version;
  });
}
