import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { fetchBackendVersion } from "../api/version";
import { version as frontendPackageVersion } from "../../package.json";

vi.mock("../api/version", () => ({
  fetchBackendVersion: vi.fn(),
}));

const fetchBackendVersionMock = vi.mocked(fetchBackendVersion);

describe("AppFooter", () => {
  beforeEach(() => {
    fetchBackendVersionMock.mockReset();
    fetchBackendVersionMock.mockResolvedValue({ version: "9.8.7", commit: null });
  });

  it("renders the first 7 characters of the commit next to the version", async () => {
    fetchBackendVersionMock.mockResolvedValue({
      version: "9.8.7",
      commit: "0123456789ab",
    });

    render(<AppFooter />);

    expect(await screen.findByTestId("app-footer-commit")).toHaveTextContent(
      "(0123456)",
    );
    expect(screen.getByTestId("app-footer").textContent).toBe(
      "Task Notes v9.8.7 (0123456)",
    );
  });

  it("renders a commit shorter than 7 characters as served", async () => {
    fetchBackendVersionMock.mockResolvedValue({ version: "9.8.7", commit: "abc" });

    render(<AppFooter />);

    expect(await screen.findByTestId("app-footer-commit")).toHaveTextContent(
      "(abc)",
    );
  });

  it("renders the version alone when the backend reports the unknown commit", async () => {
    // The client turns the unknown commit sentinel into a null commit.
    render(<AppFooter />);

    expect(await screen.findByTestId("app-footer-version")).toBeInTheDocument();
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v9.8.7");
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
  });

  it("renders no commit while the version request is pending", () => {
    fetchBackendVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
  });

  it("renders no commit when the version request fails", async () => {
    fetchBackendVersionMock.mockRejectedValue(
      new Error("Loading the version failed: 503 Service Unavailable"),
    );

    render(<AppFooter />);
    await waitFor(() => expect(fetchBackendVersionMock).toHaveBeenCalledTimes(1));

    const footer = screen.getByTestId("app-footer");
    expect(footer.textContent).toBe("Task Notes");
    expect(footer).not.toHaveTextContent(/undefined|null|error/i);
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
  });

  it("renders the application name", async () => {
    render(<AppFooter />);

    expect(screen.getByTestId("app-footer")).toHaveTextContent("Task Notes");
    await waitFor(() => expect(fetchBackendVersionMock).toHaveBeenCalledTimes(1));
  });

  it("renders the version the backend reports, not the frontend package version", async () => {
    render(<AppFooter />);

    expect(await screen.findByTestId("app-footer-version")).toHaveTextContent(
      "v9.8.7",
    );
    expect(screen.getByTestId("app-footer")).toHaveTextContent("Task Notes v9.8.7");
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent(
      frontendPackageVersion,
    );
  });

  it("renders only the app name while the version is loading", () => {
    fetchBackendVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    const footer = screen.getByTestId("app-footer");
    expect(footer.textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-footer-version")).not.toBeInTheDocument();
  });

  it("renders only the app name when the version request fails", async () => {
    fetchBackendVersionMock.mockRejectedValue(
      new Error("Loading the version failed: 503 Service Unavailable"),
    );

    render(<AppFooter />);
    await waitFor(() => expect(fetchBackendVersionMock).toHaveBeenCalledTimes(1));

    const footer = screen.getByTestId("app-footer");
    expect(footer.textContent).toBe("Task Notes");
    expect(footer).not.toHaveTextContent(/undefined|null|unknown/);
    expect(screen.queryByTestId("app-footer-version")).not.toBeInTheDocument();
  });

  it("renders only the app name when the backend reports an unknown version", async () => {
    // The client turns the backend's "unknown" sentinel into null.
    fetchBackendVersionMock.mockResolvedValue(null);

    render(<AppFooter />);
    await waitFor(() => expect(fetchBackendVersionMock).toHaveBeenCalledTimes(1));

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-footer-version")).not.toBeInTheDocument();
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", async () => {
    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
    await waitFor(() => expect(fetchBackendVersionMock).toHaveBeenCalledTimes(1));
  });
});
