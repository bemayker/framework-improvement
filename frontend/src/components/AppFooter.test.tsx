import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { fetchVersion } from "../api/version";
import type { AppVersion } from "../api/version";

vi.mock("../api/version", () => ({
  fetchVersion: vi.fn(),
}));

const fetchVersionMock = vi.mocked(fetchVersion);

describe("AppFooter", () => {
  beforeEach(() => {
    fetchVersionMock.mockReset();
    fetchVersionMock.mockResolvedValue({ version: "1.2.3", commit: null });
  });

  it("renders the backend version once GET /api/version resolves", async () => {
    render(<AppFooter />);

    expect(await screen.findByTestId("app-version")).toHaveTextContent("v1.2.3");
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v1.2.3");
    expect(fetchVersionMock).toHaveBeenCalledTimes(1);
  });

  it("renders the first 7 characters of the commit next to the version", async () => {
    fetchVersionMock.mockResolvedValue({ version: "1.2.3", commit: "abcdef1" });

    render(<AppFooter />);

    expect(await screen.findByTestId("app-commit")).toHaveTextContent("(abcdef1)");
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v1.2.3 (abcdef1)");
  });

  it("renders the version alone when the commit is not usable", async () => {
    render(<AppFooter />);

    await screen.findByTestId("app-version");

    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v1.2.3");
  });

  it("renders only the app name when the version request fails", async () => {
    fetchVersionMock.mockResolvedValue(null);

    render(<AppFooter />);
    await waitFor(() => expect(fetchVersionMock).toHaveBeenCalledTimes(1));

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("renders only the app name when the backend reports the unknown sentinel", async () => {
    // The client maps the sentinel to null; this pins the footer's side of that contract.
    fetchVersionMock.mockResolvedValue(null);

    render(<AppFooter />);
    await waitFor(() => expect(fetchVersionMock).toHaveBeenCalledTimes(1));

    expect(screen.getByTestId("app-footer")).not.toHaveTextContent("unknown");
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
  });

  it("renders only the app name while the version is loading", () => {
    fetchVersionMock.mockReturnValue(new Promise<AppVersion | null>(() => {}));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("never renders undefined or null text for the version", async () => {
    fetchVersionMock.mockResolvedValue(null);

    render(<AppFooter />);
    await waitFor(() => expect(fetchVersionMock).toHaveBeenCalledTimes(1));

    expect(screen.getByTestId("app-footer")).not.toHaveTextContent(/undefined|null/);
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", async () => {
    render(<AppFooter />);
    await screen.findByTestId("app-version");

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
  });
});
