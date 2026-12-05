import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { getBackendVersion } from "../api/version";

vi.mock("../api/version", () => ({
  getBackendVersion: vi.fn(),
  UNKNOWN_BACKEND_VERSION: "unknown",
}));

const getBackendVersionMock = vi.mocked(getBackendVersion);

// Lets an already-settled mocked request run its then/catch handlers, so a
// no-change assertion reads the post-settlement state, not the pending one.
const settlePendingPromises = () => act(async () => {});

describe("AppFooter", () => {
  beforeEach(() => {
    getBackendVersionMock.mockReset();
  });

  it("renders the version the backend reports, not the frontend package version", async () => {
    getBackendVersionMock.mockResolvedValue({
      version: "9.9.9-backend",
      commit: null,
    });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer")).toHaveTextContent(
        "Task Notes v9.9.9-backend",
      ),
    );
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent("v0.0.0");
  });

  it("renders the first 7 characters of the backend commit next to the version", async () => {
    getBackendVersionMock.mockResolvedValue({
      version: "9.9.9-backend",
      commit: "a1b2c3d4e5f6",
    });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe(
        "Task Notes v9.9.9-backend (a1b2c3d)",
      ),
    );
  });

  it("renders no commit while the version request is pending", () => {
    getBackendVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    const text = screen.getByTestId("app-footer").textContent;
    expect(text).toBe("Task Notes");
    expect(text).not.toMatch(/undefined|null|\(/);
  });

  it("renders no commit when the version request fails", async () => {
    getBackendVersionMock.mockRejectedValue(new Error("Failed to fetch"));

    render(<AppFooter />);

    await settlePendingPromises();
    const text = screen.getByTestId("app-footer").textContent;
    expect(text).toBe("Task Notes");
    expect(text).not.toMatch(/undefined|null|\(|Failed/);
  });

  it("renders the version alone when the backend reports an unknown commit", async () => {
    getBackendVersionMock.mockResolvedValue({
      version: "9.9.9-backend",
      commit: null,
    });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe(
        "Task Notes v9.9.9-backend",
      ),
    );
  });

  it("renders the app name alone while the version request is pending", () => {
    getBackendVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
  });

  it("renders the app name alone when the version request fails", async () => {
    getBackendVersionMock.mockRejectedValue(new Error("Failed to fetch"));

    render(<AppFooter />);

    await settlePendingPromises();
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
  });

  it("renders the app name alone when the backend reports an unknown version", async () => {
    getBackendVersionMock.mockResolvedValue({ version: "unknown", commit: null });

    render(<AppFooter />);

    await settlePendingPromises();
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", () => {
    getBackendVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
  });
});
