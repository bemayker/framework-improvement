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
    fetchBackendVersionMock.mockResolvedValue({
      version: "9.8.7",
      commit: "0123456789ab",
    });
  });

  it("renders the version returned by the version client", async () => {
    render(<AppFooter />);

    expect(await screen.findByTestId("app-footer-version")).toHaveTextContent(
      "v9.8.7",
    );
  });

  it("renders the first 7 characters of the commit next to the version", async () => {
    render(<AppFooter />);

    expect(await screen.findByTestId("app-footer-commit")).toHaveTextContent(
      "(0123456)",
    );
    expect(screen.getByTestId("app-footer").textContent).toBe(
      "Task Notes v9.8.7 (0123456)",
    );
  });

  it("renders the version alone when the commit is absent", async () => {
    fetchBackendVersionMock.mockResolvedValue({ version: "9.8.7", commit: null });

    render(<AppFooter />);
    await screen.findByTestId("app-footer-version");

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v9.8.7");
    expect(screen.queryByTestId("app-footer-commit")).toBeNull();
  });

  it("shows a commit shorter than 7 characters whole", async () => {
    fetchBackendVersionMock.mockResolvedValue({ version: "9.8.7", commit: "abc" });

    render(<AppFooter />);

    expect(await screen.findByTestId("app-footer-commit")).toHaveTextContent(
      "(abc)",
    );
  });

  it("renders exactly Task Notes when the version is absent", async () => {
    fetchBackendVersionMock.mockResolvedValue(null);

    render(<AppFooter />);
    await waitFor(() => expect(fetchBackendVersionMock).toHaveBeenCalledTimes(1));

    const footer = screen.getByTestId("app-footer");
    expect(footer.textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-footer-version")).toBeNull();
    expect(screen.queryByTestId("app-footer-commit")).toBeNull();
  });

  it("renders exactly Task Notes while the version is still loading", () => {
    fetchBackendVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-footer-version")).toBeNull();
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", async () => {
    render(<AppFooter />);
    await screen.findByTestId("app-footer-version");

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
  });
});
