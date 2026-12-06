import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { fetchAppVersion } from "../api/version";

vi.mock("../api/version", () => ({
  fetchAppVersion: vi.fn(),
}));

const fetchAppVersionMock = vi.mocked(fetchAppVersion);

describe("AppFooter", () => {
  beforeEach(() => {
    fetchAppVersionMock.mockReset();
    fetchAppVersionMock.mockResolvedValue({ version: "1.2.3", commit: "0123456" });
  });

  it("renders the first 7 characters of the commit next to the version", async () => {
    render(<AppFooter />);

    expect(await screen.findByTestId("app-commit")).toHaveTextContent("(0123456)");
    expect(screen.getByTestId("app-footer").textContent).toBe(
      "Task Notes v1.2.3 (0123456)",
    );
  });

  it("renders the version alone when the backend reports no usable commit", async () => {
    fetchAppVersionMock.mockResolvedValue({ version: "1.2.3", commit: null });

    render(<AppFooter />);
    await screen.findByTestId("app-version");

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v1.2.3");
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("renders the application name", async () => {
    render(<AppFooter />);

    expect(screen.getByTestId("app-footer")).toHaveTextContent("Task Notes");
    await screen.findByTestId("app-version");
  });

  it("renders the version the backend reports", async () => {
    render(<AppFooter />);

    expect(await screen.findByTestId("app-version")).toHaveTextContent("v1.2.3");
    expect(screen.getByTestId("app-footer")).toHaveTextContent("Task Notes v1.2.3");
  });

  it("renders only the app name while the version is loading", () => {
    fetchAppVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("renders only the app name when the version cannot be resolved", async () => {
    fetchAppVersionMock.mockResolvedValue(null);

    render(<AppFooter />);
    await waitFor(() => expect(fetchAppVersionMock).toHaveBeenCalledTimes(1));

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
  });

  it("renders only the app name when the version request fails", async () => {
    fetchAppVersionMock.mockRejectedValue(new Error("Loading the version failed: 500"));

    render(<AppFooter />);
    await waitFor(() => expect(fetchAppVersionMock).toHaveBeenCalledTimes(1));

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", async () => {
    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
    await screen.findByTestId("app-version");
  });
});
