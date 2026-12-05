import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { getBackendBuild } from "../api/version";
import { version as frontendPackageVersion } from "../../package.json";

vi.mock("../api/version", () => ({
  getBackendBuild: vi.fn(),
}));

const getBackendBuildMock = vi.mocked(getBackendBuild);

describe("AppFooter", () => {
  beforeEach(() => {
    getBackendBuildMock.mockReset();
    getBackendBuildMock.mockResolvedValue({ version: "9.9.9", commit: null });
  });

  it("renders the version the backend reports", async () => {
    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe(
        "Task Notes v9.9.9",
      ),
    );
  });

  it("renders the first 7 characters of the commit next to the version", async () => {
    getBackendBuildMock.mockResolvedValue({
      version: "9.9.9",
      commit: "0123456",
    });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe(
        "Task Notes v9.9.9 (0123456)",
      ),
    );
  });

  it("renders the version alone when the backend reports no commit", async () => {
    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe(
        "Task Notes v9.9.9",
      ),
    );
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent("(");
  });

  it("renders the app name alone when the build request fails", async () => {
    getBackendBuildMock.mockRejectedValue(new Error("network down"));

    render(<AppFooter />);

    await waitFor(() => expect(getBackendBuildMock).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes"),
    );
  });

  it("renders the app name alone when the backend reports no resolvable version", async () => {
    getBackendBuildMock.mockResolvedValue({ version: null, commit: "0123456" });

    render(<AppFooter />);

    await waitFor(() => expect(getBackendBuildMock).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes"),
    );
  });

  it("renders the app name alone while the build request is pending", () => {
    getBackendBuildMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
  });

  it("shows the backend version rather than the frontend package version", async () => {
    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer")).toHaveTextContent("v9.9.9"),
    );
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent(
      `v${frontendPackageVersion}`,
    );
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", async () => {
    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
    await waitFor(() => expect(getBackendBuildMock).toHaveBeenCalledTimes(1));
  });
});
