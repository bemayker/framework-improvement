import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { getAppVersion } from "../api/version";
import { version as frontendVersion } from "../../package.json";

vi.mock("../api/version", () => ({
  getAppVersion: vi.fn(),
}));

const getAppVersionMock = vi.mocked(getAppVersion);

describe("AppFooter", () => {
  beforeEach(() => {
    getAppVersionMock.mockReset();
  });

  it("renders the version returned by the backend", async () => {
    getAppVersionMock.mockResolvedValue({ version: "0.1.0", commit: null });

    render(<AppFooter />);

    expect(await screen.findByTestId("app-version")).toHaveTextContent("v0.1.0");
    expect(screen.getByTestId("app-footer")).toHaveTextContent("Task Notes v0.1.0");
  });

  it("renders the first 7 characters of the commit next to the version", async () => {
    getAppVersionMock.mockResolvedValue({ version: "0.1.0", commit: "abc1234" });

    render(<AppFooter />);

    expect(await screen.findByTestId("app-commit")).toHaveTextContent("(abc1234)");
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v0.1.0 (abc1234)");
  });

  it("renders the version alone when the backend reports no usable commit", async () => {
    getAppVersionMock.mockResolvedValue({ version: "0.1.0", commit: null });

    render(<AppFooter />);

    await screen.findByTestId("app-version");
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v0.1.0");
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent(/unknown|undefined|null|\(/);
  });

  it("renders the backend version even when it differs from the frontend package version", async () => {
    // Shares no prefix with the frontend version, so the negative check below can fail.
    const backendVersion = "9.9.9";
    getAppVersionMock.mockResolvedValue({ version: backendVersion, commit: "abc1234" });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer")).toHaveTextContent(`v${backendVersion}`),
    );
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent(`v${frontendVersion}`);
  });

  it("renders only the app name while the version request is pending", () => {
    getAppVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("renders only the app name when the version request fails", async () => {
    getAppVersionMock.mockRejectedValue(new Error("Loading the version failed"));

    render(<AppFooter />);

    await waitFor(() => expect(getAppVersionMock).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent(/unknown|undefined|null|error/i);
  });

  it("renders only the app name when the backend reports the unknown sentinel", async () => {
    // The client turns the `unknown` sentinel into null; the footer must show no version for it.
    getAppVersionMock.mockResolvedValue(null);

    render(<AppFooter />);

    await waitFor(() => expect(getAppVersionMock).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent(/unknown|undefined|null/);
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", async () => {
    getAppVersionMock.mockResolvedValue({ version: "0.1.0", commit: "abc1234" });

    render(<AppFooter />);
    await screen.findByTestId("app-version");

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
  });
});
