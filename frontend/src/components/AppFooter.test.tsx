import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { fetchBackendVersion } from "../api/version";

vi.mock("../api/version", () => ({
  fetchBackendVersion: vi.fn(),
}));

const fetchBackendVersionMock = vi.mocked(fetchBackendVersion);

describe("AppFooter", () => {
  beforeEach(() => {
    fetchBackendVersionMock.mockReset();
    fetchBackendVersionMock.mockResolvedValue({ version: "0.1.0", commit: null });
  });

  it("shows the first 7 characters of the build commit next to the version", async () => {
    fetchBackendVersionMock.mockResolvedValue({
      version: "0.1.0",
      commit: "4c9353034c00",
    });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe(
        "Task Notes v0.1.0 (4c93530)",
      ),
    );
    expect(screen.getByTestId("app-footer-commit").textContent).toBe("4c93530");
  });

  it("shows the version alone when the commit is unknown or missing", async () => {
    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe(
        "Task Notes v0.1.0",
      ),
    );
    expect(screen.queryByTestId("app-footer-commit")).toBeNull();
  });

  it("shows the backend version once GET /api/version resolves", async () => {
    fetchBackendVersionMock.mockResolvedValue({ version: "7.8.9", commit: null });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe(
        "Task Notes v7.8.9",
      ),
    );
  });

  it("reads exactly Task Notes when the version cannot be resolved", async () => {
    fetchBackendVersionMock.mockResolvedValue(null);

    render(<AppFooter />);

    await waitFor(() => expect(fetchBackendVersionMock).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
  });

  it("reads exactly Task Notes while the version is loading", () => {
    fetchBackendVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", async () => {
    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
    await waitFor(() => expect(footer.textContent).toBe("Task Notes v0.1.0"));
  });
});
