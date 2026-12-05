import { readFileSync } from "node:fs";
import path from "node:path";

// The backend's declared version lives in pyproject.toml; one line is read, so a regex beats a TOML dependency.
const pyprojectPath = path.resolve(__dirname, "../../backend/pyproject.toml");
const match = /^version\s*=\s*"([^"]+)"/m.exec(readFileSync(pyprojectPath, "utf-8"));
if (!match) {
  throw new Error(`No version = "..." line found in ${pyprojectPath}`);
}

export const backendVersion: string = match[1];
