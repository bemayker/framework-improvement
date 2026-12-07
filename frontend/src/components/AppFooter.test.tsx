import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { getBackendBuildInfo } from "../api/version";
import { version as packageVersion } from "../../package.json";

vi.mock("../api/version", () => ({
  getBackendBuildInfo: vi.fn(),
}));

const getBuildInfoMock = vi.mocked(getBackendBuildInfo);

describe("AppFooter", () => {
  beforeEach(() => {
    getBuildInfoMock.mockReset();
  });

  it("renders the version the backend reports, not the frontend package version", async () => {
    getBuildInfoMock.mockResolvedValue({ version: "9.8.7", commit: null });

    render(<AppFooter />);

    expect(await screen.findByTestId("app-version")).toHaveTextContent("v9.8.7");
    expect(screen.getByTestId("app-footer")).toHaveTextContent("Task Notes v9.8.7");
    expect(packageVersion).not.toBe("9.8.7");
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent(
      `v${packageVersion}`,
    );
  });

  it("renders the first 7 characters of the commit next to the version", async () => {
    getBuildInfoMock.mockResolvedValue({
      version: "9.8.7",
      commit: "0123456789ab",
    });

    render(<AppFooter />);

    expect(await screen.findByTestId("app-commit")).toHaveTextContent("(0123456)");
    expect(screen.getByTestId("app-footer").textContent).toBe(
      "Task Notes v9.8.7 (0123456)",
    );
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent("789ab");
  });

  it("renders only the app name while the version request is pending", () => {
    getBuildInfoMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("renders only the app name when the version request fails", async () => {
    getBuildInfoMock.mockRejectedValue(new Error("down"));

    render(<AppFooter />);

    await vi.waitFor(() => expect(getBuildInfoMock).toHaveBeenCalledTimes(1));
    await Promise.resolve();
    const footer = screen.getByTestId("app-footer");
    expect(footer.textContent).toBe("Task Notes");
    expect(footer).not.toHaveTextContent("undefined");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("renders the version alone when the backend reports no usable commit", async () => {
    getBuildInfoMock.mockResolvedValue({ version: "9.8.7", commit: null });

    render(<AppFooter />);

    await screen.findByTestId("app-version");
    const footer = screen.getByTestId("app-footer");
    expect(footer.textContent).toBe("Task Notes v9.8.7");
    expect(footer).not.toHaveTextContent("undefined");
    expect(footer).not.toHaveTextContent("unknown");
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("renders only the app name when the backend reports the unknown sentinel", async () => {
    getBuildInfoMock.mockResolvedValue({ version: null, commit: null });

    render(<AppFooter />);

    await vi.waitFor(() => expect(getBuildInfoMock).toHaveBeenCalledTimes(1));
    await Promise.resolve();
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
  });

  it("renders the app name alone when a commit is known but the version is not", async () => {
    getBuildInfoMock.mockResolvedValue({ version: null, commit: "0123456789ab" });

    render(<AppFooter />);

    await vi.waitFor(() => expect(getBuildInfoMock).toHaveBeenCalledTimes(1));
    await Promise.resolve();
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", () => {
    getBuildInfoMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
  });
});
