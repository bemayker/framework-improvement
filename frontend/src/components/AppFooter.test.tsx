import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { version as packageVersion } from "../../package.json";
import { getBackendVersion } from "../api/version";

vi.mock("../api/version", () => ({
  getBackendVersion: vi.fn(),
}));

const getBackendVersionMock = vi.mocked(getBackendVersion);

describe("AppFooter", () => {
  beforeEach(() => {
    getBackendVersionMock.mockReset();
  });

  it("shows only the app name while the version request is pending", () => {
    getBackendVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
  });

  it("shows the backend version once GET /api/version resolves", async () => {
    getBackendVersionMock.mockResolvedValue({ version: "0.1.0", commit: null });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v0.1.0"),
    );
  });

  it("shows the first 7 characters of the build commit next to the version", async () => {
    getBackendVersionMock.mockResolvedValue({
      version: "0.1.0",
      commit: "0123456789ab",
    });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe(
        "Task Notes v0.1.0 (0123456)",
      ),
    );
  });

  it("shows no commit while the version request is pending", () => {
    getBackendVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    const text = screen.getByTestId("app-footer").textContent;
    expect(text).toBe("Task Notes");
    expect(text).not.toMatch(/\(|undefined|null/);
  });

  it("shows no commit and no undefined when the version request fails", async () => {
    getBackendVersionMock.mockRejectedValue(new Error("offline"));

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe(
        "Task Notes · version unavailable",
      ),
    );
    expect(screen.getByTestId("app-footer").textContent).not.toMatch(
      /\(|undefined|null/,
    );
  });

  it("shows the version alone when the backend reports no usable commit", async () => {
    getBackendVersionMock.mockResolvedValue({ version: "0.1.0", commit: null });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v0.1.0"),
    );
    expect(screen.getByTestId("app-footer").textContent).not.toMatch(/\(|undefined|null/);
  });

  it("shows the backend version even when it differs from the frontend package version", async () => {
    const backendVersion = `${packageVersion}-backend`;
    getBackendVersionMock.mockResolvedValue({ version: backendVersion, commit: null });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer")).toHaveTextContent(
        `Task Notes v${backendVersion}`,
      ),
    );
    expect(screen.getByTestId("app-footer").textContent).not.toBe(
      `Task Notes v${packageVersion}`,
    );
  });

  it("shows version unavailable when the version request fails", async () => {
    getBackendVersionMock.mockRejectedValue(new Error("offline"));

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe(
        "Task Notes · version unavailable",
      ),
    );
    expect(screen.getByTestId("app-footer").textContent).not.toMatch(/undefined|null/);
  });

  it("shows version unavailable when the backend reports the unknown sentinel", async () => {
    // The client rejects on the sentinel; the footer must treat that as failure.
    getBackendVersionMock.mockRejectedValue(
      new Error("Loading the version failed: backend version is unknown"),
    );

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer")).toHaveTextContent("version unavailable"),
    );
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", () => {
    getBackendVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
  });
});
