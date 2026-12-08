import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { getBackendVersion } from "../api/version";
import { version as frontendPackageVersion } from "../../package.json";

vi.mock("../api/version", () => ({
  getBackendVersion: vi.fn(),
}));

const getBackendVersionMock = vi.mocked(getBackendVersion);

describe("AppFooter", () => {
  beforeEach(() => {
    getBackendVersionMock.mockReset();
    getBackendVersionMock.mockResolvedValue({ version: "9.8.7", commit: "abcdef1234567890" });
  });

  it("renders the first 7 characters of the build commit next to the version", async () => {
    render(<AppFooter />);

    expect(await screen.findByTestId("app-footer-commit")).toHaveTextContent("(abcdef1)");
    expect(screen.getByTestId("app-footer-commit")).not.toHaveTextContent("abcdef12");
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v9.8.7 (abcdef1)");
  });

  it("renders the version alone when the response carries no commit", async () => {
    getBackendVersionMock.mockResolvedValue({ version: "9.8.7", commit: null });

    render(<AppFooter />);

    await screen.findByTestId("app-footer-version");
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v9.8.7");
  });

  it("renders the application name", async () => {
    render(<AppFooter />);

    expect(screen.getByTestId("app-footer")).toHaveTextContent("Task Notes");
    await screen.findByTestId("app-footer-version");
  });

  it("renders the version reported by the backend", async () => {
    render(<AppFooter />);

    expect(await screen.findByTestId("app-footer-version")).toHaveTextContent("v9.8.7");
    expect(screen.getByTestId("app-footer")).toHaveTextContent("Task Notes v9.8.7");
  });

  it("shows the backend version rather than the frontend package version", async () => {
    expect(frontendPackageVersion).not.toBe("9.8.7");

    render(<AppFooter />);

    const footer = screen.getByTestId("app-footer");
    await waitFor(() => expect(footer).toHaveTextContent("v9.8.7"));
    expect(footer).not.toHaveTextContent(`v${frontendPackageVersion}`);
  });

  it("renders no commit while the version request is pending", () => {
    getBackendVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    const footer = screen.getByTestId("app-footer");
    expect(footer.textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-footer-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
  });

  it("renders no commit when the version request fails", async () => {
    getBackendVersionMock.mockRejectedValue(new Error("Loading the version failed: 500"));

    render(<AppFooter />);

    // Let the rejection reach the component's catch before inspecting the footer.
    await act(async () => {});
    expect(getBackendVersionMock).toHaveBeenCalledTimes(1);
    const footer = screen.getByTestId("app-footer");
    expect(footer.textContent).toBe("Task Notes");
    expect(footer).not.toHaveTextContent(/undefined|null|unknown/);
    expect(screen.queryByTestId("app-footer-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", async () => {
    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
    await screen.findByTestId("app-footer-version");
  });
});
