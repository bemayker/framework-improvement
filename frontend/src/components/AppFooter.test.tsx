import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { fetchBackendVersion } from "../api/version";

vi.mock("../api/version", () => ({
  fetchBackendVersion: vi.fn(),
}));

const fetchBackendVersionMock = vi.mocked(fetchBackendVersion);

describe("AppFooter", () => {
  beforeEach(() => {
    fetchBackendVersionMock.mockReset();
  });

  it("renders the version and the first 7 characters of the commit", async () => {
    fetchBackendVersionMock.mockResolvedValue({ version: "7.8.9", commit: "abc1234def56" });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe(
        "Task Notes v7.8.9 (abc1234)",
      ),
    );
    expect(screen.getByTestId("app-footer-commit").textContent).toBe("(abc1234)");
  });

  it("renders a commit shorter than 7 characters whole", async () => {
    fetchBackendVersionMock.mockResolvedValue({ version: "7.8.9", commit: "abc12" });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v7.8.9 (abc12)"),
    );
  });

  it("renders the version alone when the backend reports no usable commit", async () => {
    fetchBackendVersionMock.mockResolvedValue({ version: "7.8.9", commit: null });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v7.8.9"),
    );
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
  });

  it("renders the app name alone while the version request is pending", () => {
    fetchBackendVersionMock.mockReturnValue(new Promise(() => undefined));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
  });

  it("renders the app name alone when the version request fails", async () => {
    fetchBackendVersionMock.mockRejectedValue(new Error("Loading the version failed: 500"));

    render(<AppFooter />);

    await waitFor(() => expect(fetchBackendVersionMock).toHaveBeenCalledTimes(1));
    // Flush the settled promise chain so the assertion sees the post-rejection state.
    await act(async () => undefined);
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
  });

  it("renders the app name alone when the backend reports no usable version", async () => {
    fetchBackendVersionMock.mockResolvedValue(null);

    render(<AppFooter />);

    await waitFor(() => expect(fetchBackendVersionMock).toHaveBeenCalledTimes(1));
    // Flush the settled promise chain so the assertion sees the post-resolution state.
    await act(async () => undefined);
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", () => {
    fetchBackendVersionMock.mockReturnValue(new Promise(() => undefined));

    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
  });
});
