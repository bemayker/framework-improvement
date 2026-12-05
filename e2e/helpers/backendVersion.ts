// Reads the version the running backend reports (TEST-08), so the footer specs
// compare against the live source of truth instead of a value typed or read
// from frontend/package.json.

import type { APIRequestContext } from "@playwright/test";

const BACKEND_BASE_URL = process.env.PLAYWRIGHT_API_BASE_URL ?? "http://localhost:8010";

export async function readBackendVersion(request: APIRequestContext): Promise<string> {
  const response = await request.get(`${BACKEND_BASE_URL}/api/version`);
  if (!response.ok()) {
    throw new Error(`GET /api/version answered ${response.status()}`);
  }
  const body = (await response.json()) as { version: string };
  return body.version;
}
