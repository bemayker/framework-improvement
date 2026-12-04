import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { version as frontendPackageVersion } from "../../package.json";
import { fetchBackendVersion } from "../api/version";

vi.mock("../api/version", () => ({
  fetchBackendVersion: vi.fn(),
}));

const fetchBackendVersionMock = vi.mocked(fetchBackendVersion);

function footerText(): string {
  return screen.getByTestId("app-footer").textContent ?? "";
}

describe("AppFooter", () => {
  beforeEach(() => {
    fetchBackendVersionMock.mockReset();
  });

  it("renders the app name without a version while the request is pending", () => {
    fetchBackendVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    expect(footerText()).toBe("Task Notes");
    expect(screen.getByTestId("app-footer")).toHaveAttribute(
      "data-version-state",
      "loading",
    );
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
  });

  it("renders the version and the 7-character commit once it resolves", async () => {
    fetchBackendVersionMock.mockResolvedValue({
      version: "1.2.3",
      commit: "1b2117a",
    });

    render(<AppFooter />);

    await waitFor(() =>
      expect(footerText()).toBe("Task Notes v1.2.3 (1b2117a)"),
    );
    expect(screen.getByTestId("app-footer")).toHaveAttribute(
      "data-version-state",
      "resolved",
    );
    expect(screen.getByTestId("app-footer-commit")).toHaveTextContent(
      "(1b2117a)",
    );
    expect(fetchBackendVersionMock).toHaveBeenCalledTimes(1);
  });

  it("renders the version alone when the backend reports an unknown commit", async () => {
    // The client turns the `unknown` commit into null.
    fetchBackendVersionMock.mockResolvedValue({
      version: "1.2.3",
      commit: null,
    });

    render(<AppFooter />);

    await waitFor(() => expect(footerText()).toBe("Task Notes v1.2.3"));
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
    expect(footerText()).not.toMatch(/unknown|undefined|null|\(\)/);
  });

  it("shows the backend version, not the frontend package version", async () => {
    // Differs from package.json on purpose: proves the source is the backend.
    const backendVersion = `${frontendPackageVersion}-backend`;
    fetchBackendVersionMock.mockResolvedValue({
      version: backendVersion,
      commit: null,
    });

    render(<AppFooter />);

    await waitFor(() =>
      expect(footerText()).toBe(`Task Notes v${backendVersion}`),
    );
  });

  it("renders the app name without a version when the request fails", async () => {
    fetchBackendVersionMock.mockRejectedValue(new TypeError("Failed to fetch"));

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer")).toHaveAttribute(
        "data-version-state",
        "unavailable",
      ),
    );
    expect(footerText()).toBe("Task Notes");
    expect(footerText()).not.toMatch(/undefined|unknown/);
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
  });

  it("renders the app name without a version when the backend reports unknown", async () => {
    // The client turns the backend's `unknown` sentinel into a rejection.
    fetchBackendVersionMock.mockRejectedValue(
      new Error("Loading the version failed: the backend reports unknown"),
    );

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer")).toHaveAttribute(
        "data-version-state",
        "unavailable",
      ),
    );
    expect(footerText()).toBe("Task Notes");
    expect(footerText()).not.toMatch(/unknown|undefined|null|\bv\b/);
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", async () => {
    fetchBackendVersionMock.mockResolvedValue({
      version: "1.2.3",
      commit: null,
    });

    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
    await waitFor(() => expect(footerText()).toContain("v1.2.3"));
  });
});
