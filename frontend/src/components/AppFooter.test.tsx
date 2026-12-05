import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { getBackendBuildInfo } from "../api/version";
import { version as frontendPackageVersion } from "../../package.json";

vi.mock("../api/version", () => ({
  getBackendBuildInfo: vi.fn(),
}));

const getBackendBuildInfoMock = vi.mocked(getBackendBuildInfo);

describe("AppFooter", () => {
  beforeEach(() => {
    getBackendBuildInfoMock.mockReset();
    getBackendBuildInfoMock.mockResolvedValue({
      version: "0.1.0",
      commit: null,
    });
  });

  it("renders the backend version once it resolves", async () => {
    render(<AppFooter />);

    expect(await screen.findByTestId("app-footer-version")).toHaveTextContent(
      "v0.1.0",
    );
    expect(screen.getByTestId("app-footer")).toHaveTextContent(/^Task Notes v0\.1\.0$/);
    expect(getBackendBuildInfoMock).toHaveBeenCalledTimes(1);
  });

  it("renders the first 7 characters of the commit next to the version", async () => {
    getBackendBuildInfoMock.mockResolvedValue({
      version: "0.1.0",
      commit: "0123456789ab",
    });

    render(<AppFooter />);

    expect(await screen.findByTestId("app-footer-commit")).toHaveTextContent(
      "(0123456)",
    );
    expect(screen.getByTestId("app-footer")).toHaveTextContent(
      /^Task Notes v0\.1\.0 \(0123456\)$/,
    );
  });

  it("shows the backend version, not the frontend package version", async () => {
    getBackendBuildInfoMock.mockResolvedValue({ version: "9.9.9", commit: null });

    render(<AppFooter />);

    expect(await screen.findByTestId("app-footer")).toHaveTextContent("v9.9.9");
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent(
      `v${frontendPackageVersion}`,
    );
  });

  it("renders no commit and no undefined text while the version request is pending", () => {
    getBackendBuildInfoMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer")).toHaveTextContent(/^Task Notes$/);
    expect(screen.queryByTestId("app-footer-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent("undefined");
  });

  it("renders no commit and no error text when the version request fails", async () => {
    getBackendBuildInfoMock.mockRejectedValue(new Error("network down"));

    render(<AppFooter />);

    await waitFor(() => expect(getBackendBuildInfoMock).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("app-footer")).toHaveTextContent(/^Task Notes$/);
    expect(screen.queryByTestId("app-footer-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent(
      /undefined|network down|error/i,
    );
  });

  it("renders the version alone when the backend reports the commit as unknown", async () => {
    getBackendBuildInfoMock.mockResolvedValue({ version: "0.1.0", commit: null });

    render(<AppFooter />);

    await screen.findByTestId("app-footer-version");
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
    expect(screen.getByTestId("app-footer")).toHaveTextContent(/^Task Notes v0\.1\.0$/);
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent("unknown");
  });

  it("renders the app name without a version when the backend reports no resolvable version", async () => {
    getBackendBuildInfoMock.mockResolvedValue({
      version: null,
      commit: "0123456789ab",
    });

    render(<AppFooter />);

    await waitFor(() => expect(getBackendBuildInfoMock).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("app-footer")).toHaveTextContent(/^Task Notes$/);
    expect(screen.queryByTestId("app-footer-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", () => {
    // Pending fetch: nothing updates state after the synchronous assertions.
    getBackendBuildInfoMock.mockReturnValue(new Promise(() => {}));
    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
  });
});
