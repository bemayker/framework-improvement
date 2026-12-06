import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { getBackendVersion } from "../api/version";
import { version as packageVersion } from "../../package.json";

vi.mock("../api/version", () => ({
  getBackendVersion: vi.fn(),
}));

const getBackendVersionMock = vi.mocked(getBackendVersion);

describe("AppFooter", () => {
  beforeEach(() => {
    getBackendVersionMock.mockReset();
  });

  it("renders the backend version once GET /api/version resolves", async () => {
    getBackendVersionMock.mockResolvedValue({ version: "7.8.9", commit: null });

    render(<AppFooter />);

    expect(await screen.findByTestId("app-version")).toHaveTextContent("v7.8.9");
    expect(screen.getByTestId("app-footer")).toHaveTextContent("Task Notes v7.8.9");
  });

  it("renders the first 7 characters of the commit after the version", async () => {
    getBackendVersionMock.mockResolvedValue({
      version: "7.8.9",
      commit: "3f9c2ab71d04",
    });

    render(<AppFooter />);

    expect(await screen.findByTestId("app-commit")).toHaveTextContent("(3f9c2ab)");
    expect(screen.getByTestId("app-footer").textContent).toBe(
      "Task Notes v7.8.9 (3f9c2ab)",
    );
  });

  it("renders the version alone when the commit is the unknown sentinel", async () => {
    getBackendVersionMock.mockResolvedValue({ version: "7.8.9", commit: "unknown" });

    render(<AppFooter />);

    await screen.findByTestId("app-version");
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v7.8.9");
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("renders the version alone when the commit is missing or blank", async () => {
    getBackendVersionMock.mockResolvedValue({ version: "7.8.9", commit: null });
    const missing = render(<AppFooter />);

    await missing.findByTestId("app-version");
    expect(missing.getByTestId("app-footer").textContent).toBe("Task Notes v7.8.9");
    expect(missing.queryByTestId("app-commit")).not.toBeInTheDocument();
    missing.unmount();

    getBackendVersionMock.mockResolvedValue({ version: "7.8.9", commit: "   " });
    const blank = render(<AppFooter />);

    await blank.findByTestId("app-version");
    expect(blank.getByTestId("app-footer").textContent).toBe("Task Notes v7.8.9");
    expect(blank.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("does not render the frontend package.json version", async () => {
    getBackendVersionMock.mockResolvedValue({ version: "7.8.9", commit: null });

    render(<AppFooter />);

    await screen.findByTestId("app-version");
    expect(packageVersion).not.toBe("7.8.9");
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent(packageVersion);
  });

  it("reads exactly Task Notes while the version is loading", () => {
    getBackendVersionMock.mockReturnValue(new Promise(() => undefined));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("reads exactly Task Notes when the version request fails", async () => {
    getBackendVersionMock.mockRejectedValue(new Error("Loading the version failed"));

    render(<AppFooter />);

    await waitFor(() => expect(getBackendVersionMock).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("reads exactly Task Notes when the backend reports the unknown sentinel", async () => {
    getBackendVersionMock.mockResolvedValue({
      version: "unknown",
      commit: "3f9c2ab71d04",
    });

    render(<AppFooter />);

    await waitFor(() => expect(getBackendVersionMock).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
  });

  it("reads exactly Task Notes when the backend returns a blank version", async () => {
    getBackendVersionMock.mockResolvedValue({ version: "   ", commit: null });

    render(<AppFooter />);

    await waitFor(() => expect(getBackendVersionMock).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", () => {
    getBackendVersionMock.mockReturnValue(new Promise(() => undefined));

    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
  });
});
