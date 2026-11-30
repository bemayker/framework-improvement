import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { getAppVersion } from "../api/version";

vi.mock("../api/version", () => ({
  getAppVersion: vi.fn(),
}));

const getAppVersionMock = vi.mocked(getAppVersion);

describe("AppFooter", () => {
  beforeEach(() => {
    getAppVersionMock.mockReset();
  });

  it("shows the first 7 characters of the commit next to the version", async () => {
    getAppVersionMock.mockResolvedValue({ version: "4.5.6", commit: "0123456" });

    render(<AppFooter />);

    expect(await screen.findByTestId("app-footer-version")).toHaveTextContent("v4.5.6");
    expect(screen.getByTestId("app-footer-commit")).toHaveTextContent("(0123456)");
    expect(screen.getByTestId("app-footer").textContent).toBe(
      "Task Notes v4.5.6 (0123456)",
    );
  });

  it("shows the version alone when the commit is unusable", async () => {
    getAppVersionMock.mockResolvedValue({ version: "4.5.6", commit: null });

    render(<AppFooter />);

    expect(await screen.findByTestId("app-footer-version")).toHaveTextContent("v4.5.6");
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v4.5.6");
  });

  it("renders only the app name while the version is loading", () => {
    getAppVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-footer-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
  });

  it("renders without the version when it cannot be resolved", async () => {
    getAppVersionMock.mockRejectedValue(new Error("Version unavailable"));

    render(<AppFooter />);

    await waitFor(() => expect(getAppVersionMock).toHaveBeenCalledTimes(1));
    // The mock is called on mount, so let the rejection and its handler settle before asserting.
    await act(async () => {});
    const footer = screen.getByTestId("app-footer");
    expect(footer.textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-footer-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
    expect(footer).not.toHaveTextContent(/undefined|null|unknown/);
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", () => {
    getAppVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
  });
});
